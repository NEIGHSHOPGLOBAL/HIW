import scraper from '../../services/admin/FurnitureProductScraperService.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

class FurnitureProductController {
  async index(req, res, next) { try { const result = await scraper.list(req.query); ApiResponse.ok(res, result.data, result.meta); } catch (err) { next(err); } }
  async show(req, res, next) { try { const { FurnitureProduct } = await import('../../models/index.js'); const product = await FurnitureProduct.findByPk(req.params.id); if (!product) return ApiResponse.notFound(res, 'Furniture product not found'); ApiResponse.ok(res, product); } catch (err) { next(err); } }
  async scrapeCategory(req, res, next) { try { const { url, limit = 20, category } = req.body || {}; if (!url) return ApiResponse.validationError(res, 'url is required'); const result = await scraper.scrapeCategory(url, { limit, category }); await auditLogService.record(req, { action: 'furniture_product.category_scrape', entityType: 'furniture_product', metadata: { url, category, found: result.found, imported: result.imported.length } }); ApiResponse.created(res, result); } catch (err) { next(err); } }
  async importCsv(req, res, next) {
    try {
      const lines = String(req.body?.csv || '').split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) return ApiResponse.validationError(res, 'CSV must include a header and at least one product row');
      const headers = lines.shift().split(',').map((x) => x.trim());
      const rows = lines.map((line) => { const values = line.split(',').map((x) => x.trim().replace(/^"|"$/g, '')); return Object.fromEntries(headers.map((header, i) => [header, values[i] || null])); });
      const { FurnitureProduct } = await import('../../models/index.js');
      const products = await FurnitureProduct.bulkCreate(rows.map((row) => ({ name: row.name, category: row.category, description: row.description, color: row.color, material: row.material, style: row.style, price: row.price ? Number(row.price) : null, imageUrl: row.image_url || row.imageUrl, productUrl: row.product_url || row.productUrl, affiliateUrl: row.affiliate_url || row.affiliateUrl || null, merchant: row.merchant || 'Pepperfry', source: row.source || 'manual', isActive: row.is_active !== 'false' })));
      await auditLogService.record(req, { action: 'furniture_product.csv_import', entityType: 'furniture_product', metadata: { count: products.length } }); ApiResponse.created(res, { imported: products.length });
    } catch (err) { next(err); }
  }
  async scrape(req, res, next) {
    try {
      const { url, save = true, affiliateUrl } = req.body || {};
      if (!url) return ApiResponse.validationError(res, 'url is required');
      const product = await scraper.scrape(url, { save: save !== false, affiliateUrl });
      if (save !== false) await auditLogService.record(req, { action: 'furniture_product.scrape', entityType: 'furniture_product', entityId: product.id, metadata: { url } });
      ApiResponse.created(res, product);
    } catch (err) { next(err); }
  }
}
export default new FurnitureProductController();
