import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/Toast';
import StatusPill from '../components/StatusPill';

export default function ListingPlansPage() {
  const toast = useToast();
  const [plans, setPlans] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => Promise.all([
    api.get('/listing-plans').then((res) => setPlans(res.data)),
    api.get('/listing-plan-purchases').then((res) => setPurchases(res.data)),
  ]).catch((err) => toast.show(err.message, 'error')).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  if (loading) return <div className="loading-row" style={{ padding: 100 }}><Loader2 size={18} className="spin" /> Loading…</div>;

  return (
    <>
      <div className="pagehead">
        <div>
          <p className="eyebrow">Partner Directory</p>
          <h1>Listing Plans</h1>
          <p className="subtitle">Plan catalog behind the professional dashboard's mock paywall (partner.md §10) — every purchase below is <code>gateway:'mock'</code> until a real gateway is wired in.</p>
        </div>
      </div>

      <div className="kpis" style={{ gridTemplateColumns: `repeat(${plans.length || 1}, 1fr)`, marginBottom: 24 }}>
        {plans.map((p) => (
          <div className="kpi" key={p.id}>
            <span>{p.name}</span>
            <strong>₹{p.priceInr.toLocaleString('en-IN')}<small style={{ fontSize: 12, fontWeight: 400 }}>/{p.billingPeriod}</small></strong>
            <small>{(p.features || []).length} features · {p.isActive ? 'active' : 'inactive'}</small>
          </div>
        ))}
      </div>

      <div className="panel table-panel">
        <div className="panel-title" style={{ padding: '16px 20px 0' }}><div><h2>Purchase history</h2><span>Most recent 100 mock-paywall transactions</span></div></div>
        <table>
          <thead><tr><th>Professional</th><th>Plan</th><th>Amount</th><th>Gateway</th><th>Status</th><th>When</th></tr></thead>
          <tbody>
            {purchases.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.professional?.name}</strong><br /><small>{p.professional?.email}</small></td>
                <td>{p.plan?.name}</td>
                <td>₹{p.amountInr.toLocaleString('en-IN')}</td>
                <td>{p.gateway}</td>
                <td><StatusPill value={p.status === 'mock_paid' ? 'approved' : p.status} /></td>
                <td>{new Date(p.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {purchases.length === 0 && <div className="empty" style={{ height: 160 }}><strong>No purchases yet</strong><span>They'll show up here once a professional upgrades from their dashboard.</span></div>}
      </div>
    </>
  );
}
