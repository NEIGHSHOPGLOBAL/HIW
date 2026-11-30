import designRepository from '../repositories/DesignRepository.js';
import { DesignJob } from '../models/index.js';
import productMatchService from '../services/ProductMatchService.js';
import ApiResponse from '../http/responses/ApiResponse.js';

class DesignProductController {
  async products(req, res, next) { try { const design = await designRepository.findById(req.params.id); if (!design) return ApiResponse.notFound(res, 'Design not found'); const job = await DesignJob.findByPk(design.job_id); if (!job || (job.user_id && job.user_id !== req.userId) || (!job.user_id && job.session_id && job.session_id !== req.sessionId)) return ApiResponse.forbidden(res, 'You do not have access to this design'); ApiResponse.ok(res, design.shopping_list || []); } catch (err) { next(err); } }
  async match(req, res, next) { try { const design = await designRepository.findById(req.params.id); if (!design) return ApiResponse.notFound(res, 'Design not found'); const matches = await productMatchService.buildShoppingList(design.shopping_list || []); await design.update({ shopping_list: matches }); ApiResponse.ok(res, matches); } catch (err) { next(err); } }
}
export default new DesignProductController();
