/**
 * CalcProject Service — orchestrates the Smart Calculator's 15 tools against a
 * persisted project: owner/session scoping, rate-card defaults, rooms (Tool 01),
 * per-tool inputs (Tools 02-08, 11-14), BOQ (Tool 09), quotation (Tool 10) and
 * the dashboard aggregator (Tool 15).
 *
 * All actual math lives in app/services/calculator/* (pure, no DB). This file
 * is the only place that resolves rate-card defaults, merges them with
 * caller-supplied inputs, and persists inputs/results.
 */

import crypto from 'crypto';
import calcProjectRepository from '../repositories/CalcProjectRepository.js';
import calcRoomRepository from '../repositories/CalcRoomRepository.js';
import calcToolDataRepository from '../repositories/CalcToolDataRepository.js';
import calcBoqLineRepository from '../repositories/CalcBoqLineRepository.js';
import quotationRepository from '../repositories/QuotationRepository.js';
import rateCardRepository from '../repositories/RateCardRepository.js';
import rateCardService from './RateCardService.js';
import { CALCULATORS } from './calculator/index.js';
import { newId } from '../support/id.js';

export class ValidationFailedError extends Error {
  constructor(errors) {
    super('Validation failed');
    this.errors = errors;
  }
}

// Default door/window sizes (ft) for Tool 01 when nothing is supplied —
// matches the blueprint's golden test fixture (door 7x3, window 4x4).
const DEFAULT_ROOM_GLOBALS = { doorHeight: 7, doorWidth: 3, windowHeight: 4, windowWidth: 4 };

// Tools whose *price/cost output* should be treated as "the number" when
// auto-generating a BOQ line for that tool, and the human label to show.
const BOQ_AUTO_TOOLS = {
  kitchen: { label: 'Modular Kitchen', pick: (r) => r.price },
  wardrobe: { label: 'Wardrobes', pick: (r) => r.totals?.price },
  ply: { label: 'Ply & Laminate', pick: (r) => r.materialCost },
  ceiling: { label: 'False Ceiling', pick: (r) => r.price },
  paint: { label: 'Paint & Wallpaper', pick: (r) => r.price },
  flooring: { label: 'Flooring & Tiles', pick: (r) => r.price },
  electrical: { label: 'Electrical Points', pick: (r) => r.price },
};

// Maps each tool's pure-function input field names to the rate_card_items
// tool_key that supplies its default value (see database/seeders/002-rate-card.js
// and 003-calc-rates.js). Caller-supplied inputs always win over these defaults.
const RATE_KEY_MAP = {
  kitchen: {
    baseRate: 'kitchen_base_rate',
    wallRate: 'kitchen_wall_rate',
    tallRate: 'kitchen_tall_rate',
    cornerExtra: 'kitchen_corner_extra',
    counterRate: 'kitchen_counter_rate',
    labourPct: 'kitchen_labour_pct',
    marginPct: 'kitchen_margin_pct',
  },
  wardrobe: {
    hingedRate: 'wardrobe_hinged_rate',
    slidingRate: 'wardrobe_sliding_rate',
    loftRate: 'wardrobe_loft_rate',
    loftHeight: 'wardrobe_loft_height',
    labourPct: 'wardrobe_labour_pct',
    marginPct: 'wardrobe_margin_pct',
  },
  ply: {
    sheetSize: 'ply_sheet_size',
    wastagePct: 'ply_wastage_pct',
    plyRatePerSheet: 'ply_rate_per_sheet',
    laminateRatePerSheet: 'laminate_rate_per_sheet',
    edgeBandRatePerLength: 'edge_band_rate',
    fixingsPct: 'ply_fixings_pct',
  },
  ceiling: {
    materialRate: 'ceiling_material_rate',
    labourRate: 'ceiling_labour_rate',
    boardSize: 'ceiling_board_size',
    wastagePct: 'ceiling_wastage_pct',
    areaPerDownlight: 'ceiling_area_per_downlight',
    lightRate: 'ceiling_light_rate',
    coveRate: 'ceiling_cove_rate',
    ledRate: 'ceiling_led_rate',
    marginPct: 'ceiling_margin_pct',
  },
  paint: {
    coats: 'paint_coats',
    coveragePerLitre: 'paint_coverage_per_litre',
    canSize: 'paint_can_size',
    paintRate: 'paint_rate_per_litre',
    primerCoverage: 'primer_coverage',
    primerRate: 'primer_rate',
    puttyCoverage: 'putty_coverage',
    puttyRate: 'putty_rate',
    wallpaperRollCovers: 'wallpaper_roll_covers',
    wallpaperRate: 'wallpaper_rate',
    wallpaperWastagePct: 'wallpaper_wastage_pct',
    paintLabourPerSqft: 'paint_labour_per_sqft',
    wallpaperFixingPerRoll: 'wallpaper_fixing_per_roll',
    marginPct: 'paint_margin_pct',
  },
  flooring: {
    tileSize: 'flooring_tile_size',
    piecesPerBox: 'flooring_pieces_per_box',
    boxPrice: 'flooring_box_price',
    wastagePct: 'flooring_wastage_pct',
    labourRate: 'flooring_labour_rate',
    adhesiveRate: 'flooring_adhesive_rate',
    skirtingRate: 'flooring_skirting_rate',
    marginPct: 'flooring_margin_pct',
  },
  electrical: {
    lightRate: 'electrical_light_rate',
    fanRate: 'electrical_fan_rate',
    socket6ARate: 'electrical_socket_6a_rate',
    socket16ARate: 'electrical_socket_16a_rate',
    acPointRate: 'electrical_ac_point_rate',
    tvPointRate: 'electrical_tv_point_rate',
    profileLightRate: 'electrical_profile_light_rate',
    dbLumpSum: 'electrical_db_lump_sum',
    labourSharePct: 'electrical_labour_share_pct',
    marginPct: 'electrical_margin_pct',
  },
  fee: {
    percentValue: 'fee_percent_value',
    ratePerSqft: 'fee_rate_per_sqft',
    gstPct: 'gst_pct',
  },
  margin: {
    overheadPct: 'margin_overhead_pct',
    targetMarginPct: 'margin_target_pct',
  },
  packages: {
    gstPct: 'gst_pct',
  },
  rates: {},
  // 'boq' has no rate-card-backed inputs of its own — contingency/GST default
  // from the project's rate card inside computeBoq(), but it is still settable
  // via PUT /projects/:id/tools/boq (see setToolInputs' special-case branch)
  // so the calculator UI can save/replace the manual BOQ line items.
  boq: {},
};

// Tools settable through PUT /projects/:id/tools/:tool. 'rooms' and
// 'quotation' each have their own dedicated endpoints/flows instead.
export const SETTABLE_TOOL_KEYS = Object.keys(RATE_KEY_MAP);

function isOwner(project, { userId, sessionId }) {
  if (project.owner_user_id) return project.owner_user_id === userId;
  if (project.session_id) return project.session_id === sessionId;
  return true;
}

export class CalcProjectService {
  async createProject(body, { sessionId, userId }) {
    if (!body?.name) {
      throw new ValidationFailedError([{ field: 'name', message: 'name is required' }]);
    }

    let rateCardId = body.rateCardId || null;
    if (!rateCardId && body.city) {
      const defaultCard = await rateCardService.getDefaultForCity(body.city);
      rateCardId = defaultCard?.id || null;
    }

    const project = await calcProjectRepository.create({
      id: newId('prj'),
      owner_user_id: userId || null,
      session_id: userId ? null : sessionId || null,
      name: body.name,
      client_name: body.clientName || null,
      site: body.site || null,
      city: body.city || null,
      rate_card_id: rateCardId,
      design_job_id: body.designJobId || null,
      status: body.status || 'draft',
      carpet_area: body.carpetArea || null,
    });

    return this.toProjectDto(project);
  }

  async listProjects({ sessionId, userId }) {
    const projects = await calcProjectRepository.listForRequester({ sessionId, userId });
    return projects.map((p) => this.toProjectDto(p));
  }

  async getProject(id, requester) {
    const project = await calcProjectRepository.findByIdWithRelations(id);
    if (!project) return { notFound: true };
    if (!isOwner(project, requester)) return { forbidden: true };

    return { dto: await this.toFullProjectDto(project) };
  }

  async updateProject(id, body, requester) {
    const project = await calcProjectRepository.findById(id);
    if (!project) return { notFound: true };
    if (!isOwner(project, requester)) return { forbidden: true };

    const patch = {};
    if (body.name !== undefined) patch.name = body.name;
    if (body.clientName !== undefined) patch.client_name = body.clientName;
    if (body.site !== undefined) patch.site = body.site;
    if (body.city !== undefined) patch.city = body.city;
    if (body.rateCardId !== undefined) patch.rate_card_id = body.rateCardId;
    if (body.status !== undefined) patch.status = body.status;
    if (body.carpetArea !== undefined) patch.carpet_area = body.carpetArea;

    const updated = await calcProjectRepository.update(id, patch);
    return { dto: this.toProjectDto(updated) };
  }

  async deleteProject(id, requester) {
    const project = await calcProjectRepository.findById(id);
    if (!project) return { notFound: true };
    if (!isOwner(project, requester)) return { forbidden: true };

    await calcProjectRepository.delete(id);
    return { deleted: true };
  }

  /** PUT /projects/:id/rooms — replace-all semantics, then recompute + cache Tool 01. */
  async setRooms(id, rooms, requester) {
    const project = await calcProjectRepository.findById(id);
    if (!project) return { notFound: true };
    if (!isOwner(project, requester)) return { forbidden: true };

    if (!Array.isArray(rooms)) {
      throw new ValidationFailedError([{ field: 'rooms', message: 'rooms must be an array' }]);
    }

    await calcRoomRepository.replaceAllForProject(id, rooms);
    const results = await this.recomputeRooms(id);

    // Keep carpet_area on the project row in sync so other tools/flows that
    // just need the number (fee per-sqft, packages, dashboard) don't need to
    // re-run Tool 01 themselves.
    await calcProjectRepository.update(id, { carpet_area: results.totals.carpetArea });

    return { dto: results };
  }

  /** Recompute Tool 01 from the project's current CalcRoom rows and cache it in CalcToolData. */
  async recomputeRooms(projectId, globalsOverride = {}) {
    const rooms = await calcRoomRepository.findByProjectId(projectId);
    const inputs = {
      ...DEFAULT_ROOM_GLOBALS,
      ...globalsOverride,
      rooms: rooms.map((r) => ({
        name: r.name,
        length: Number(r.length),
        breadth: Number(r.breadth),
        height: Number(r.height),
        doors: r.doors,
        windows: r.windows,
      })),
    };
    const results = CALCULATORS.rooms(inputs);
    await calcToolDataRepository.upsert(projectId, 'rooms', { inputs, results });
    return results;
  }

  async getRoomTotals(projectId) {
    const cached = await calcToolDataRepository.findByProjectAndTool(projectId, 'rooms');
    if (cached?.results?.totals) return cached.results.totals;
    return this.recomputeRooms(projectId).then((r) => r.totals);
  }

  /** PUT /projects/:id/tools/:tool — generic setter for Tools 02-08, 11-14. */
  async setToolInputs(id, toolKey, rawInputs, requester) {
    if (!SETTABLE_TOOL_KEYS.includes(toolKey)) {
      throw new ValidationFailedError([{ field: 'tool', message: `Unknown or non-settable tool key: ${toolKey}` }]);
    }

    const project = await calcProjectRepository.findById(id);
    if (!project) return { notFound: true };
    if (!isOwner(project, requester)) return { forbidden: true };

    // 'boq' is special: the UI saves/replaces the *manual* line items here,
    // then we recompute the full BOQ (manual + auto-pulled Tool 02-08 lines)
    // so the response always matches what GET /projects/:id/boq returns.
    if (toolKey === 'boq') {
      const manualLines = Array.isArray(rawInputs?.lines) ? rawInputs.lines : [];
      await calcBoqLineRepository.replaceManualForProject(id, manualLines);
      const results = await this.computeBoq(project);
      return { dto: { inputs: { lines: manualLines }, results } };
    }

    const defaults = await this.buildDefaultsForTool(project, toolKey);
    const inputs = await this.withToolSpecificAutoFills(project.id, toolKey, { ...defaults, ...(rawInputs || {}) });

    const results = CALCULATORS[toolKey](inputs);
    await calcToolDataRepository.upsert(id, toolKey, { inputs, results });

    return { dto: { inputs, results } };
  }

  /** Pulls sensible defaults (wallArea/ceilingArea for paint, area/perimeter for flooring) from Tool 01's cache. */
  async withToolSpecificAutoFills(projectId, toolKey, inputs) {
    if (toolKey === 'paint' && (inputs.wallArea === undefined || inputs.ceilingArea === undefined)) {
      const totals = await this.getRoomTotals(projectId);
      return {
        ...inputs,
        wallArea: inputs.wallArea ?? totals.netWallArea,
        ceilingArea: inputs.ceilingArea ?? totals.ceilingArea,
      };
    }
    if (toolKey === 'flooring' && (inputs.area === undefined || inputs.perimeter === undefined)) {
      const totals = await this.getRoomTotals(projectId);
      return {
        ...inputs,
        area: inputs.area ?? totals.carpetArea,
        perimeter: inputs.perimeter ?? totals.totalWallLength,
      };
    }
    return inputs;
  }

  async buildDefaultsForTool(project, toolKey) {
    const rateMap = RATE_KEY_MAP[toolKey] || {};
    if (!Object.keys(rateMap).length) return {};

    const items = project.rate_card_id ? await rateCardRepository.findItemsByCardId(project.rate_card_id) : [];
    const byToolKey = {};
    for (const item of items) byToolKey[item.tool_key] = Number(item.value);

    const defaults = {};
    for (const [field, rateKey] of Object.entries(rateMap)) {
      if (byToolKey[rateKey] !== undefined) defaults[field] = byToolKey[rateKey];
    }
    return defaults;
  }

  /** GET /projects/:id/boq — pulls Tool 02-08 results + manual lines, runs Tool 09. */
  async getBoq(id, requester) {
    const project = await calcProjectRepository.findById(id);
    if (!project) return { notFound: true };
    if (!isOwner(project, requester)) return { forbidden: true };

    const result = await this.computeBoq(project);
    return { dto: result };
  }

  async computeBoq(project) {
    const toolRows = await calcToolDataRepository.findAllByProjectId(project.id);
    const manualLines = await calcBoqLineRepository.findManualByProjectId(project.id);

    const autoLines = [];
    for (const row of toolRows) {
      const config = BOQ_AUTO_TOOLS[row.tool_key];
      if (!config) continue;
      const amount = config.pick(row.results || {});
      if (amount === undefined || amount === null) continue;
      autoLines.push({
        room: 'General',
        item: config.label,
        unit: 'lump sum',
        qty: 1,
        rate: amount,
        sourceTool: row.tool_key,
      });
    }

    const lines = [
      ...autoLines,
      ...manualLines.map((l) => ({
        room: l.room,
        item: l.item,
        spec: l.spec,
        unit: l.unit,
        qty: Number(l.qty),
        rate: Number(l.rate),
        sourceTool: 'manual',
      })),
    ];

    const totals = await this.getRoomTotals(project.id);
    const rateDefaults = await this.getGlobalPctDefaults(project);

    const inputs = {
      lines,
      contingencyPct: rateDefaults.contingencyPct,
      gstPct: rateDefaults.gstPct,
      carpetArea: Number(project.carpet_area) || totals.carpetArea || 0,
    };

    const results = CALCULATORS.boq(inputs);
    await calcToolDataRepository.upsert(project.id, 'boq', { inputs, results });
    return results;
  }

  async getGlobalPctDefaults(project) {
    const items = project.rate_card_id ? await rateCardRepository.findItemsByCardId(project.rate_card_id) : [];
    const byToolKey = {};
    for (const item of items) byToolKey[item.tool_key] = Number(item.value);
    return {
      contingencyPct: byToolKey.contingency_pct ?? 0.03,
      gstPct: byToolKey.gst_pct ?? 0.18,
      discountPct: byToolKey.quote_discount_pct ?? 0,
    };
  }

  /** POST /projects/:id/quotation — Tool 10, persists a Quotation row. */
  async generateQuotation(id, body, requester) {
    const project = await calcProjectRepository.findById(id);
    if (!project) return { notFound: true };
    if (!isOwner(project, requester)) return { forbidden: true };

    const boqResult = await this.computeBoq(project);
    const pctDefaults = await this.getGlobalPctDefaults(project);

    const quoteDate = body.quoteDate || new Date().toISOString().slice(0, 10);
    const inputs = {
      quoteNo: body.quoteNo || `QUO-${Date.now()}`,
      firmBranding: body.firmBranding || null,
      boqAmount: boqResult.boqTotal,
      contingencyPct: body.contingencyPct ?? pctDefaults.contingencyPct,
      discountPct: body.discountPct ?? pctDefaults.discountPct,
      gstPct: body.gstPct ?? pctDefaults.gstPct,
      extraItemsTotal: Number(body.extraItemsTotal) || 0,
      stageShares: body.stageShares || [0.1, 0.4, 0.4, 0.1],
      quoteDate,
      validityDays: body.validityDays ?? 30,
    };

    const results = CALCULATORS.quotation(inputs);

    const quotation = await quotationRepository.create({
      id: newId('quo'),
      project_id: id,
      quote_no: inputs.quoteNo,
      firm_branding: inputs.firmBranding,
      discount_pct: inputs.discountPct,
      gst_pct: inputs.gstPct,
      stage_split: { shares: results.stageShares, amounts: results.stageAmounts },
      extra_items_total: inputs.extraItemsTotal,
      total: results.grandTotal,
      valid_till: results.validTill,
      share_slug: crypto.randomBytes(12).toString('hex'),
      status: 'draft',
    });

    return { dto: { ...results, id: quotation.id, shareSlug: quotation.share_slug, status: quotation.status } };
  }

  /** GET /projects/:id/dashboard — Tool 15, read-only aggregate of everything already computed. */
  async getDashboard(id, requester) {
    const project = await calcProjectRepository.findById(id);
    if (!project) return { notFound: true };
    if (!isOwner(project, requester)) return { forbidden: true };

    const [rooms, toolRows, latestQuotation] = await Promise.all([
      calcRoomRepository.findByProjectId(id),
      calcToolDataRepository.findAllByProjectId(id),
      quotationRepository.findLatestByProjectId(id),
    ]);

    const byToolKey = {};
    for (const row of toolRows) byToolKey[row.tool_key] = row.results;

    const totals = byToolKey.rooms?.totals;
    const boqResults = byToolKey.boq || (await this.computeBoq(project));

    const dto = CALCULATORS.dashboard({
      carpetArea: Number(project.carpet_area) || totals?.carpetArea || 0,
      roomsCount: rooms.length,
      boqTotal: boqResults?.grandTotal ?? 0,
      quotationGrandTotal: latestQuotation ? Number(latestQuotation.total) : 0,
      kitchenResults: byToolKey.kitchen,
      wardrobeResults: byToolKey.wardrobe,
      marginResults: byToolKey.margin,
      feeResults: byToolKey.fee,
    });

    return { dto };
  }

  toProjectDto(project) {
    return {
      id: project.id,
      name: project.name,
      clientName: project.client_name,
      site: project.site,
      city: project.city,
      rateCardId: project.rate_card_id,
      designJobId: project.design_job_id,
      status: project.status,
      carpetArea: project.carpet_area !== null ? Number(project.carpet_area) : null,
      createdAt: project.created_at,
      updatedAt: project.updated_at,
    };
  }

  async toFullProjectDto(project) {
    const dto = this.toProjectDto(project);
    dto.rooms = (project.rooms || []).map((r) => ({
      id: r.id,
      name: r.name,
      length: Number(r.length),
      breadth: Number(r.breadth),
      height: Number(r.height),
      doors: r.doors,
      windows: r.windows,
      sort: r.sort,
    }));
    dto.toolData = (project.toolData || []).map((row) => ({
      tool_key: row.tool_key,
      inputs: row.inputs,
      results: row.results,
    }));
    dto.boqLines = (project.boqLines || []).map((l) => ({
      id: l.id,
      room: l.room,
      item: l.item,
      spec: l.spec,
      unit: l.unit,
      qty: Number(l.qty),
      rate: Number(l.rate),
      amount: Number(l.amount),
      sourceTool: l.source_tool,
    }));
    dto.quotations = (project.quotations || []).map((q) => ({
      id: q.id,
      quoteNo: q.quote_no,
      total: Number(q.total),
      status: q.status,
      shareSlug: q.share_slug,
      validTill: q.valid_till,
    }));
    return dto;
  }
}

export default new CalcProjectService();
