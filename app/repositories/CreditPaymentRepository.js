import { CreditPayment, CreditPackage } from '../models/index.js';

export class CreditPaymentRepository {
  async create(data) {
    return CreditPayment.create(data);
  }

  async findByOrderId(orderId) {
    return CreditPayment.findOne({ where: { order_id: orderId } });
  }

  async update(id, data) {
    const payment = await CreditPayment.findByPk(id);
    if (!payment) return null;
    await payment.update(data);
    return payment;
  }

  async findForUser(userId) {
    return CreditPayment.findAll({
      where: { user_id: userId },
      include: [{ model: CreditPackage, as: 'package' }],
      order: [['created_at', 'DESC']],
    });
  }
}

export default new CreditPaymentRepository();
