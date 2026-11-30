/**
 * API Routes — wires HTTP verbs to Controllers.
 */

import { Router } from 'express';
import uploadController from '../app/controllers/UploadController.js';
import designJobController from '../app/controllers/DesignJobController.js';
import professionalController from '../app/controllers/ProfessionalController.js';
import leadController from '../app/controllers/LeadController.js';
import furnitureProductController from '../app/controllers/FurnitureProductController.js';
import designProductController from '../app/controllers/DesignProductController.js';
import authController from '../app/controllers/AuthController.js';
import creditController from '../app/controllers/CreditController.js';
import connectionController from '../app/controllers/ConnectionController.js';
import { uploadSingleFile } from '../app/middlewares/uploadMiddleware.js';
import { identifyRequester } from '../app/middlewares/identifyRequester.js';
import { requireProfessionalAuth } from '../app/middlewares/requireProfessionalAuth.js';
import { requireUserAuth } from '../app/middlewares/requireUserAuth.js';
import calcRoutes from './calc.js';
import adminRoutes from './admin.js';

const router = Router();

router.get('/health', (req, res) => res.json({ success: true, data: { ok: true } }));

// Admin panel
router.use('/admin', adminRoutes);

// Professional discovery directory (public)
router.get('/professionals', professionalController.directory.bind(professionalController));
router.get('/professionals/plans', professionalController.plans.bind(professionalController));
router.post('/professionals/apply', professionalController.apply.bind(professionalController));
router.post('/professionals/login', professionalController.login.bind(professionalController));

// -- authenticated "me" routes: MUST stay registered before /professionals/:id,
//    otherwise the :id catch-all swallows them --
router.get('/professionals/me', requireProfessionalAuth, professionalController.me.bind(professionalController));
router.put('/professionals/me', requireProfessionalAuth, professionalController.updateMe.bind(professionalController));
router.get('/professionals/me/leads', requireProfessionalAuth, professionalController.myLeads.bind(professionalController));
router.get('/professionals/me/leads/:leadId/notes', requireProfessionalAuth, professionalController.myLeadNotes.bind(professionalController));
router.post('/professionals/me/leads/:leadId/notes', requireProfessionalAuth, professionalController.addMyLeadNote.bind(professionalController));
router.delete('/professionals/me/leads/:leadId/notes/:noteId', requireProfessionalAuth, professionalController.deleteMyLeadNote.bind(professionalController));
router.patch('/professionals/me/leads/:leadId', requireProfessionalAuth, professionalController.updateMyLeadStatus.bind(professionalController));
router.get('/professionals/me/portfolio', requireProfessionalAuth, professionalController.portfolioIndex.bind(professionalController));
router.post('/professionals/me/portfolio', requireProfessionalAuth, professionalController.portfolioStore.bind(professionalController));
router.put('/professionals/me/portfolio/:itemId', requireProfessionalAuth, professionalController.portfolioUpdate.bind(professionalController));
router.delete('/professionals/me/portfolio/:itemId', requireProfessionalAuth, professionalController.portfolioDestroy.bind(professionalController));
router.get('/professionals/me/credentials', requireProfessionalAuth, professionalController.credentialsIndex.bind(professionalController));
router.post('/professionals/me/credentials', requireProfessionalAuth, professionalController.credentialsStore.bind(professionalController));
router.put('/professionals/me/credentials/:credentialId', requireProfessionalAuth, professionalController.credentialsUpdate.bind(professionalController));
router.delete('/professionals/me/credentials/:credentialId', requireProfessionalAuth, professionalController.credentialsDestroy.bind(professionalController));
router.get('/professionals/me/verification', requireProfessionalAuth, professionalController.verificationStatus.bind(professionalController));
router.post('/professionals/me/verification/submit', requireProfessionalAuth, professionalController.verificationSubmit.bind(professionalController));
router.post('/professionals/me/checkout', requireProfessionalAuth, professionalController.checkout.bind(professionalController));
router.get('/professionals/me/purchases', requireProfessionalAuth, professionalController.purchaseHistory.bind(professionalController));

router.get('/professionals/:id', professionalController.show.bind(professionalController));

// Leads (public enquiry entry points) — identifyRequester so an authenticated
// homeowner's enquiry is attributable to them (user.md §11), without requiring
// auth to send one.
router.post('/leads/connect', identifyRequester, leadController.connect.bind(leadController));
router.post('/leads/profile-inquiry', identifyRequester, leadController.profileInquiry.bind(leadController));

// Auth — mobile OTP login/registration (user.md §4)
router.post('/auth/otp/request', authController.requestOtp.bind(authController));
router.post('/auth/otp/verify', authController.verifyOtp.bind(authController));
router.get('/auth/me', requireUserAuth, authController.me.bind(authController));
router.put('/auth/profile', requireUserAuth, authController.updateProfile.bind(authController));

// Credits — balance, ledger, packages, mock Razorpay-shaped checkout (user.md §6-9)
router.get('/credits/balance', requireUserAuth, creditController.balance.bind(creditController));
router.get('/credits/transactions', requireUserAuth, creditController.transactions.bind(creditController));
router.get('/credits/packages', creditController.packages.bind(creditController));
router.post('/credits/checkout', requireUserAuth, creditController.checkout.bind(creditController));
router.post('/credits/checkout/:orderId/confirm', requireUserAuth, creditController.confirmCheckout.bind(creditController));
router.get('/credits/payments', requireUserAuth, creditController.payments.bind(creditController));

// My account — design history + professional connection history (user.md §10-11)
router.get('/me/designs', requireUserAuth, designJobController.listMine.bind(designJobController));
router.get('/me/enquiries', requireUserAuth, connectionController.myEnquiries.bind(connectionController));
router.get('/me/saved-professionals', requireUserAuth, connectionController.savedProfessionals.bind(connectionController));
router.post('/professionals/:id/save', requireUserAuth, connectionController.save.bind(connectionController));
router.delete('/professionals/:id/save', requireUserAuth, connectionController.unsave.bind(connectionController));

// AI Design Studio — generation requires auth (user.md §3.3); uploads stay guest-accessible.
router.post('/uploads', identifyRequester, uploadSingleFile, uploadController.store.bind(uploadController));
router.post('/design-jobs', requireUserAuth, designJobController.store.bind(designJobController));
router.get('/design-jobs/:jobId', requireUserAuth, designJobController.show.bind(designJobController));
router.post(
  '/design-jobs/:jobId/designs/:designId/regenerate',
  requireUserAuth,
  designJobController.regenerateDesign.bind(designJobController)
);
router.get('/designs/:designId', identifyRequester, designJobController.showDesign.bind(designJobController));
router.patch('/designs/:designId', requireUserAuth, designJobController.renameDesign.bind(designJobController));
router.patch('/designs/:designId/favourite', requireUserAuth, designJobController.favouriteDesign.bind(designJobController));
router.delete('/designs/:designId', requireUserAuth, designJobController.deleteDesign.bind(designJobController));

// Image Engine — affiliate product catalogue (IMAGE_ENGINE.md §4 Step 9, §9)
router.get('/products', furnitureProductController.index.bind(furnitureProductController));
router.get('/products/:id', furnitureProductController.show.bind(furnitureProductController));
router.get('/products/:id/visit', identifyRequester, furnitureProductController.visit.bind(furnitureProductController));
router.get('/designs/:id/products', identifyRequester, designProductController.products.bind(designProductController));
router.post('/designs/:id/match-products', identifyRequester, designProductController.match.bind(designProductController));

// Smart Calculator
router.use('/calc', calcRoutes);

export default router;
