/**
 * Credit Service — single writer for `users.credit_balance` + `credit_ledger`
 * (user.md §6/§7). Every balance change happens inside a DB transaction that
 * also inserts the matching ledger row, so the cached balance column never
 * drifts from the auditable ledger.
 */

import { sequelize } from '../../config/db.js';
import { User, CreditLedger } from '../models/index.js';

const FREE_CREDITS = 8;

class InsufficientCreditsError extends Error {
  constructor(required, available) {
    super(`You need ${required} credits for this generation and currently have ${available}.`);
    this.code = 'INSUFFICIENT_CREDITS';
    this.required = required;
    this.available = available;
  }
}

export class CreditService {
  async getBalance(userId) {
    const user = await User.findByPk(userId);
    return user ? user.credit_balance : 0;
  }

  /** Grants the one-time free signup credits. No-op if already granted (idempotent). */
  async grantFreeCredits(userId) {
    return sequelize.transaction(async (transaction) => {
      const user = await User.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!user || user.free_credits_granted_at) return user ? user.credit_balance : 0;

      const balanceAfter = user.credit_balance + FREE_CREDITS;
      await user.update({ credit_balance: balanceAfter, free_credits_granted_at: new Date() }, { transaction });
      await CreditLedger.create(
        {
          user_id: userId,
          type: 'free_grant',
          credits_added: FREE_CREDITS,
          balance_after: balanceAfter,
          description: 'Welcome credits — 8 free credits on signup',
        },
        { transaction }
      );
      return balanceAfter;
    });
  }

  /** Reserves/debits credits for a generation. Throws InsufficientCreditsError if short. */
  async reserve(userId, amount, { designJobId = null, description = 'AI design generation' } = {}) {
    return sequelize.transaction(async (transaction) => {
      const user = await User.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!user) throw new Error('User not found');
      if (user.credit_balance < amount) throw new InsufficientCreditsError(amount, user.credit_balance);

      const balanceAfter = user.credit_balance - amount;
      await user.update({ credit_balance: balanceAfter }, { transaction });
      await CreditLedger.create(
        {
          user_id: userId,
          type: 'generation_debit',
          credits_consumed: amount,
          balance_after: balanceAfter,
          design_job_id: designJobId,
          description,
        },
        { transaction }
      );
      return balanceAfter;
    });
  }

  /** Refunds credits for images that were reserved but never delivered (failed/partial jobs). */
  async refund(userId, amount, { designJobId = null, reason = 'Generation refund' } = {}) {
    if (amount <= 0) return this.getBalance(userId);
    return sequelize.transaction(async (transaction) => {
      const user = await User.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!user) throw new Error('User not found');

      const balanceAfter = user.credit_balance + amount;
      await user.update({ credit_balance: balanceAfter }, { transaction });
      await CreditLedger.create(
        {
          user_id: userId,
          type: 'generation_refund',
          credits_added: amount,
          balance_after: balanceAfter,
          design_job_id: designJobId,
          description: reason,
        },
        { transaction }
      );
      return balanceAfter;
    });
  }

  /** Adds a purchased package's credits (incl. bonus) after a successful mock/real payment. */
  async recordPurchase(userId, pkg, payment) {
    const totalCredits = pkg.credits + (pkg.bonus_credits || 0);
    return sequelize.transaction(async (transaction) => {
      const user = await User.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!user) throw new Error('User not found');

      const balanceAfter = user.credit_balance + totalCredits;
      await user.update({ credit_balance: balanceAfter }, { transaction });
      await CreditLedger.create(
        {
          user_id: userId,
          type: 'package_purchase',
          credits_added: totalCredits,
          balance_after: balanceAfter,
          payment_id: payment.id,
          description: `Purchased ${pkg.name} (${totalCredits} credits)`,
        },
        { transaction }
      );
      return balanceAfter;
    });
  }
}

export { InsufficientCreditsError, FREE_CREDITS };
export default new CreditService();
