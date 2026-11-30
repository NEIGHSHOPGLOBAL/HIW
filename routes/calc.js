/**
 * Smart Calculator routes — mounted at /api/calc (see routes/api.js).
 * Every route uses identifyRequester so controllers can do ownership checks
 * (resource.owner_user_id === req.userId || resource.session_id === req.sessionId).
 */

import { Router } from 'express';
import calcProjectController from '../app/controllers/CalcProjectController.js';
import calcToolController from '../app/controllers/CalcToolController.js';
import rateCardController from '../app/controllers/RateCardController.js';
import quickEstimateController from '../app/controllers/QuickEstimateController.js';
import { identifyRequester } from '../app/middlewares/identifyRequester.js';

const router = Router();

router.use(identifyRequester);

// Public, stateless helpers (no project/ownership involved).
router.post('/quick-estimate', quickEstimateController.estimate.bind(quickEstimateController));
router.get('/rate-cards/default', rateCardController.getDefault.bind(rateCardController));

// Calc projects.
router.get('/projects', calcProjectController.index.bind(calcProjectController));
router.post('/projects', calcProjectController.store.bind(calcProjectController));
router.get('/projects/:id', calcProjectController.show.bind(calcProjectController));
router.put('/projects/:id', calcProjectController.update.bind(calcProjectController));
router.delete('/projects/:id', calcProjectController.destroy.bind(calcProjectController));

router.put('/projects/:id/rooms', calcProjectController.setRooms.bind(calcProjectController));
router.put('/projects/:id/tools/:tool', calcToolController.setToolInputs.bind(calcToolController));
router.get('/projects/:id/boq', calcProjectController.getBoq.bind(calcProjectController));
router.post('/projects/:id/quotation', calcProjectController.generateQuotation.bind(calcProjectController));
router.get('/projects/:id/dashboard', calcProjectController.getDashboard.bind(calcProjectController));

export default router;
