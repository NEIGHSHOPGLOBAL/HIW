import React, { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/Toast';
import { isSuperAdmin, useAuth } from '../auth';

export default function SettingsPage() {
  const toast = useToast();
  const { admin } = useAuth();
  const [settings, setSettings] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const readOnly = !isSuperAdmin(admin?.role);

  const load = () => api.get('/settings').then((res) => setSettings(res.data)).catch((err) => toast.show(err.message, 'error'));
  useEffect(() => { load(); }, []);

  if (!settings) return <div className="loading-row" style={{ padding: 100 }}><Loader2 size={18} className="spin" /> Loading…</div>;

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/settings', {
        maintenanceMode: settings.maintenanceMode,
        maintenanceMessage: settings.maintenanceMessage,
        regenerateDailyLimit: Number(settings.regenerateDailyLimit),
      });
      toast.show('Settings saved');
    } catch (err: any) {
      toast.show(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="pagehead">
        <div>
          <p className="eyebrow">System</p>
          <h1>Settings</h1>
          <p className="subtitle">Runtime configuration for the AI Design Studio — editable without a deploy.</p>
        </div>
      </div>

      <div className="panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 640 }}>
        <div className="switch-row">
          <div className="sr-copy">
            <strong>Maintenance mode</strong>
            <span>When on, new design jobs are rejected with the message below instead of burning Gemini quota.</span>
          </div>
          <button className={`switch${settings.maintenanceMode ? ' on' : ''}`} disabled={readOnly} onClick={() => setSettings((s: any) => ({ ...s, maintenanceMode: !s.maintenanceMode }))}><i /></button>
        </div>

        <div className="field">
          <label>Maintenance message</label>
          <textarea value={settings.maintenanceMessage || ''} disabled={readOnly} onChange={(e) => setSettings((s: any) => ({ ...s, maintenanceMessage: e.target.value }))} />
        </div>

        <div className="field" style={{ maxWidth: 220 }}>
          <label>Playground regenerate limit (per job / day)</label>
          <input type="number" value={settings.regenerateDailyLimit} disabled={readOnly} onChange={(e) => setSettings((s: any) => ({ ...s, regenerateDailyLimit: e.target.value }))} />
        </div>

        <div className="field-grid" style={{ marginTop: 4 }}>
          <div className="fg-item"><span className="fg-label">Gemini model (.env — deploy-time)</span><span className="fg-value">{settings.geminiModel || '—'}</span></div>
          <div className="fg-item"><span className="fg-label">Gemini image model (.env — deploy-time)</span><span className="fg-value">{settings.geminiImageModel || '—'}</span></div>
        </div>

        {!readOnly && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="button primary" onClick={save} disabled={saving}>
              {saving ? <Loader2 size={14} className="spin" /> : <Save size={14} />} Save settings
            </button>
          </div>
        )}
        {readOnly && <p style={{ fontSize: 12, color: 'var(--muted)' }}>Only super admins can change settings.</p>}
      </div>
    </>
  );
}
