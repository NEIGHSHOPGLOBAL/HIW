/**
 * Admin Dashboard Service — one pre-aggregated summary for the landing screen.
 * Every number here is a real DB query. Professional/Lead Marketplace isn't built
 * yet this phase, so totalProfessionals/newLeadsThisWeek/pendingProfessionals/
 * unassignedStaleLeads are hardcoded to 0/[] (the frontend's DashboardPage.tsx
 * handles the empty-array "needs attention" branch fine).
 */

import { Op, fn, col, literal } from 'sequelize';
import { sequelize } from '../../../config/db.js';
import { DesignJob, GeminiUsage } from '../../models/index.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export class AdminDashboardService {
  async summary() {
    const now = new Date();
    const d7 = new Date(now.getTime() - 7 * DAY_MS);
    const d30 = new Date(now.getTime() - 30 * DAY_MS);
    const d60 = new Date(now.getTime() - 60 * DAY_MS);
    const h24 = new Date(now.getTime() - DAY_MS);

    const [
      jobs7d,
      jobs30d,
      jobsPrev30d,
      completed30d,
      failed30d,
      failedRecent,
      jobsPerDay,
      popularCombos,
      geminiSpendMonth,
    ] = await Promise.all([
      DesignJob.count({ where: { created_at: { [Op.gte]: d7 } } }),
      DesignJob.count({ where: { created_at: { [Op.gte]: d30 } } }),
      DesignJob.count({ where: { created_at: { [Op.gte]: d60, [Op.lt]: d30 } } }),
      DesignJob.count({ where: { status: 'completed', created_at: { [Op.gte]: d30 } } }),
      DesignJob.count({ where: { status: 'failed', created_at: { [Op.gte]: d30 } } }),
      DesignJob.findAll({
        where: { status: 'failed', updated_at: { [Op.gte]: h24 } },
        order: [['updated_at', 'DESC']],
        limit: 5,
      }),
      sequelize.query(
        `SELECT DATE(created_at) AS day, COUNT(*) AS created,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
         FROM design_jobs
         WHERE created_at >= :since
         GROUP BY DATE(created_at)
         ORDER BY day ASC`,
        { replacements: { since: d30 }, type: sequelize.QueryTypes.SELECT }
      ),
      DesignJob.findAll({
        attributes: ['room_type', 'style_id', [fn('COUNT', col('id')), 'count']],
        where: { created_at: { [Op.gte]: d30 } },
        group: ['room_type', 'style_id'],
        order: [[literal('count'), 'DESC']],
        limit: 5,
        raw: true,
      }),
      GeminiUsage.sum('cost_inr', { where: { created_at: { [Op.gte]: d30 } } }),
    ]);

    const completionRate = completed30d + failed30d > 0 ? (completed30d / (completed30d + failed30d)) * 100 : null;

    return {
      kpis: {
        designJobs7d: { value: jobs7d, deltaPct: null },
        designJobs30d: { value: jobs30d, deltaPct: pctDelta(jobs30d, jobsPrev30d) },
        completionRate: { value: completionRate, deltaPct: null },
        // Professional Marketplace is not built yet this phase — placeholder only.
        totalProfessionals: { value: 0, deltaPct: null },
        newLeadsThisWeek: { value: 0, deltaPct: null },
        geminiSpendEstimateINR: {
          value: Math.round(Number(geminiSpendMonth) || 0),
          deltaPct: null,
          note: 'Real sum of gemini_usage.cost_inr for the last 30 days — not an estimate (the new project has real per-call instrumentation).',
        },
      },
      needsAttention: {
        failedJobsLast24h: failedRecent.map((j) => ({
          id: j.id,
          roomType: j.room_type,
          styleId: j.style_id,
          errorMessage: j.error_message,
          updatedAt: j.updatedAt,
        })),
        // Professional/Lead Marketplace is not built yet this phase — placeholder only.
        pendingProfessionals: [],
        unassignedStaleLeads: [],
        totalCount: failedRecent.length,
      },
      charts: {
        jobsPerDay: jobsPerDay.map((r) => ({ day: r.day, created: Number(r.created), completed: Number(r.completed) })),
        popularCombinations: popularCombos.map((r) => ({ roomType: r.room_type, styleId: r.style_id, count: Number(r.count) })),
      },
    };
  }
}

function pctDelta(current, previous) {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export default new AdminDashboardService();
