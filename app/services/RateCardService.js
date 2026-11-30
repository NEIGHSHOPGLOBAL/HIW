/**
 * RateCard Service — admin CRUD for city rate cards + a public getDefaultForCity
 * helper used by the quick-estimate and project-creation flows.
 */

import rateCardRepository from '../repositories/RateCardRepository.js';

export class RateCardService {
  async list() {
    const cards = await rateCardRepository.findAll();
    return cards.map((c) => this.toDto(c));
  }

  async getById(id) {
    const card = await rateCardRepository.findById(id);
    return card ? this.toDto(card) : null;
  }

  async create({ city, name, items = [], ownerType = 'global', ownerId = null, effectiveFrom = null }) {
    const card = await rateCardRepository.create({
      owner_type: ownerType,
      owner_id: ownerId,
      city,
      name,
      version: 1,
      status: 'draft',
      effective_from: effectiveFrom || new Date().toISOString().slice(0, 10),
    });
    if (items.length) {
      await rateCardRepository.addItems(card.id, items.map(this.normalizeItem));
    }
    return this.getById(card.id);
  }

  /** Update items + bump version (a rate card revision is immutable history-wise). */
  async update(id, { name, items, effectiveFrom } = {}) {
    const existing = await rateCardRepository.findById(id);
    if (!existing) return null;

    const patch = {};
    if (name !== undefined) patch.name = name;
    if (effectiveFrom !== undefined) patch.effective_from = effectiveFrom;
    if (items !== undefined) patch.version = (existing.version || 1) + 1;

    await rateCardRepository.update(id, patch);
    if (items !== undefined) {
      await rateCardRepository.replaceItems(id, items.map(this.normalizeItem));
    }
    return this.getById(id);
  }

  async publish(id) {
    const updated = await rateCardRepository.update(id, { status: 'published' });
    return updated ? this.getById(id) : null;
  }

  async diffAgainstPrevious(id) {
    const current = await rateCardRepository.findById(id);
    if (!current) return null;

    const previous = await rateCardRepository.findPreviousVersion(current.city, current.version);
    const currentItems = this.indexItemsByToolKey(current.items || []);
    const previousItems = this.indexItemsByToolKey(previous?.items || []);

    const toolKeys = new Set([...Object.keys(currentItems), ...Object.keys(previousItems)]);
    const diff = [...toolKeys].map((toolKey) => {
      const curr = currentItems[toolKey];
      const prev = previousItems[toolKey];
      const changed = Boolean(prev) && Boolean(curr) && Number(prev.value) !== Number(curr.value);
      return {
        toolKey,
        label: curr?.label || prev?.label || toolKey,
        previousValue: prev ? Number(prev.value) : null,
        currentValue: curr ? Number(curr.value) : null,
        status: !prev ? 'added' : !curr ? 'removed' : changed ? 'changed' : 'unchanged',
      };
    });

    return {
      currentVersion: current.version,
      previousVersion: previous?.version ?? null,
      diff,
    };
  }

  async getDefaultForCity(city) {
    const card = await rateCardRepository.findPublishedForCity(city);
    return card ? this.toDto(card) : null;
  }

  indexItemsByToolKey(items) {
    const byKey = {};
    for (const item of items) {
      byKey[item.tool_key] = item;
    }
    return byKey;
  }

  normalizeItem(item) {
    return {
      tool_key: item.toolKey || item.tool_key,
      label: item.label,
      unit: item.unit || null,
      value: item.value,
      market_min: item.marketMin ?? item.market_min ?? null,
      market_max: item.marketMax ?? item.market_max ?? null,
    };
  }

  toDto(card) {
    return {
      id: card.id,
      ownerType: card.owner_type,
      ownerId: card.owner_id,
      city: card.city,
      name: card.name,
      version: card.version,
      status: card.status,
      effectiveFrom: card.effective_from,
      items: (card.items || []).map((item) => ({
        id: item.id,
        toolKey: item.tool_key,
        label: item.label,
        unit: item.unit,
        value: Number(item.value),
        marketMin: item.market_min !== null ? Number(item.market_min) : null,
        marketMax: item.market_max !== null ? Number(item.market_max) : null,
      })),
    };
  }
}

export default new RateCardService();
