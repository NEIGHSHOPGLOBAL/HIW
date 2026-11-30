import { Op } from 'sequelize';
import { FurnitureProduct, AffiliateClick } from '../models/index.js';

const AFFILIATE_BASE = process.env.PEPPERFRY_AFFILIATE_BASE || 'https://inr.deals/track?id=hom679214121&src=merchant-detail-backend&campaign=cps';
export function affiliateUrlFor(productUrl) { return `${AFFILIATE_BASE}&url=${encodeURIComponent(productUrl)}`; }
export function isVerifiedAffiliate(url) { try { return new URL(url).hostname === 'inr.deals'; } catch { return false; } }

export class FurnitureCatalogService {
  async list({ category, search, limit = 50 } = {}) {
    const where = { isActive: true }; if (category) where.category = category; if (search) where.name = { [Op.like]: `%${search}%` };
    const products = await FurnitureProduct.findAll({ where, limit: Math.min(Number(limit) || 50, 100), order: [['last_synced_at', 'DESC']] });
    return products.map((product) => { const data = product.toJSON(); delete data.affiliateUrl; return data; });
  }
  async find(id) { return FurnitureProduct.findOne({ where: { id, isActive: true } }); }
  async visit(id, req) {
    const product = await this.find(id); if (!product) return null;
    const affiliate = isVerifiedAffiliate(product.affiliateUrl); const destination = affiliate ? product.affiliateUrl : product.productUrl;
    const designJobId = req.query?.designJobId || null;
    const sessionId = req.sessionId || req.query?.sessionId || null;
    await AffiliateClick.create({
      furnitureProductId: product.id,
      affiliate,
      referrer: req.get('referer') || null,
      userAgent: req.get('user-agent') || null,
      designJobId,
      sessionId,
      createdAt: new Date(),
    });
    return { destination, affiliate };
  }
}
export default new FurnitureCatalogService();
