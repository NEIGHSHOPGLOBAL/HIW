/**
 * RateCard Repository — all database queries for the RateCard / RateCardItem entities.
 */

import { Op } from 'sequelize';
import { RateCard, RateCardItem } from '../models/index.js';

export class RateCardRepository {
  async create(data) {
    return RateCard.create(data);
  }

  async findById(id) {
    return RateCard.findByPk(id, { include: [{ model: RateCardItem, as: 'items' }] });
  }

  async findAll() {
    return RateCard.findAll({ include: [{ model: RateCardItem, as: 'items' }], order: [['updated_at', 'DESC']] });
  }

  async findPublishedForCity(city) {
    return RateCard.findOne({
      where: { city, status: 'published', owner_type: 'global' },
      include: [{ model: RateCardItem, as: 'items' }],
      order: [['version', 'DESC']],
    });
  }

  async findPreviousVersion(city, beforeVersion) {
    return RateCard.findOne({
      where: { city, version: { [Op.lt]: beforeVersion } },
      include: [{ model: RateCardItem, as: 'items' }],
      order: [['version', 'DESC']],
    });
  }

  async update(id, data) {
    const card = await RateCard.findByPk(id);
    if (!card) return null;
    await card.update(data);
    return card;
  }

  async addItems(rateCardId, items = []) {
    if (!items.length) return [];
    return RateCardItem.bulkCreate(items.map((item) => ({ ...item, rate_card_id: rateCardId })));
  }

  async replaceItems(rateCardId, items = []) {
    await RateCardItem.destroy({ where: { rate_card_id: rateCardId } });
    return this.addItems(rateCardId, items);
  }

  async findItemsByCardId(rateCardId) {
    return RateCardItem.findAll({ where: { rate_card_id: rateCardId } });
  }
}

export default new RateCardRepository();
