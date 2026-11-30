/**
 * Mock Razorpay-shaped payment flow (user.md §9). Mirrors
 * ProfessionalPlanService's mockCharge pattern exactly — an order is created
 * pending, then a client-driven outcome (success/failure/cancelled) confirms
 * it. On success, CreditService adds the package's credits exactly once.
 *
 * TODO(payments): swap `confirmOutcome`'s simulated branch for a real
 * Razorpay order + server-side webhook-verified capture when credentials
 * are available (see config/razorpay.js). Until then this never trusts a
 * bare client "success" for anything beyond this demo mock.
 */

import { newId } from '../support/id.js';
import creditPackageRepository from '../repositories/CreditPackageRepository.js';
import creditPaymentRepository from '../repositories/CreditPaymentRepository.js';
import creditService from './CreditService.js';
import { isRazorpayConfigured } from '../../config/razorpay.js';

class PackageNotFoundError extends Error {
  constructor(message) { super(message); this.code = 'PACKAGE_NOT_FOUND'; }
}
class PaymentNotFoundError extends Error {
  constructor(message) { super(message); this.code = 'PAYMENT_NOT_FOUND'; }
}
class PaymentAlreadyFinalizedError extends Error {
  constructor(message) { super(message); this.code = 'PAYMENT_ALREADY_FINALIZED'; }
}

export class MockPaymentService {
  async createOrder(userId, packageId) {
    const pkg = await creditPackageRepository.findById(packageId);
    if (!pkg || !pkg.is_active) throw new PackageNotFoundError(`Unknown or inactive package: ${packageId}`);

    const orderId = newId('order').replace('order_', 'mock_order_');
    const payment = await creditPaymentRepository.create({
      order_id: orderId,
      user_id: userId,
      package_id: pkg.id,
      amount: pkg.price_inr,
      currency: 'INR',
      status: 'pending',
    });

    return {
      orderId: payment.order_id,
      amount: payment.amount,
      currency: payment.currency,
      packageName: pkg.name,
      testMode: !isRazorpayConfigured(),
    };
  }

  /** outcome: 'success' | 'failure' | 'cancelled' — dev-only simulated gateway response. */
  async confirmOutcome(userId, orderId, outcome) {
    const payment = await creditPaymentRepository.findByOrderId(orderId);
    if (!payment || payment.user_id !== userId) throw new PaymentNotFoundError('Payment order not found');
    if (payment.status !== 'pending') throw new PaymentAlreadyFinalizedError('This payment has already been finalized');

    if (outcome === 'success') {
      const pkg = await creditPackageRepository.findById(payment.package_id);
      const mockPaymentId = `MOCK-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      await payment.update({ status: 'success', mock_payment_id: mockPaymentId, completed_at: new Date() });
      const balanceAfter = await creditService.recordPurchase(userId, pkg, payment);
      return {
        status: 'success',
        receipt: { orderId: payment.order_id, mockPaymentId, amount: payment.amount, creditsAdded: pkg.credits + pkg.bonus_credits },
        balance: balanceAfter,
      };
    }

    const status = outcome === 'cancelled' ? 'cancelled' : 'failed';
    await payment.update({
      status,
      completed_at: new Date(),
      failure_reason: status === 'failed' ? 'Simulated payment failure (dev mock)' : 'Cancelled by user',
    });
    return { status, receipt: null, balance: null };
  }

  async paymentHistory(userId) {
    const payments = await creditPaymentRepository.findForUser(userId);
    return payments.map((p) => ({
      orderId: p.order_id,
      packageName: p.package?.name,
      amount: p.amount,
      currency: p.currency,
      status: p.status,
      mockPaymentId: p.mock_payment_id,
      failureReason: p.failure_reason,
      createdAt: p.created_at,
      completedAt: p.completed_at,
    }));
  }
}

export { PackageNotFoundError, PaymentNotFoundError, PaymentAlreadyFinalizedError };
export default new MockPaymentService();
