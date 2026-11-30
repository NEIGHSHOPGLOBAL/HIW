/**
 * Admin Rate Card routes — NOT mounted by this agent. Conceptually mounted at
 * /api/admin by the admin-panel owner (e.g. `router.use('/rate-cards', adminCalcRoutes)`
 * or similar inside routes/admin.js) once that work lands. Exported standalone
 * here so it can be wired in without this agent touching routes/admin.js.
 *
 * All routes require a valid admin session (requireAdminAuth).
 */

import { Router } from 'express';
import rateCardController from '../app/controllers/RateCardController.js';
import { requireAdminAuth } from '../app/middlewares/requireAdminAuth.js';

const router = Router();

router.use(requireAdminAuth);

router.get('/rate-cards', rateCardController.index.bind(rateCardController));
router.post('/rate-cards', rateCardController.store.bind(rateCardController));
router.get('/rate-cards/:id', rateCardController.show.bind(rateCardController));
router.put('/rate-cards/:id', rateCardController.update.bind(rateCardController));
router.post('/rate-cards/:id/publish', rateCardController.publish.bind(rateCardController));
router.get('/rate-cards/:id/diff', rateCardController.diff.bind(rateCardController));

export default router;
