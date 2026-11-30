import DirectoryRankingConfig from '../models/DirectoryRankingConfig.js';

export class DirectoryRankingConfigRepository {
  async get() {
    let row = await DirectoryRankingConfig.findByPk(1);
    if (!row) row = await DirectoryRankingConfig.create({ id: 1 });
    return row;
  }
  async update(data) {
    const row = await this.get();
    await row.update(data);
    return row;
  }
}

export default new DirectoryRankingConfigRepository();
