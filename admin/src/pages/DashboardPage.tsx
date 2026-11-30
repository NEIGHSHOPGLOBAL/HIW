import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowUpRight, TrendingUp, TrendingDown, Loader2 } from 'lucide-react';
import api from '../api';
import StatusPill from '../components/StatusPill';

function Kpi({ label, value, deltaPct }: { label: string; value: string; deltaPct: number | null }) {
  const up = deltaPct !== null && deltaPct >= 0;
  return (
    <div className="kpi">
      <span>{label}</span>
      <strong>{value}</strong>
      {deltaPct !== null && (
        <small className={up ? 'up' : ''}>
          {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {Math.abs(deltaPct)}% <i>vs previous period</i>
        </small>
      )}
    </div>
  );
}

function PanelTitle({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="panel-title">
      <div><h2>{title}</h2><span>{meta}</span></div>
    </div>
  );
}

function LineChart({ data }: { data: { day: string; created: number; completed: number }[] }) {
  if (!data.length) return <div className="empty-chart">No design jobs in the last 30 days yet.</div>;
  const w = 700, h = 190, pad = 10;
  const max = Math.max(1, ...data.map((d) => d.created));
  const stepX = (w - pad * 2) / Math.max(1, data.length - 1);
  const toY = (v: number) => h - pad - (v / max) * (h - pad * 2 - 20);
  const points = data.map((d, i) => ({ x: pad + i * stepX, y: toY(d.created) }));
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${h} L ${points[0].x} ${h} Z`;
  const yTicks = [0, Math.round(max / 2), max];

  return (
    <div className="linechart">
      <div className="ylabels">{yTicks.slice().reverse().map((t) => <span key={t}>{t}</span>)}</div>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#e8720c" stopOpacity=".22" />
            <stop offset="1" stopColor="#e8720c" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#fill)" />
        <path d={linePath} fill="none" stroke="#e8720c" strokeWidth="2.5" />
      </svg>
      <div className="xlabels">
        {data.filter((_, i) => i % Math.ceil(data.length / 5) === 0).map((d) => (
          <span key={d.day}>{new Date(d.day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
        ))}
      </div>
    </div>
  );
}

const ROOM_LABELS: Record<string, string> = { living: 'Living room', bedroom: 'Bedroom', kitchen: 'Kitchen', office: 'Home office', bathroom: 'Bathroom', dining: 'Dining room', outdoor: 'Outdoor space', other: 'Other' };
const STYLE_LABELS: Record<string, string> = { modern: 'Modern', minimal: 'Minimal', luxury: 'Luxury', industrial: 'Industrial', scandinavian: 'Scandinavian', bohemian: 'Bohemian', traditional: 'Traditional', contemporary: 'Contemporary' };

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [furniture, setFurniture] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard/summary').then((res) => setData(res.data)).catch(() => {});
    api.get('/furniture-products?perPage=5').then((res) => setFurniture(res.data || [])).catch(() => {});
  }, []);

  if (!data) {
    return <div className="loading-row" style={{ padding: 100 }}><Loader2 size={18} className="spin" /> Loading dashboard…</div>;
  }

  const { kpis, needsAttention, charts } = data;
  const attentionParts = [
    needsAttention.failedJobsLast24h.length ? `${needsAttention.failedJobsLast24h.length} design jobs failed in the last 24 hours` : null,
    needsAttention.pendingProfessionals.length ? `${needsAttention.pendingProfessionals.length} professional applications pending` : null,
    needsAttention.unassignedStaleLeads.length ? `${needsAttention.unassignedStaleLeads.length} leads unassigned for 48h+` : null,
  ].filter(Boolean);
  const maxCombo = Math.max(1, ...charts.popularCombinations.map((c: any) => c.count));

  return (
    <>
      {attentionParts.length > 0 && (
        <div className="attention">
          <div className="attention-icon"><AlertTriangle size={19} /></div>
          <div className="attention-body">
            <strong>Needs attention</strong>
            <span>{attentionParts.join(' · ')}</span>
          </div>
          <button onClick={() => navigate('/design-jobs?status=failed')}>Review queue <ArrowUpRight size={16} /></button>
        </div>
      )}

      <div className="kpis">
        <Kpi label="Design jobs · 7 days" value={String(kpis.designJobs7d.value)} deltaPct={kpis.designJobs7d.deltaPct} />
        <Kpi label="Completion rate" value={kpis.completionRate.value !== null ? `${kpis.completionRate.value.toFixed(1)}%` : '—'} deltaPct={kpis.completionRate.deltaPct} />
        <Kpi label="Professionals" value={String(kpis.totalProfessionals.value)} deltaPct={kpis.totalProfessionals.deltaPct} />
        <Kpi label="New leads · this week" value={String(kpis.newLeadsThisWeek.value)} deltaPct={kpis.newLeadsThisWeek.deltaPct} />
        <Kpi label="Gemini spend · month (est.)" value={`₹${kpis.geminiSpendEstimateINR.value.toLocaleString('en-IN')}`} deltaPct={null} />
      </div>

      <div className="panel attention-table" style={{ marginBottom: 18 }}>
        <div className="panel-title" style={{ padding: '19px 20px 0' }}>
          <div><h2>Recently imported furniture</h2><span>Products scraped into furniture_products</span></div>
          <button className="link" onClick={() => navigate('/products')}>Open catalog <ArrowUpRight size={14} /></button>
        </div>
        <table>
          <thead><tr><th>PRODUCT</th><th>MERCHANT</th><th>PRICE</th><th>SOURCE</th><th>SYNCED</th></tr></thead>
          <tbody>
            {furniture.map((product) => (
              <tr key={product.id}>
                <td><div className="rowname">{product.imageUrl && <img className="thumb" src={product.imageUrl} alt="" />}<div><strong>{product.name}</strong><small>{product.productUrl}</small></div></div></td>
                <td>{product.merchant}</td>
                <td>{product.price ? `₹${Number(product.price).toLocaleString('en-IN')}` : '—'}</td>
                <td><StatusPill value={product.source === 'url_scrape' ? 'active' : 'queued'} /></td>
                <td>{product.lastSyncedAt ? timeAgo(product.lastSyncedAt) : '—'}</td>
              </tr>
            ))}
            {!furniture.length && <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)' }}>No furniture products imported yet.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="charts">
        <div className="panel chart-panel">
          <PanelTitle title="Design jobs" meta="Last 30 days" />
          <div className="chart-legend"><span><i className="dot orange" />Jobs created</span></div>
          <LineChart data={charts.jobsPerDay} />
        </div>
        <div className="panel chart-panel popularity">
          <PanelTitle title="Popular combinations" meta="Last 30 days" />
          <div className="bars">
            {charts.popularCombinations.length === 0 && <div className="empty-chart">No data yet.</div>}
            {charts.popularCombinations.map((c: any) => (
              <div className="barrow" key={`${c.roomType}-${c.styleId}`}>
                <div><span>{ROOM_LABELS[c.roomType] || c.roomType} · {STYLE_LABELS[c.styleId] || c.styleId}</span><b>{c.count}</b></div>
                <div className="bar"><i style={{ width: `${(c.count / maxCombo) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel attention-table">
        <PanelTitle title="Needs attention" meta={`${needsAttention.totalCount} item${needsAttention.totalCount === 1 ? '' : 's'} require action`} />
        <table>
          <thead><tr><th>TYPE</th><th>DETAIL</th><th>AGE</th><th></th></tr></thead>
          <tbody>
            {needsAttention.failedJobsLast24h.map((j: any) => (
              <tr key={j.id}>
                <td><StatusPill value="failed" /></td>
                <td><strong>Design job {j.id}</strong><small>{j.errorMessage}</small></td>
                <td>{timeAgo(j.updatedAt)}</td>
                <td><button className="link" onClick={() => navigate(`/design-jobs/${j.id}`)}>Retry <ArrowUpRight size={14} /></button></td>
              </tr>
            ))}
            {needsAttention.pendingProfessionals.map((p: any) => (
              <tr key={p.id}>
                <td><StatusPill value="pending" /></td>
                <td><strong>Professional application</strong><small>{p.name} · {p.companyName}</small></td>
                <td>{timeAgo(p.createdAt)}</td>
                <td><button className="link" onClick={() => navigate(`/professionals/${p.id}`)}>Review <ArrowUpRight size={14} /></button></td>
              </tr>
            ))}
            {needsAttention.unassignedStaleLeads.map((l: any) => (
              <tr key={l.id}>
                <td><StatusPill value="queued" /></td>
                <td><strong>Unassigned lead {l.name}</strong><small>{l.source}</small></td>
                <td>{timeAgo(l.createdAt)}</td>
                <td><button className="link" onClick={() => navigate(`/leads/${l.id}`)}>Assign <ArrowUpRight size={14} /></button></td>
              </tr>
            ))}
            {needsAttention.totalCount === 0 && (
              <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--muted)' }}>Nothing needs attention right now.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${mins}m`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}
