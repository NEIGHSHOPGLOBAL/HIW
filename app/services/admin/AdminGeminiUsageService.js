/**
 * Admin Gemini Usage Service — cost/quota visibility.
 * Unlike the old project (which only estimated cost from design_jobs.concept_count,
 * no call-level instrumentation), the new project has a real gemini_usage table
 * with one row per actual Gemini call (cost_inr, tokens, latency, ok). This uses
 * that real data directly. Field names are kept as "estimated*"/"estimate" to match
 * the ported frontend's existing contract — they are real sums now, not estimates.
 */

import { Op } from 'sequelize';
import { sequelize } from '../../../config/db.js';
import { DesignJob, GeminiUsage } from '../../models/index.js';

export class AdminGeminiUsageService {
  async summary() {
    const d30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [byDayRows, jobsPerDayRows, usageTotals, jobTotals] = await Promise.all([
      sequelize.query(
        `SELECT DATE(created_at) AS day, COUNT(*) AS calls, SUM(cost_inr) AS cost
         FROM gemini_usage
         WHERE created_at >= :since
         GROUP BY DATE(created_at)
         ORDER BY day ASC`,
        { replacements: { since: d30 }, type: sequelize.QueryTypes.SELECT }
      ),
      sequelize.query(
        `SELECT DATE(created_at) AS day, COUNT(*) AS jobs
         FROM design_jobs
         WHERE created_at >= :since
         GROUP BY DATE(created_at)`,
        { replacements: { since: d30 }, type: sequelize.QueryTypes.SELECT }
      ),
      GeminiUsage.findOne({
        attributes: [
          [sequelize.fn('COUNT', sequelize.col('id')), 'calls'],
          [sequelize.fn('SUM', sequelize.col('cost_inr')), 'cost'],
        ],
        where: { created_at: { [Op.gte]: d30 } },
        raw: true,
      }),
      DesignJob.findOne({
        attributes: [
          [sequelize.fn('COUNT', sequelize.col('id')), 'total'],
          [sequelize.fn('SUM', sequelize.literal(`CASE WHEN status = 'completed' THEN 1 ELSE 0 END`)), 'completed'],
          [sequelize.fn('SUM', sequelize.literal(`CASE WHEN status = 'failed' THEN 1 ELSE 0 END`)), 'failed'],
        ],
        where: { created_at: { [Op.gte]: d30 } },
        raw: true,
      }),
    ]);

    const jobsByDay = new Map(jobsPerDayRows.map((r) => [String(r.day), Number(r.jobs)]));

    const total = Number(jobTotals?.total) || 0;
    const completed = Number(jobTotals?.completed) || 0;
    const failed = Number(jobTotals?.failed) || 0;
    const totalCalls = Number(usageTotals?.calls) || 0;
    const totalCost = Number(usageTotals?.cost) || 0;
    const costPerCallINR = totalCalls > 0 ? Math.round((totalCost / totalCalls) * 100) / 100 : 0;

    return {
      last30Days: {
        jobs: total,
        completed,
        failed,
        successRate: total > 0 ? Math.round((completed / total) * 1000) / 10 : null,
        estimatedCalls: totalCalls,
        estimatedCostINR: Math.round(totalCost),
      },
      byDay: byDayRows.map((r) => ({
        day: r.day,
        jobs: jobsByDay.get(String(r.day)) || 0,
        estimatedCalls: Number(r.calls),
      })),
      note: 'Real per-call usage from gemini_usage — field names kept as "estimated*" for frontend compatibility, but these are actual sums, not estimates.',
      costPerCallINR,
    };
  }
}

export default new AdminGeminiUsageService();
