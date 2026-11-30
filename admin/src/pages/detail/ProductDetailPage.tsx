import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Trash2, Loader2, Save } from 'lucide-react';
import api from '../../api';
import { useToast } from '../../components/Toast';
import { canModerate, isSuperAdmin, useAuth } from '../../auth';
import DetailHeader from '../../components/DetailHeader';
import ConfirmModal from '../../components/ConfirmModal';
import { PRODUCT_CATEGORIES } from '../../config/modules';

const MATERIALS = ['wood', 'marble', 'stone', 'metal', 'glass', 'fabric', 'leather'];

const EMPTY = { category: '', name: '', description: '', price: '', material: '', imageUrl: '', active: true };

export default function ProductDetailPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const toast = useToast();
  const { admin } = useAuth();
  const [form, setForm] = useState<any>(EMPTY);
  const [loaded, setLoaded] = useState(isNew);
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (isNew) return;
    api.get(`/products/${id}`).then((res) => { setForm(res.data); setLoaded(true); }).catch((err) => toast.show(err.message, 'error'));
  }, [id]);

  if (!loaded) return <div className="loading-row" style={{ padding: 100 }}><Loader2 size={18} className="spin" /> Loading…</div>;

  const set = (k: string, v: unknown) => setForm((f: any) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price) };
      if (isNew) {
        const res = await api.post('/products', payload);
        toast.show('Product created');
        navigate(`/products/${res.data.id}`);
      } else {
        await api.put(`/products/${id}`, payload);
        toast.show('Product updated');
      }
    } catch (err: any) {
      toast.show(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const doDelete = async () => {
    try {
      await api.delete(`/products/${id}`);
      toast.show('Product deleted');
      navigate('/products');
    } catch (err: any) { toast.show(err.message, 'error'); }
  };

  const readOnly = !canModerate(admin?.role);

  return (
    <div>
      <DetailHeader
        backTo="/products"
        backLabel="Products"
        title={isNew ? 'New product' : form.name}
        subtitle={isNew ? 'Add a catalog item' : form.category}
        actions={!isNew && isSuperAdmin(admin?.role) ? <button className="button danger" onClick={() => setConfirmingDelete(true)}><Trash2 size={14} /> Delete</button> : null}
      />

      <div className="tab-panel">
        <div className="panel" style={{ padding: 20 }}>
          <div className="form-grid">
            <div className="field"><label>Name</label><input value={form.name} disabled={readOnly} onChange={(e) => set('name', e.target.value)} /></div>
            <div className="field">
              <label>Category</label>
              <select value={form.category} disabled={readOnly} onChange={(e) => set('category', e.target.value)}>
                <option value="">Select…</option>
                {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div className="field"><label>Price (₹)</label><input type="number" value={form.price} disabled={readOnly} onChange={(e) => set('price', e.target.value)} /></div>
            <div className="field">
              <label>Material</label>
              <select value={form.material || ''} disabled={readOnly} onChange={(e) => set('material', e.target.value)}>
                <option value="">—</option>
                {MATERIALS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div className="field span2"><label>Image URL</label><input value={form.imageUrl || ''} disabled={readOnly} onChange={(e) => set('imageUrl', e.target.value)} /></div>
            <div className="field span2"><label>Description</label><textarea value={form.description || ''} disabled={readOnly} onChange={(e) => set('description', e.target.value)} /></div>
          </div>

          {form.imageUrl && <img src={form.imageUrl} alt="" style={{ width: 160, height: 120, objectFit: 'cover', borderRadius: 8, marginTop: 16, border: '1px solid var(--border)' }} />}

          <div className="switch-row" style={{ marginTop: 18 }}>
            <div className="sr-copy"><strong>Active</strong><span>Inactive products stay referenced by past designs but won't be matched to new ones.</span></div>
            <button className={`switch${form.active ? ' on' : ''}`} disabled={readOnly} onClick={() => set('active', !form.active)}><i /></button>
          </div>

          {!readOnly && (
            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
              <button className="button primary" onClick={save} disabled={saving}>
                {saving ? <Loader2 size={14} className="spin" /> : <Save size={14} />} {isNew ? 'Create product' : 'Save changes'}
              </button>
            </div>
          )}
        </div>
      </div>

      {confirmingDelete && (
        <ConfirmModal
          title="Delete this product?"
          message="This removes it from the catalog permanently."
          onConfirm={doDelete}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </div>
  );
}
