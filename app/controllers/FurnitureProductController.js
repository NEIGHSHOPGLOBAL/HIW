import catalog from '../services/FurnitureCatalogService.js';
import ApiResponse from '../http/responses/ApiResponse.js';

class FurnitureProductController {
  async index(req, res, next) { try { ApiResponse.ok(res, await catalog.list(req.query)); } catch (err) { next(err); } }
  async show(req, res, next) { try { const product = await catalog.find(req.params.id); if (!product) return ApiResponse.notFound(res, 'Product not found'); const data = product.toJSON(); delete data.affiliateUrl; ApiResponse.ok(res, data); } catch (err) { next(err); } }
  async visit(req, res, next) { try { const result = await catalog.visit(req.params.id, req); if (!result) return ApiResponse.notFound(res, 'Product not found'); if (req.query.json === '1') return ApiResponse.ok(res, { url: result.destination, affiliate: result.affiliate }); res.redirect(302, result.destination); } catch (err) { next(err); } }
}
export default new FurnitureProductController();
