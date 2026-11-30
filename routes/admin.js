/**
 * Admin routes — placeholder until the admin-panel subagent wires in
 * app/controllers/Admin*Controller.js.
 */

import { Router } from 'express';
import adminCoreRoutes from './admin-core.js';
import adminCalcRoutes from './admin-calc.js';

const router = Router();

router.use('/', adminCoreRoutes);
router.use('/', adminCalcRoutes);

export default router;
