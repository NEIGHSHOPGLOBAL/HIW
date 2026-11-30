/**
 * DesignJob Service — create/poll design jobs and run the Gemini worker
 * (blueprint sheets 4 User Flows F1, 13 AI Pipeline).
 */

import fs from 'fs/promises';
import designJobRepository from '../repositories/DesignJobRepository.js';
import designRepository from '../repositories/DesignRepository.js';
import assetRepository from '../repositories/AssetRepository.js';
import geminiService, { GenerationError } from './GeminiService.js';
import productMatchService from './ProductMatchService.js';
import creditService from './CreditService.js';
import { newId } from '../support/id.js';
import { STYLE_LABELS } from '../support/labels.js';
import { designsDir, toPublicUrl, toDiskPath, resolveLocalAsset } from '../../config/storage.js';
import { parseJsonArray } from '../support/json.js';

const EXT_BY_MIME = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' };

function userFacingGenerationError(err) {
  const raw = err?.message || '';
  if (/prepayment credits are depleted|billing/i.test(raw)) {
    return 'AI generation is paused because Gemini billing credits have run out. Add credits in Google AI Studio, then try again.';
  }
  if (/API key is not configured/i.test(raw)) {
    return 'AI generation is not configured on the server.';
  }
  if (/quota|rate limit|resource exhausted/i.test(raw)) {
    return 'The AI service is temporarily rate-limited. Please wait a minute and try again.';
  }
  if (/API key not valid|API_KEY_INVALID|PERMISSION_DENIED/i.test(raw)) {
    return 'AI generation is misconfigured on the server (invalid Gemini API key).';
  }
  return 'Unable to generate designs for this room. Please try again.';
}

/**
 * Picks up to 3 real, locally-stored catalogue product images out of an
 * already-matched shopping list to send as generation references (IMAGE_ENGINE.md
 * §6.2 Mode A, §6.3 reference limits). Returns both the Gemini-ready reference
 * list (disk paths) and a display-safe DTO list to store on the Design row —
 * this is the "generation reference" record, kept separate from the post-hoc
 * "visual match result" in shopping_list (§6.1).
 */
function buildProductReferences(matchedShoppingList) {
  const seenCategories = new Set();
  const geminiRefs = [];
  const dto = [];
  for (const item of matchedShoppingList) {
    if (!item.matched || !item.imageUrl || seenCategories.has(item.category)) continue;
    const asset = resolveLocalAsset(item.imageUrl);
    if (!asset) continue;
    seenCategories.add(item.category);
    geminiRefs.push({ imagePath: asset.path, mimeType: asset.mimeType, label: item.itemName });
    dto.push({ productId: item.productId, name: item.itemName, category: item.category, imageUrl: item.imageUrl, source: item.source });
    if (geminiRefs.length >= 3) break;
  }
  return { geminiRefs, dto };
}

class ValidationFailedError extends Error {
  constructor(errors) {
    super('Validation failed');
    this.errors = errors;
  }
}

export class DesignJobService {
  async createJob(body, { sessionId, userId }) {
    if (!userId) throw new ValidationFailedError([{ field: 'auth', message: 'Login is required to generate designs', code: 'AUTH_REQUIRED' }]);

    const hasRoomMap = Boolean(body.roomMapAssetId);
    const [photoAsset, mapAsset] = await Promise.all([
      assetRepository.findById(body.roomPhotoAssetId),
      hasRoomMap ? assetRepository.findById(body.roomMapAssetId) : null,
    ]);

    const errors = [];
    if (!photoAsset) {
      errors.push({ field: 'roomPhotoAssetId', message: 'Asset not found', code: 'ASSET_NOT_FOUND' });
    } else if (photoAsset.type !== 'room_photo') {
      errors.push({ field: 'roomPhotoAssetId', message: 'Asset is not a room_photo', code: 'ASSET_TYPE_MISMATCH' });
    }
    if (hasRoomMap && !mapAsset) {
      errors.push({ field: 'roomMapAssetId', message: 'Asset not found', code: 'ASSET_NOT_FOUND' });
    } else if (hasRoomMap && mapAsset.type !== 'room_map') {
      errors.push({ field: 'roomMapAssetId', message: 'Asset is not a room_map', code: 'ASSET_TYPE_MISMATCH' });
    }
    if (errors.length) throw new ValidationFailedError(errors);

    const conceptCount = body.options?.conceptCount ?? 4;
    const jobId = newId('job');

    // Reserve credits (1 per requested image) before the job row exists, so an
    // insufficient-credits error never leaves an orphaned job (user.md §6).
    await creditService.reserve(userId, conceptCount, { designJobId: jobId });

    const job = await designJobRepository.create({
      id: jobId,
      session_id: sessionId || null,
      user_id: userId,
      room_photo_asset_id: photoAsset.id,
      room_map_asset_id: mapAsset?.id || null,
      room_type: body.roomType,
      room_type_other: body.roomType === 'other' ? body.roomTypeOther : null,
      style_id: body.styleId,
      preferences: body.preferences,
      options: body.options || {},
      concept_count: conceptCount,
      status: 'queued',
      progress: 0,
      credits_reserved: conceptCount,
    });

    setImmediate(() => this.processJob(job.id).catch((err) => console.error(`[design-job ${job.id}] worker crashed:`, err)));

    return {
      jobId: job.id,
      status: job.status,
      progress: job.progress,
      createdAt: job.created_at,
      estimatedSeconds: 60,
    };
  }

  /** History list for the Profile / My Designs screen (user.md §10). */
  async listForUser(userId) {
    const jobs = await designJobRepository.findForUser(userId);
    return jobs.map((job) => ({
      jobId: job.id,
      status: job.status,
      roomType: job.room_type,
      styleId: job.style_id,
      creditsReserved: job.credits_reserved,
      creditsConsumed: job.credits_consumed,
      createdAt: job.created_at,
      completedAt: job.completed_at,
      error: job.status === 'failed' ? { code: job.error_code, message: job.error_message } : null,
      designs: (job.designs || []).map((d) => ({
        id: d.id,
        title: d.title,
        badge: d.badge,
        imageUrl: d.image?.url || null,
        isFavourite: d.is_favourite,
        // Enough for list cards; detail view reloads the full saved shopping list.
        matchedProductCount: parseJsonArray(d.shopping_list, []).filter((item) => item?.matched).length,
      })),
    }));
  }

  /**
   * Full saved design for revisit — includes persisted shopping_list / product
   * matches so Shop the Look stays available after the user leaves results.
   */
  async getDesign(designId, { sessionId, userId } = {}) {
    const design = await designRepository.findById(designId);
    if (!design) return { notFound: true };

    const job = await designJobRepository.findById(design.job_id);
    if (!job) return { notFound: true };

    const isOwner = job.user_id
      ? job.user_id === userId
      : job.session_id
        ? job.session_id === sessionId
        : true;
    if (!isOwner) return { forbidden: true };

    let shoppingList = parseJsonArray(design.shopping_list, []);
    // Older generations often matched the curated catalog (no affiliate URL).
    // Rematch once so Shop the Look can offer View product → affiliate links.
    const needsShoppableRematch = shoppingList.some(
      (item) => item?.matched
        && !item.productUrl
        && !item.affiliateUrl
        && !item.shoppableChecked
        && item.source !== 'furniture_product'
    );
    if (needsShoppableRematch) {
      try {
        shoppingList = (await productMatchService.buildShoppingList(
          shoppingList.map((item) => ({
            category: item.category,
            itemName: item.itemName,
            description: item.description,
            material: item.material,
            estimatedPriceINR: item.price || item.estimatedPriceINR || null,
          }))
        )).map((item) => ({ ...item, shoppableChecked: true }));
        const costEstimate = productMatchService.buildCostEstimate(shoppingList);
        await designRepository.update(designId, {
          shopping_list: shoppingList,
          cost_estimate: costEstimate,
        });
        design.cost_estimate = costEstimate;
      } catch (err) {
        console.warn(`[design ${designId}] shoppable rematch skipped:`, err.message);
      }
    }

    return {
      dto: {
        id: design.id,
        jobId: job.id,
        title: design.title,
        badge: design.badge,
        description: design.description,
        imageUrl: design.image?.url || null,
        colors: parseJsonArray(design.colors, []),
        shoppingList,
        productReferences: parseJsonArray(design.product_references, []),
        costEstimate: design.cost_estimate || null,
        isFavourite: design.is_favourite,
        createdAt: design.created_at,
      },
    };
  }

  async renameDesign(designId, userId, title) {
    const design = await designRepository.findById(designId);
    if (!design) return { notFound: true };
    const job = await designJobRepository.findById(design.job_id);
    if (!job || job.user_id !== userId) return { forbidden: true };
    await designRepository.update(designId, { title });
    return { dto: { id: designId, title } };
  }

  async toggleFavourite(designId, userId) {
    const design = await designRepository.findById(designId);
    if (!design) return { notFound: true };
    const job = await designJobRepository.findById(design.job_id);
    if (!job || job.user_id !== userId) return { forbidden: true };
    await designRepository.update(designId, { is_favourite: !design.is_favourite });
    return { dto: { id: designId, isFavourite: !design.is_favourite } };
  }

  async deleteDesign(designId, userId) {
    const design = await designRepository.findById(designId);
    if (!design) return { notFound: true };
    const job = await designJobRepository.findById(design.job_id);
    if (!job || job.user_id !== userId) return { forbidden: true };
    await designRepository.destroy(designId);
    return { ok: true };
  }

  async getJob(jobId, { sessionId, userId }) {
    const job = await designJobRepository.findById(jobId);
    if (!job) return { notFound: true };

    const isOwner = job.user_id ? job.user_id === userId : job.session_id ? job.session_id === sessionId : true;
    if (!isOwner) return { forbidden: true };

    if (job.status === 'completed') {
      return { dto: await this.toCompletedDto(job) };
    }
    if (job.status === 'failed') {
      return {
        dto: {
          jobId: job.id,
          status: 'failed',
          progress: job.progress,
          error: { code: job.error_code || 'GENERATION_FAILED', message: job.error_message || 'Unable to generate designs for this room. Please try again.' },
        },
      };
    }

    return {
      dto: {
        jobId: job.id,
        status: job.status,
        progress: job.progress,
        createdAt: job.created_at,
        updatedAt: job.updated_at,
        estimatedSecondsRemaining: Math.max(0, Math.round(((100 - job.progress) / 100) * 60)),
      },
    };
  }

  async toCompletedDto(job) {
    return {
      jobId: job.id,
      status: 'completed',
      progress: 100,
      createdAt: job.created_at,
      completedAt: job.completed_at,
      requestSummary: {
        roomType: job.room_type,
        styleId: job.style_id,
        preferences: job.preferences,
      },
      designs: (job.designs || []).map((d) => ({
        id: d.id,
        title: d.title,
        badge: d.badge,
        description: d.description,
        imageUrl: d.image?.url || null,
        colors: parseJsonArray(d.colors, []),
        shoppingList: parseJsonArray(d.shopping_list, []),
        productReferences: parseJsonArray(d.product_references, []),
        costEstimate: d.cost_estimate || null,
        isFavourite: d.is_favourite,
      })),
    };
  }

  async processJob(jobId) {
    const job = await designJobRepository.findById(jobId);
    if (!job) return;

    try {
      await designJobRepository.update(jobId, { status: 'processing', progress: 10 });

      const [photoAsset, mapAsset] = await Promise.all([
        assetRepository.findById(job.room_photo_asset_id),
        job.room_map_asset_id ? assetRepository.findById(job.room_map_asset_id) : null,
      ]);
      if (!photoAsset || (job.room_map_asset_id && !mapAsset)) throw new GenerationError('Source assets are missing');

      const photoPath = toDiskPath(photoAsset.url);
      const mapPath = mapAsset ? toDiskPath(mapAsset.url) : null;

      const { roomStructure, concepts } = await geminiService.analyze({
        photoPath,
        photoMime: photoAsset.mime,
        mapPath,
        mapMime: mapAsset?.mime,
        roomType: job.room_type,
        roomTypeOther: job.room_type_other,
        styleId: job.style_id,
        preferences: job.preferences,
        conceptCount: job.concept_count,
      });

      await designJobRepository.update(jobId, { progress: 35, room_structure: roomStructure });

      const designRows = [];
      for (let i = 0; i < concepts.length; i += 1) {
        const concept = concepts[i];

        // Retrieve + match real catalogue products BEFORE generation (IMAGE_ENGINE.md
        // §4 Step 5/6) so a small set of real product images can be sent as generation
        // references, not just attached afterwards as a "shop the look" afterthought.
        let matchedShoppingList = [];
        try {
          matchedShoppingList = await productMatchService.buildShoppingList(concept.shoppingList);
        } catch (matchError) {
          console.warn(`[design-job ${jobId}] product matching skipped:`, matchError.message);
        }
        const { geminiRefs: productReferences, dto: productReferencesDto } = buildProductReferences(matchedShoppingList);
        const costEstimate = productMatchService.buildCostEstimate(matchedShoppingList);

        const image = await geminiService.generateImage({
          photoPath,
          photoMime: photoAsset.mime,
          mapPath,
          mapMime: mapAsset?.mime,
          concept,
          roomType: job.room_type,
          roomTypeOther: job.room_type_other,
          styleId: job.style_id,
          preferences: job.preferences,
          roomStructure,
          productReferences,
        });

        const designId = newId('des');
        const ext = EXT_BY_MIME[image.mimeType] || '.png';
        const filename = `${designId}${ext}`;
        await fs.writeFile(`${designsDir}/${filename}`, Buffer.from(image.data, 'base64'));

        const imageAsset = await assetRepository.create({
          id: newId('ast'),
          type: 'design',
          url: toPublicUrl(`designs/${filename}`),
          mime: image.mimeType,
          session_id: job.session_id,
          owner_user_id: job.user_id,
          status: 'active',
        });

        designRows.push({
          id: designId,
          job_id: job.id,
          title: concept.title,
          badge: concept.badge,
          description: concept.description,
          image_asset_id: imageAsset.id,
          colors: concept.colors,
          shopping_list: matchedShoppingList,
          product_references: productReferencesDto,
          cost_estimate: costEstimate,
        });

        await designJobRepository.update(jobId, { progress: 35 + Math.round(((i + 1) / concepts.length) * 60) });
      }

      await designRepository.bulkCreate(designRows);
      await designJobRepository.update(jobId, {
        status: 'completed',
        progress: 100,
        completed_at: new Date(),
        credits_consumed: designRows.length,
      });
    } catch (err) {
      console.error(`[design-job ${jobId}] generation failed:`, err);
      // Nothing was persisted for this job (bulkCreate above never ran), so
      // the full reservation is refunded — a failed generation never
      // permanently consumes credits (user.md §6).
      try {
        await creditService.refund(job.user_id, job.credits_reserved, {
          designJobId: jobId,
          reason: 'Generation failed — full refund',
        });
      } catch (refundErr) {
        console.error(`[design-job ${jobId}] credit refund failed:`, refundErr);
      }
      await designJobRepository.update(jobId, {
        status: 'failed',
        credits_consumed: 0,
        error_code: err.code || 'GENERATION_FAILED',
        error_message: userFacingGenerationError(err),
      });
    }
  }

  /**
   * Playground — regenerate a single design's image with tweaked style/preferences,
   * reusing the job's already-known roomStructure (no re-analyze needed). Saves the
   * result as a new variant Design row alongside the original (non-destructive).
   */
  async regenerateDesign(jobId, designId, overrides, { sessionId, userId }) {
    const job = await designJobRepository.findById(jobId);
    if (!job) return { notFound: true };

    const isOwner = job.user_id ? job.user_id === userId : job.session_id ? job.session_id === sessionId : true;
    if (!isOwner) return { forbidden: true };

    if (job.status !== 'completed') {
      throw new ValidationFailedError([{ field: 'jobId', message: 'Job is not completed yet', code: 'JOB_NOT_COMPLETED' }]);
    }

    const sourceDesign = await designRepository.findById(designId);
    if (!sourceDesign || sourceDesign.job_id !== jobId) return { notFound: true };

    const [photoAsset, mapAsset] = await Promise.all([
      assetRepository.findById(job.room_photo_asset_id),
      job.room_map_asset_id ? assetRepository.findById(job.room_map_asset_id) : null,
    ]);
    if (!photoAsset || (job.room_map_asset_id && !mapAsset)) throw new GenerationError('Source assets are missing');

    const mergedStyleId = overrides.styleId || job.style_id;
    const mergedPreferences = { ...job.preferences, ...(overrides.preferences || {}) };

    const concept = {
      title: sourceDesign.title,
      badge: sourceDesign.badge,
      description: sourceDesign.description,
      imagePrompt: sourceDesign.description,
    };

    // Reuse the source design's already-matched product references as generation
    // references for this variant too (no need to re-run matching for a style tweak).
    const sourceReferences = parseJsonArray(sourceDesign.product_references, []);
    const productReferences = sourceReferences
      .map((ref) => {
        const asset = resolveLocalAsset(ref.imageUrl);
        return asset ? { imagePath: asset.path, mimeType: asset.mimeType, label: ref.name } : null;
      })
      .filter(Boolean);

    const image = await geminiService.generateImage({
      photoPath: toDiskPath(photoAsset.url),
      photoMime: photoAsset.mime,
      mapPath: mapAsset ? toDiskPath(mapAsset.url) : null,
      mapMime: mapAsset?.mime,
      concept,
      roomType: job.room_type,
      roomTypeOther: job.room_type_other,
      styleId: mergedStyleId,
      preferences: mergedPreferences,
      roomStructure: job.room_structure,
      productReferences,
    });

    const newDesignId = newId('des');
    const ext = EXT_BY_MIME[image.mimeType] || '.png';
    const filename = `${newDesignId}${ext}`;
    await fs.writeFile(`${designsDir}/${filename}`, Buffer.from(image.data, 'base64'));

    const imageAsset = await assetRepository.create({
      id: newId('ast'),
      type: 'design',
      url: toPublicUrl(`designs/${filename}`),
      mime: image.mimeType,
      session_id: job.session_id,
      owner_user_id: job.user_id,
      status: 'active',
    });

    const newDesign = await designRepository.create({
      id: newDesignId,
      job_id: jobId,
      parent_design_id: sourceDesign.id,
      title: sourceDesign.title,
      badge: STYLE_LABELS[mergedStyleId] || sourceDesign.badge,
      description: sourceDesign.description,
      image_asset_id: imageAsset.id,
      colors: sourceDesign.colors,
      shopping_list: sourceDesign.shopping_list,
      product_references: sourceDesign.product_references,
      cost_estimate: sourceDesign.cost_estimate,
    });

    return {
      dto: {
        id: newDesign.id,
        title: newDesign.title,
        badge: newDesign.badge,
        description: newDesign.description,
        imageUrl: imageAsset.url,
        colors: parseJsonArray(newDesign.colors, []),
        shoppingList: parseJsonArray(newDesign.shopping_list, []),
        productReferences: parseJsonArray(newDesign.product_references, []),
        costEstimate: newDesign.cost_estimate || null,
      },
    };
  }
}

export { ValidationFailedError };
export default new DesignJobService();
