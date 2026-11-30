/**
 * Credit Controller — balance, ledger, packages, mock checkout (user.md §6-9).
 */

import creditService, { InsufficientCreditsError } from '../services/CreditService.js';
import creditLedgerRepository from '../repositories/CreditLedgerRepository.js';
import creditPackageService from '../services/CreditPackageService.js';
import mockPaymentService, { PackageNotFoundError, PaymentNotFoundError, PaymentAlreadyFinalizedError } from '../services/MockPaymentService.js';
import ApiResponse from '../http/responses/ApiResponse.js';

function ledgerDto(row) {
  return {
    id: row.id,
    type: row.type,
    creditsAdded: row.credits_added,
    creditsConsumed: row.credits_consumed,
    balanceAfter: row.balance_after,
    designJobId: row.design_job_id,
    paymentId: row.payment_id,
    description: row.description,
    createdAt: row.created_at,
  };
}

export class CreditController {
  async balance(req, res, next) {
    try {
      const balance = await creditService.getBalance(req.userId);
      ApiResponse.ok(res, { balance });
    } catch (err) {
      next(err);
    }
  }

  async transactions(req, res, next) {
    try {
      const rows = await creditLedgerRepository.findForUser(req.userId);
      ApiResponse.ok(res, rows.map(ledgerDto));
    } catch (err) {
      next(err);
    }
  }

  async packages(req, res, next) {
    try {
      ApiResponse.ok(res, await creditPackageService.listActive());
    } catch (err) {
      next(err);
    }
  }

  async checkout(req, res, next) {
    try {
      if (!req.body?.packageId) {
        return ApiResponse.validationError(res, 'Validation failed', [{ field: 'packageId', message: 'packageId is required' }]);
      }
      const order = await mockPaymentService.createOrder(req.userId, req.body.packageId);
      ApiResponse.ok(res, order);
    } catch (err) {
      if (err instanceof PackageNotFoundError) return ApiResponse.fail(res, err.message, 404);
      next(err);
    }
  }

  async confirmCheckout(req, res, next) {
    try {
      const outcome = req.body?.outcome;
      if (!['success', 'failure', 'cancelled'].includes(outcome)) {
        return ApiResponse.validationError(res, 'Validation failed', [{ field: 'outcome', message: 'outcome must be success, failure or cancelled' }]);
      }
      const result = await mockPaymentService.confirmOutcome(req.userId, req.params.orderId, outcome);
      ApiResponse.ok(res, result);
    } catch (err) {
      if (err instanceof PaymentNotFoundError) return ApiResponse.fail(res, err.message, 404);
      if (err instanceof PaymentAlreadyFinalizedError) return ApiResponse.fail(res, err.message, 409);
      next(err);
    }
  }

  async payments(req, res, next) {
    try {
      ApiResponse.ok(res, await mockPaymentService.paymentHistory(req.userId));
    } catch (err) {
      next(err);
    }
  }
}

export default new CreditController();
