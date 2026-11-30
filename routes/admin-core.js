/**
 * Admin API Routes — everything under /api/admin/* except the Smart Calculator's
 * rate-card routes (routes/admin-calc.js, mounted separately by routes/admin.js).
 *
 * This supersedes the earlier narrow admin backend (built against the old
 * Expo-based admin screens). It now backs the ported Vite Super Admin SPA at
 * admin/ — see admin/src/config/modules.tsx and admin/src/App.tsx for the exact
 * contract this must satisfy.
 *
 * Role gating:
 *   super_admin — everything, incl. deletes, settings, audit log
 *   moderator   — approve/reject/moderate (retry jobs, bulk-approve professionals), no deletes/settings
 *   support     — read-only
 */

import { Router } from 'express';
import { requireAdminAuth, requireAdminRole } from '../app/middlewares/requireAdminAuth.js';

import adminAuthController from '../app/controllers/admin/AdminAuthController.js';
import adminDashboardController from '../app/controllers/admin/AdminDashboardController.js';
import adminDesignJobController from '../app/controllers/admin/AdminDesignJobController.js';
import adminDesignController from '../app/controllers/admin/AdminDesignController.js';
import adminAssetController from '../app/controllers/admin/AdminAssetController.js';
import adminUserController from '../app/controllers/admin/AdminUserController.js';
import adminGeminiUsageController from '../app/controllers/admin/AdminGeminiUsageController.js';
import adminSettingController from '../app/controllers/admin/AdminSettingController.js';
import adminAuditLogController from '../app/controllers/admin/AdminAuditLogController.js';
import adminProfessionalController from '../app/controllers/admin/AdminProfessionalController.js';
import adminLeadController from '../app/controllers/admin/AdminLeadController.js';
import adminRankingConfigController from '../app/controllers/admin/AdminRankingConfigController.js';
import adminListingPlanController from '../app/controllers/admin/AdminListingPlanController.js';
import adminProductController from '../app/controllers/admin/AdminProductController.js';
import adminFurnitureProductController from '../app/controllers/admin/AdminFurnitureProductController.js';
import adminAffiliateClickController from '../app/controllers/admin/AdminAffiliateClickController.js';
import adminCreditPackageController from '../app/controllers/admin/AdminCreditPackageController.js';
import adminStubController from '../app/controllers/admin/AdminStubController.js';

const router = Router();
const canModerate = requireAdminRole('super_admin', 'moderator');
const superOnly = requireAdminRole('super_admin');

// Auth
router.post('/login', adminAuthController.login.bind(adminAuthController));
router.get('/me', requireAdminAuth, adminAuthController.me.bind(adminAuthController));

router.use(requireAdminAuth);

// Dashboard
router.get('/dashboard/summary', adminDashboardController.summary.bind(adminDashboardController));

// Design Jobs
router.get('/design-jobs', adminDesignJobController.index.bind(adminDesignJobController));
router.get('/design-jobs/:id', adminDesignJobController.show.bind(adminDesignJobController));
router.post('/design-jobs/:id/retry', canModerate, adminDesignJobController.retry.bind(adminDesignJobController));
router.delete('/design-jobs/:id', superOnly, adminDesignJobController.destroy.bind(adminDesignJobController));

// Designs
router.get('/designs', adminDesignController.index.bind(adminDesignController));
router.get('/designs/:id', adminDesignController.show.bind(adminDesignController));
router.delete('/designs/:id', superOnly, adminDesignController.destroy.bind(adminDesignController));

// Assets
router.get('/assets', adminAssetController.index.bind(adminAssetController));
router.delete('/assets/:id', superOnly, adminAssetController.destroy.bind(adminAssetController));
router.post('/assets/cleanup-orphaned', superOnly, adminAssetController.cleanupOrphaned.bind(adminAssetController));

// Users
router.get('/users', adminUserController.index.bind(adminUserController));
router.get('/users/:id', adminUserController.show.bind(adminUserController));
router.delete('/users/:id', superOnly, adminUserController.destroy.bind(adminUserController));

// Gemini usage
router.get('/gemini-usage', adminGeminiUsageController.show.bind(adminGeminiUsageController));

// Settings
router.get('/settings', adminSettingController.show.bind(adminSettingController));
router.put('/settings', superOnly, adminSettingController.update.bind(adminSettingController));

// Audit log
router.get('/audit-log', superOnly, adminAuditLogController.index.bind(adminAuditLogController));

// Professionals — real directory/leads/verification backend (ported from the
// previously-built "Partner Segment" module; see routes/api.js for the public side).
router.get('/professionals', adminProfessionalController.index.bind(adminProfessionalController));
router.get('/professionals/:id', adminProfessionalController.show.bind(adminProfessionalController));
router.patch('/professionals/:id/status', canModerate, adminProfessionalController.updateStatus.bind(adminProfessionalController));
router.patch('/professionals/:id/plan', canModerate, adminProfessionalController.updatePlan.bind(adminProfessionalController));
router.patch('/professionals/:id/verification', canModerate, adminProfessionalController.reviewVerification.bind(adminProfessionalController));
router.delete('/professionals/:id', superOnly, adminProfessionalController.destroy.bind(adminProfessionalController));

router.get('/leads', adminLeadController.index.bind(adminLeadController));
router.get('/leads/:id', adminLeadController.show.bind(adminLeadController));
router.patch('/leads/:id', canModerate, adminLeadController.update.bind(adminLeadController));

router.get('/ranking-config', adminRankingConfigController.show.bind(adminRankingConfigController));
router.put('/ranking-config', superOnly, adminRankingConfigController.update.bind(adminRankingConfigController));

router.get('/listing-plans', adminListingPlanController.index.bind(adminListingPlanController));
router.post('/listing-plans', superOnly, adminListingPlanController.store.bind(adminListingPlanController));
router.put('/listing-plans/:id', superOnly, adminListingPlanController.update.bind(adminListingPlanController));
router.get('/listing-plan-purchases', adminListingPlanController.purchases.bind(adminListingPlanController));

// Credit packages — catalogue behind the homeowner credits paywall (user.md §8).
router.get('/credit-packages', adminCreditPackageController.index.bind(adminCreditPackageController));
router.post('/credit-packages', superOnly, adminCreditPackageController.store.bind(adminCreditPackageController));
router.put('/credit-packages/:id', superOnly, adminCreditPackageController.update.bind(adminCreditPackageController));
router.get('/credit-package-purchases', adminCreditPackageController.purchases.bind(adminCreditPackageController));

// Simple admin-managed catalogue (products table — "Shop the Look" seed data).
router.get('/products', adminProductController.index.bind(adminProductController));
router.get('/products/:id', adminProductController.show.bind(adminProductController));
router.post('/products', canModerate, adminProductController.store.bind(adminProductController));
router.put('/products/:id', canModerate, adminProductController.update.bind(adminProductController));
router.delete('/products/:id', superOnly, adminProductController.destroy.bind(adminProductController));

// Affiliate furniture catalogue — scrape/import controls (Image Engine §5/§11).
router.get('/furniture-products', adminFurnitureProductController.index.bind(adminFurnitureProductController));
router.get('/furniture-products/:id', adminFurnitureProductController.show.bind(adminFurnitureProductController));
router.post('/furniture-products/scrape', canModerate, adminFurnitureProductController.scrape.bind(adminFurnitureProductController));
router.post('/furniture-products/scrape-category', canModerate, adminFurnitureProductController.scrapeCategory.bind(adminFurnitureProductController));
router.post('/furniture-products/import', canModerate, adminFurnitureProductController.importCsv.bind(adminFurnitureProductController));

// --- Stubs below: Content/Market Intelligence (Insights) is not built this phase ---
// See app/controllers/admin/AdminStubController.js for why these return empty
// well-shaped responses instead of real data.

router.get('/insight-sources', adminStubController.list.bind(adminStubController));
router.post('/insight-sources', canModerate, adminStubController.mutate.bind(adminStubController));
router.put('/insight-sources/:id', canModerate, adminStubController.mutate.bind(adminStubController));
router.delete('/insight-sources/:id', superOnly, adminStubController.mutate.bind(adminStubController));

router.post('/insights/run', canModerate, adminStubController.mutate.bind(adminStubController));
router.get('/insights/trends', adminStubController.list.bind(adminStubController));
router.post('/insights/trends/:trendId/generate', canModerate, adminStubController.mutate.bind(adminStubController));
router.get('/insights/content', adminStubController.list.bind(adminStubController));
router.patch('/insights/content/:id', canModerate, adminStubController.mutate.bind(adminStubController));

router.get('/affiliate-clicks', adminAffiliateClickController.index.bind(adminAffiliateClickController));
router.patch('/affiliate-clicks/:id', canModerate, adminAffiliateClickController.updateConversion.bind(adminAffiliateClickController));

export default router;
