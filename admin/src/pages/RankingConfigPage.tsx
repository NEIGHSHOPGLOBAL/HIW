import React, { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/Toast';
import { isSuperAdmin, useAuth } from '../auth';

const FIELDS: { key: string; label: string }[] = [
  { key: 'locationWeight', label: 'Location match' },
  { key: 'categoryWeight', label: 'Service category match' },
  { key: 'completenessWeight', label: 'Profile completeness' },
  { key: 'verificationWeight', label: 'Verification status' },
  { key: 'experienceWeight', label: 'Years of experience' },
];

export default function RankingConfigPage() {
  const toast = useToast();
  const { admin } = useAuth();
  const [config, setConfig] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const readOnly = !isSuperAdmin(admin?.role);

  const load = () => api.get('/ranking-config').then((res) => setConfig(res.data)).catch((err) => toast.show(err.message, 'error'));
  useEffect(() => { load(); }, []);

  if (!config) return <div className="loading-row" style={{ padding: 100 }}><Loader2 size={18} className="spin" /> Loading…</div>;

  const total = FIELDS.reduce((sum, f) => sum + (Number(config[f.key]) || 0), 0);

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/ranking-config', Object.fromEntries(FIELDS.map((f) => [f.key, Number(config[f.key])])));
      toast.show('Ranking weights saved');
    } catch (err: any) { toast.show(err.message, 'error'); } finally { setSaving(false); }
  };

  return (
    <>
      <div className="pagehead">
        <div>
          <p className="eyebrow">Partner Directory</p>
          <h1>Directory Ranking</h1>
          <p className="subtitle">Relative weights for how professionals are ranked in directory search results (partner.md §7). Values are relative, not required to total 100.</p>
        </div>
      </div>

      <div className="panel" style={{ padding: 20, maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {FIELDS.map((f) => (
          <div className="field" key={f.key}>
            <label>{f.label} {total > 0 && <span style={{ color: 'var(--muted)', fontWeight: 400 }}>({Math.round((Number(config[f.key]) / total) * 100)}%)</span>}</label>
            <input type="number" min={0} value={config[f.key]} disabled={readOnly} onChange={(e) => setConfig((c: any) => ({ ...c, [f.key]: e.target.value }))} />
          </div>
        ))}
        {!readOnly && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="button primary" onClick={save} disabled={saving}>
              {saving ? <Loader2 size={14} className="spin" /> : <Save size={14} />} Save weights
            </button>
          </div>
        )}
        {readOnly && <p style={{ fontSize: 12, color: 'var(--muted)' }}>Only super admins can change ranking weights.</p>}
      </div>
    </>
  );
}
