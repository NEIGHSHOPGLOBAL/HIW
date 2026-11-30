/**
 * GeminiService — Google Gemini analyze + generate pipeline (blueprint sheet 13: AI Pipeline).
 * Talks to the Gemini REST API directly (X-goog-api-key header, POST .../models/{model}:generateContent).
 */

import fs from 'fs/promises';
import { geminiConfig } from '../../config/gemini.js';
import { callGemini, GenerationError } from './GeminiClient.js';
import { ROOM_TYPES_LABELS, STYLE_LABELS } from '../support/labels.js';
import { PRODUCT_CATEGORIES } from '../support/productCatalog.js';

const HEX_RE = /^#[0-9a-f]{6}$/i;

async function fileToInlineData(absolutePath, mimeType) {
  if (!absolutePath) return null;
  const buffer = await fs.readFile(absolutePath);
  return { inlineData: { mimeType, data: buffer.toString('base64') } };
}

function buildPreferencesSummary({ roomType, roomTypeOther, styleId, preferences }) {
  const roomLabel = roomType === 'other' ? roomTypeOther : ROOM_TYPES_LABELS[roomType] || roomType;
  return {
    room: roomLabel,
    style: STYLE_LABELS[styleId] || styleId,
    colourPalettes: preferences.colourPalettes,
    customColorHex: preferences.customColorHex || undefined,
    materials: preferences.materials,
    mood: preferences.mood,
    budget: preferences.budget,
    layout: preferences.layout,
    notes: preferences.notes || '',
  };
}

export class GeminiService {
  /**
   * Analyze the room photo + map with Gemini and get back a structural
   * reading of the space plus `conceptCount` structured design briefs
   * (text-only, JSON-constrained output).
   */
  async analyze({ photoPath, photoMime, mapPath, mapMime, roomType, roomTypeOther, styleId, preferences, conceptCount }) {
    const photoPart = await fileToInlineData(photoPath, photoMime);
    const mapPart = await fileToInlineData(mapPath, mapMime);
    const summary = buildPreferencesSummary({ roomType, roomTypeOther, styleId, preferences });

    const sourceLine = mapPart
      ? `The first image is a photo of a real ${summary.room}; the second image is its floor plan / room map.`
      : `The image is a photo of a real ${summary.room}. No floor plan was provided.`;
    const geometryLine = mapPart
      ? 'Use the map to infer geometry, openings, and furniture footprint. Use the photo to infer lighting, existing finishes, and scale.'
      : 'Infer geometry, openings, and furniture footprint from the photo. Use it to infer lighting, existing finishes, and scale.';
    const structureSource = mapPart ? 'the floor plan' : 'the room photo';

    const instruction = `You are an interior design AI. ${sourceLine} This room is a **${summary.room}** — every concept you produce MUST stay a ${summary.room} (keep any room-defining fixtures visible in the photo, e.g. bathtub/shower/sink/toilet for a bathroom, stove/counters/sink for a kitchen, bed for a bedroom — never turn it into a different room type). ${geometryLine} Layout preference is "${preferences.layout}" (keep = preserve current furniture layout, suggest = propose a better layout, reimagine = freely reimagine furniture arrangement while keeping architecture, ai = you decide freely).

Preferences: ${JSON.stringify(summary)}

First, commit to a precise structural reading of the room from ${structureSource}: every door/opening and window, which wall each sits on (left/right/front/back, as seen in the room photo's viewpoint), and any other fixed elements (columns, alcoves, built-ins). This structural reading must be accurate — it will be used to keep every generated design faithful to the real room.

Then produce exactly ${conceptCount} distinct interior design concepts for this same real ${summary.room}, each aligned to the requested style and preferences but visually distinct from one another — and each still unmistakably a ${summary.room}. For each concept, also suggest a shopping list of 3-6 furniture/decor items that would furnish it — for each item give a category (must be one of: ${PRODUCT_CATEGORIES.join(', ')}, or "other" if nothing fits), a specific item name, a material (one of: wood, marble, stone, metal, glass, fabric, leather, rattan, concrete — or omit if not applicable), a short description, and an estimated price in Indian Rupees appropriate for the requested budget band. Respond ONLY with JSON matching the schema.`;

    const body = {
      contents: [{ parts: [photoPart, mapPart, { text: instruction }].filter(Boolean) }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            roomStructure: {
              type: 'OBJECT',
              properties: {
                openings: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      type: { type: 'STRING' },
                      wall: { type: 'STRING' },
                      notes: { type: 'STRING' },
                    },
                    required: ['type', 'wall'],
                  },
                },
                windows: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      wall: { type: 'STRING' },
                      notes: { type: 'STRING' },
                    },
                    required: ['wall'],
                  },
                },
                fixedElements: { type: 'ARRAY', items: { type: 'STRING' } },
              },
              required: ['openings', 'windows'],
            },
            concepts: {
              type: 'ARRAY',
              minItems: conceptCount,
              maxItems: conceptCount,
              items: {
                type: 'OBJECT',
                properties: {
                  title: { type: 'STRING' },
                  badge: { type: 'STRING' },
                  description: { type: 'STRING' },
                  colors: { type: 'ARRAY', minItems: 4, maxItems: 4, items: { type: 'STRING' } },
                  imagePrompt: { type: 'STRING' },
                  shoppingList: {
                    type: 'ARRAY',
                    items: {
                      type: 'OBJECT',
                      properties: {
                        category: { type: 'STRING', enum: [...PRODUCT_CATEGORIES, 'other'] },
                        itemName: { type: 'STRING' },
                        material: { type: 'STRING' },
                        description: { type: 'STRING' },
                        estimatedPriceINR: { type: 'NUMBER' },
                      },
                      required: ['category', 'itemName', 'estimatedPriceINR'],
                    },
                  },
                },
                required: ['title', 'badge', 'description', 'colors', 'imagePrompt', 'shoppingList'],
              },
            },
          },
          required: ['roomStructure', 'concepts'],
        },
      },
    };

    const json = await callGemini(geminiConfig.model, body);
    const text = json?.candidates?.[0]?.content?.parts?.find((p) => p.text)?.text;
    if (!text) throw new GenerationError('Gemini returned no analysis output');

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new GenerationError('Gemini returned malformed analysis output');
    }
    const concepts = parsed?.concepts;
    if (!Array.isArray(concepts) || concepts.length === 0) {
      throw new GenerationError('Gemini returned no design concepts');
    }

    return {
      roomStructure: normalizeRoomStructure(parsed?.roomStructure),
      concepts: concepts.slice(0, conceptCount).map((c) => ({
        title: String(c.title || 'Design Concept'),
        badge: String(c.badge || STYLE_LABELS[styleId] || styleId),
        description: String(c.description || ''),
        colors: normalizeColors(c.colors),
        imagePrompt: String(c.imagePrompt || c.description || ''),
        shoppingList: normalizeShoppingList(c.shoppingList),
      })),
    };
  }

  /**
   * Generate a single rendered image for one concept, grounded in the real
   * room photo + map so the result keeps the space's identity.
   *
   * `productReferences` (IMAGE_ENGINE.md §6.2 Mode A — product-guided room
   * generation): a small, curated set of real catalogue product images sent
   * alongside the room photo so the model can use their silhouette, material
   * and colour as a style reference. This does NOT guarantee the exact SKU
   * appears in the output — see §6.1. Keep this list short (≤3); see §6.3.
   */
  async generateImage({ photoPath, photoMime, mapPath, mapMime, concept, roomType, roomTypeOther, styleId, preferences, roomStructure, productReferences = [] }) {
    const photoPart = await fileToInlineData(photoPath, photoMime);
    const mapPart = await fileToInlineData(mapPath, mapMime);
    const summary = buildPreferencesSummary({ roomType, roomTypeOther, styleId, preferences });

    const customColorLine = preferences.customColorHex
      ? ` The user additionally wants this exact accent colour used somewhere prominent in the space: ${preferences.customColorHex}.`
      : '';

    const structureLine = buildStructureConstraint(roomStructure, preferences.layout);

    const groundingLine = mapPart
      ? `Using the first image (real ${summary.room} photo) and second image (its floor plan) as grounding`
      : `Using the image (real ${summary.room} photo) as grounding`;

    const refs = productReferences.slice(0, 3);
    const productParts = await Promise.all(refs.map((ref) => fileToInlineData(ref.imagePath, ref.mimeType)));
    const validRefs = refs.filter((_, i) => productParts[i]);
    const productReferenceLine = validRefs.length
      ? ` PRODUCT REFERENCES: the additional image(s) supplied after the room photo are references for a ${validRefs.map((r) => r.label).join(', ')}. Prioritise their overall silhouette, material, colour and design details for the corresponding furniture/decor item. Do not claim exact brand, SKU or product fidelity — if a reference cannot be integrated naturally, use a visually compatible substitute rather than an implausible object.`
      : '';

    const instruction = `${groundingLine}, generate a photorealistic interior design render of this SAME ${summary.room} reimagined as: "${concept.title}" — ${concept.description}. Design direction: ${concept.imagePrompt}. Preferences: ${JSON.stringify(summary)}.${customColorLine}${structureLine}${productReferenceLine} This MUST remain recognizably a ${summary.room} — keep any room-defining fixtures from the original photo (e.g. bathtub/shower/sink/toilet for a bathroom, stove/counters/sink for a kitchen, bed for a bedroom) unless the concept explicitly calls for changing them; never turn it into a different room type. Keep the room's real architecture, windows, and proportions; change furniture, materials, colors and decor to match the concept.`;

    const body = {
      contents: [{ parts: [photoPart, mapPart, ...productParts.filter(Boolean), { text: instruction }].filter(Boolean) }],
      generationConfig: { responseModalities: ['IMAGE'] },
    };

    const json = await callGemini(geminiConfig.imageModel, body);
    const parts = json?.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((p) => p.inlineData?.data);
    if (!imagePart) throw new GenerationError('Gemini returned no image output');

    return {
      data: imagePart.inlineData.data,
      mimeType: imagePart.inlineData.mimeType || 'image/png',
    };
  }

  /**
   * AI-assisted professional verification — evaluates SUBMITTED profile text for
   * internal consistency and plausibility only. Does NOT fetch LinkedIn/websites/
   * third-party pages; never presented as an identity/licensing guarantee.
   */
  async analyzeProfessionalProfile(profile) {
    const instruction = `You are assisting with a lightweight, non-authoritative plausibility check on a self-submitted professional directory listing for an interior design platform. You are NOT verifying identity, licensing, or legal business status — only whether the submitted information reads as internally consistent, complete, and professionally plausible, versus vague, contradictory, or spam-like.

Submitted profile:
${JSON.stringify(profile, null, 2)}

Score plausibility 0-100 (100 = detailed, consistent, professional; 0 = empty/contradictory/spammy). List up to 5 short flags for anything inconsistent, vague, or worth a human reviewer's attention (empty array if none). Write a 1-2 sentence neutral summary. Respond ONLY with JSON matching the schema.`;

    const body = {
      contents: [{ parts: [{ text: instruction }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            score: { type: 'NUMBER' },
            summary: { type: 'STRING' },
            flags: { type: 'ARRAY', items: { type: 'STRING' } },
          },
          required: ['score', 'summary', 'flags'],
        },
      },
    };

    const json = await callGemini(geminiConfig.model, body);
    const text = json?.candidates?.[0]?.content?.parts?.find((p) => p.text)?.text;
    if (!text) throw new GenerationError('Gemini returned no verification output');

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new GenerationError('Gemini returned malformed verification output');
    }

    return {
      score: Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0))),
      summary: String(parsed.summary || ''),
      flags: Array.isArray(parsed.flags) ? parsed.flags.filter((f) => typeof f === 'string').slice(0, 5) : [],
    };
  }
}

function normalizeRoomStructure(structure) {
  const openings = Array.isArray(structure?.openings)
    ? structure.openings
        .filter((o) => o && o.type && o.wall)
        .map((o) => ({ type: String(o.type), wall: String(o.wall), notes: o.notes ? String(o.notes) : '' }))
    : [];
  const windows = Array.isArray(structure?.windows)
    ? structure.windows
        .filter((w) => w && w.wall)
        .map((w) => ({ wall: String(w.wall), notes: w.notes ? String(w.notes) : '' }))
    : [];
  const fixedElements = Array.isArray(structure?.fixedElements)
    ? structure.fixedElements.filter((e) => typeof e === 'string')
    : [];
  return { openings, windows, fixedElements };
}

function buildStructureConstraint(roomStructure, layout) {
  if (!roomStructure || (!roomStructure.openings?.length && !roomStructure.windows?.length)) return '';

  const parts = [];
  for (const o of roomStructure.openings || []) {
    parts.push(`a ${o.type} on the ${o.wall} wall${o.notes ? ` (${o.notes})` : ''}`);
  }
  for (const w of roomStructure.windows || []) {
    parts.push(`a window on the ${w.wall} wall${w.notes ? ` (${w.notes})` : ''}`);
  }
  if (!parts.length) return '';

  const strength =
    layout === 'keep'
      ? 'You MUST preserve every one of these in its exact original wall position — do not remove, move, resize, or wall over any of them.'
      : 'You MUST preserve every one of these in its exact original wall position even while restyling the space — do not remove, move, or wall over any real door or window.';

  return ` STRUCTURAL FACTS (verified from the room photo and floor plan where provided, non-negotiable): this room has ${parts.join(', ')}. ${strength}`;
}

function normalizeShoppingList(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && item.category && item.itemName)
    .map((item) => ({
      category: String(item.category),
      itemName: String(item.itemName),
      material: item.material ? String(item.material) : null,
      description: item.description ? String(item.description) : '',
      estimatedPriceINR: Number(item.estimatedPriceINR) || null,
    }));
}

function normalizeColors(colors) {
  const fallback = ['#E6DDD3', '#D4C5B3', '#4E6050', '#9A7D63'];
  if (!Array.isArray(colors)) return fallback;
  const cleaned = colors.filter((c) => typeof c === 'string' && HEX_RE.test(c)).slice(0, 4);
  while (cleaned.length < 4) cleaned.push(fallback[cleaned.length]);
  return cleaned;
}

export { GenerationError };
export default new GeminiService();
