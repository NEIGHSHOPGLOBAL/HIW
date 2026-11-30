import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/Toast';
import StatusPill from '../components/StatusPill';

type CreditPackage = {
  id: number;
  name: string;
  credits: number;
  priceInr: number;
  originalPriceInr: number | null;
  bonusCredits: number;
  pricePerCredit: number;
  description: string | null;
  displayOrder: number;
  isActive: boolean;
  isRecommended: boolean;
};

const EMPTY_FORM = {
  name: '', credits: '', priceInr: '', originalPriceInr: '', bonusCredits: '0',
  description: '', displayOrder: '0', isActive: true, isRecommended: false,
};

/** Credit package catalogue behind the homeowner credits paywall (user.md §8). */
export default function CreditPackagesPage() {
  const toast = useToast();
  const [packages, setPackages] = useState<CreditPackage[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<CreditPackage | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = () => Promise.all([
    api.get('/credit-packages').then((res) => setPackages(res.data)),
    api.get('/credit-package-purchases').then((res) => setPurchases(res.data)),
  ]).catch((err) => toast.show(err.message, 'error')).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); };

  const openEdit = (pkg: CreditPackage) => {
    setEditing(pkg);
    setForm({
      name: pkg.name,
      credits: String(pkg.credits),
      priceInr: String(pkg.priceInr),
      originalPriceInr: pkg.originalPriceInr != null ? String(pkg.originalPriceInr) : '',
      bonusCredits: String(pkg.bonusCredits),
      description: pkg.description || '',
      displayOrder: String(pkg.displayOrder),
      isActive: pkg.isActive,
      isRecommended: pkg.isRecommended,
    });
    setShowForm(true);
  };

  const save = async () => {
    if (!form.name || !form.credits || !form.priceInr) {
      toast.show('Name, credits and price are required', 'error');
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name,
      credits: Number(form.credits),
      priceInr: Number(form.priceInr),
      originalPriceInr: form.originalPriceInr ? Number(form.originalPriceInr) : null,
      bonusCredits: Number(form.bonusCredits || 0),
      description: form.description || null,
      displayOrder: Number(form.displayOrder || 0),
      isActive: form.isActive,
      isRecommended: form.isRecommended,
    };
    try {
      if (editing) await api.put(`/credit-packages/${editing.id}`, payload);
      else await api.post('/credit-packages', payload);
      toast.show(editing ? 'Package updated' : 'Package created', 'success');
      setShowForm(false);
      load();
    } catch (err: any) {
      toast.show(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (pkg: CreditPackage) => {
    try {
      await api.put(`/credit-packages/${pkg.id}`, { isActive: !pkg.isActive });
      load();
    } catch (err: any) {
      toast.show(err.message, 'error');
    }
  };

  const updateOrder = async (pkg: CreditPackage, displayOrder: number) => {
    try {
      await api.put(`/credit-packages/${pkg.id}`, { displayOrder });
      load();
    } catch (err: any) {
      toast.show(err.message, 'error');
    }
  };

  if (loading) return <div className="loading-row" style={{ padding: 100 }}><Loader2 size={18} className="spin" /> Loading…</div>;

  return (
    <>
      <div className="pagehead">
        <div>
          <p className="eyebrow">Credits</p>
          <h1>Credit Packages</h1>
          <p className="subtitle">The catalogue behind the homeowner credits paywall (user.md §8) — every successful purchase below is <code>gateway:'mock'</code> until Razorpay is wired in.</p>
        </div>
        <div className="head-actions">
          <button className="button primary" onClick={openCreate}>+ New Package</button>
        </div>
      </div>

      <div className="panel table-panel">
        <div className="panel-title" style={{ padding: '16px 20px 0' }}><div><h2>Packages</h2><span>Ordered by display order — lower numbers show first</span></div></div>
        <table>
          <thead><tr><th>Name</th><th>Credits</th><th>Price</th><th>₹/credit</th><th>Order</th><th>Status</th><th>Recommended</th><th></th></tr></thead>
          <tbody>
            {packages.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.name}</strong></td>
                <td>{p.credits}{p.bonusCredits > 0 ? ` + ${p.bonusCredits} bonus` : ''}</td>
                <td>₹{p.priceInr.toLocaleString('en-IN')}{p.originalPriceInr ? <small style={{ marginLeft: 6, textDecoration: 'line-through', color: 'var(--muted)' }}>₹{p.originalPriceInr.toLocaleString('en-IN')}</small> : null}</td>
                <td>₹{p.pricePerCredit}</td>
                <td>
                  <input
                    type="number"
                    defaultValue={p.displayOrder}
                    style={{ width: 56 }}
                    onBlur={(e) => { const v = Number(e.target.value); if (v !== p.displayOrder) updateOrder(p, v); }}
                  />
                </td>
                <td><button className="button ghost" onClick={() => toggleActive(p)}><StatusPill value={p.isActive ? 'active' : 'inactive'} /></button></td>
                <td>{p.isRecommended ? '★' : ''}</td>
                <td><button className="button ghost" onClick={() => openEdit(p)}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {packages.length === 0 && <div className="empty" style={{ height: 160 }}><strong>No packages yet</strong><span>Create one to let homeowners buy credits.</span></div>}
      </div>

      <div className="panel table-panel" style={{ marginTop: 24 }}>
        <div className="panel-title" style={{ padding: '16px 20px 0' }}><div><h2>Purchase history</h2><span>Most recent 100 successful mock purchases</span></div></div>
        <table>
          <thead><tr><th>User</th><th>Package</th><th>Amount</th><th>Payment ID</th><th>When</th></tr></thead>
          <tbody>
            {purchases.map((p) => (
              <tr key={p.orderId}>
                <td><strong>{p.user?.name || 'Unnamed'}</strong><br /><small>{p.user?.phone}</small></td>
                <td>{p.package?.name}</td>
                <td>₹{p.amount.toLocaleString('en-IN')}</td>
                <td><small>{p.mockPaymentId}</small></td>
                <td>{new Date(p.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {purchases.length === 0 && <div className="empty" style={{ height: 160 }}><strong>No purchases yet</strong><span>They'll show up here once a homeowner buys credits.</span></div>}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => !saving && setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing ? 'Edit Package' : 'New Package'}</h3>
            <div className="form-grid" style={{ display: 'grid', gap: 12, marginTop: 12 }}>
              <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label>Credits<input type="number" value={form.credits} onChange={(e) => setForm({ ...form, credits: e.target.value })} /></label>
              <label>Price (INR)<input type="number" value={form.priceInr} onChange={(e) => setForm({ ...form, priceInr: e.target.value })} /></label>
              <label>Original price (INR, optional)<input type="number" value={form.originalPriceInr} onChange={(e) => setForm({ ...form, originalPriceInr: e.target.value })} /></label>
              <label>Bonus credits<input type="number" value={form.bonusCredits} onChange={(e) => setForm({ ...form, bonusCredits: e.target.value })} /></label>
              <label>Display order<input type="number" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} /></label>
              <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
              <label style={{ flexDirection: 'row', display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active
              </label>
              <label style={{ flexDirection: 'row', display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={form.isRecommended} onChange={(e) => setForm({ ...form, isRecommended: e.target.checked })} /> Recommended badge
              </label>
            </div>
            <div className="modal-actions">
              <button className="button ghost" onClick={() => setShowForm(false)} disabled={saving}>Cancel</button>
              <button className="button primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
