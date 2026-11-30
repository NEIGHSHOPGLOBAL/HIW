import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/Toast';

export default function GeminiUsagePage() {
  const toast = useToast();
  const [usage, setUsage] = useState<any>(null);

  useEffect(() => { api.get('/gemini-usage').then((res) => setUsage(res.data)).catch((err) => toast.show(err.message, 'error')); }, []);

  if (!usage) return <div className="loading-row" style={{ padding: 100 }}><Loader2 size={18} className="spin" /> Loading…</div>;

  const maxCalls = Math.max(1, ...usage.byDay.map((d: any) => d.estimatedCalls));

  return (
    <>
      <div className="pagehead">
        <div>
          <p className="eyebrow">System</p>
          <h1>Gemini Usage</h1>
          <p className="subtitle">{usage.note}</p>
        </div>
      </div>

      <div className="kpis" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="kpi"><span>Jobs · 30 days</span><strong>{usage.last30Days.jobs}</strong></div>
        <div className="kpi"><span>Success rate</span><strong>{usage.last30Days.successRate !== null ? `${usage.last30Days.successRate}%` : '—'}</strong></div>
        <div className="kpi"><span>Estimated calls</span><strong>{usage.last30Days.estimatedCalls}</strong></div>
        <div className="kpi"><span>Estimated cost</span><strong>₹{usage.last30Days.estimatedCostINR.toLocaleString('en-IN')}</strong></div>
      </div>

      <div className="panel" style={{ padding: 20 }}>
        <div className="panel-title"><div><h2>Calls per day</h2><span>Last 30 days, estimated</span></div></div>
        {usage.byDay.length === 0 && <div className="empty-chart">No activity yet.</div>}
        <div className="bars">
          {usage.byDay.map((d: any) => (
            <div className="barrow" key={d.day}>
              <div><span>{new Date(d.day).toLocaleDateString()}</span><b>{d.estimatedCalls} calls · {d.jobs} jobs</b></div>
              <div className="bar"><i style={{ width: `${(d.estimatedCalls / maxCalls) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
