import { CreditLedger } from '../models/index.js';

export class CreditLedgerRepository {
  async create(data, { transaction } = {}) {
    return CreditLedger.create(data, { transaction });
  }

  async findForUser(userId, { limit = 100 } = {}) {
    return CreditLedger.findAll({ where: { user_id: userId }, order: [['created_at', 'DESC']], limit });
  }
}

export default new CreditLedgerRepository();
