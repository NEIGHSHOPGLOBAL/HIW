/**
 * Mock paywall (partner.md §10). `checkout()` simulates a successful charge —
 * no real gateway call. The shape (amount -> gateway charge -> purchase record
 * -> planTier update) mirrors what a real Razorpay order/capture flow would
 * do, so swapping the `mockCharge()` step for `razorpayService.createOrder()`
 * + webhook confirmation later is a contained change, not a redesign.
 */

import planRepository from '../repositories/ProfessionalListingPlanRepository.js';
import purchaseRepository from '../repositories/ProfessionalPlanPurchaseRepository.js';
import professionalRepository from '../repositories/ProfessionalRepository.js';
import { isRazorpayConfigured } from '../../config/razorpay.js';

class PlanNotFoundError extends Error {
  constructor(message) { super(message); this.code = 'PLAN_NOT_FOUND'; }
}

function mockCharge({ amountInr }) {
  // TODO(payments): replace with a real gateway call (Razorpay order create +
  // webhook-confirmed capture) when `isRazorpayConfigured()` is true. Until
  // then this always "succeeds" — it exists to let the rest of the product
  // (admin oversight, dashboard, plan gating) be built and tested now.
  return { status: 'mock_paid', gatewayRef: `MOCK-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, amountInr };
}

export class ProfessionalPlanService {
  async listPlans() {
    const plans = await planRepository.findActive();
    return plans.map((p) => this.toDto(p));
  }

  async checkout(professionalId, planKey) {
    const plan = await planRepository.findByKey(planKey);
    if (!plan) throw new PlanNotFoundError(`Unknown plan: ${planKey}`);

    const charge = mockCharge({ amountInr: plan.priceInr });
    const purchase = await purchaseRepository.create({
      professionalId,
      planId: plan.id,
      amountInr: plan.priceInr,
      gateway: 'mock',
      gatewayRef: charge.gatewayRef,
      status: charge.status,
    });
    await professionalRepository.update(professionalId, { planTier: plan.key });

    return {
      receipt: { id: purchase.id, gatewayRef: purchase.gatewayRef, amountInr: purchase.amountInr, status: purchase.status, createdAt: purchase.created_at },
      plan: this.toDto(plan),
      testMode: !isRazorpayConfigured(),
    };
  }

  async purchaseHistory(professionalId) {
    const purchases = await purchaseRepository.findForProfessional(professionalId);
    return purchases.map((p) => ({
      id: p.id,
      planName: p.plan?.name,
      amountInr: p.amountInr,
      gateway: p.gateway,
      gatewayRef: p.gatewayRef,
      status: p.status,
      createdAt: p.created_at,
    }));
  }

  toDto(plan) {
    return { id: plan.id, key: plan.key, name: plan.name, priceInr: plan.priceInr, billingPeriod: plan.billingPeriod, features: plan.features || [] };
  }
}

export { PlanNotFoundError };
export default new ProfessionalPlanService();
