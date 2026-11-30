/**
 * Admin Setting Repository — always row id=1, created on first read if missing.
 */

import { AdminSetting } from '../../models/index.js';

export class AdminSettingRepository {
  async get() {
    let row = await AdminSetting.findByPk(1);
    if (!row) row = await AdminSetting.create({ id: 1 });
    return row;
  }

  async update(data) {
    const row = await this.get();
    await row.update(data);
    return row;
  }
}

export default new AdminSettingRepository();
