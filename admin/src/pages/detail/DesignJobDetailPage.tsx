import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { RotateCcw, Trash2, Loader2 } from 'lucide-react';
import api from '../../api';
import { useToast } from '../../components/Toast';
import { useAuth, canModerate, isSuperAdmin } from '../../auth';
import DetailHeader, { Tabs, FieldGrid, SubCard } from '../../components/DetailHeader';
import JsonBlock from '../../components/JsonBlock';
import ConfirmModal from '../../components/ConfirmModal';

export default function DesignJobDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { admin } = useAuth();
  const [job, setJob] = useState<any>(null);
  const [tab, setTab] = useState('overview');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () => api.get(`/design-jobs/${id}`).then((res) => setJob(res.data)).catch((err) => toast.show(err.message, 'error'));
  useEffect(() => { load(); }, [id]);

  if (!job) return <div className="loading-row" style={{ padding: 100 }}><Loader2 size={18} className="spin" /> Loading…</div>;

  const retry = async () => {
    setBusy(true);
    try {
      await api.post(`/design-jobs/${id}/retry`);
      toast.show('Job re-queued for processing');
      load();
    } catch (err: any) { toast.show(err.message, 'error'); } finally { setBusy(false); }
  };

  const doDelete = async () => {
    try {
      await api.delete(`/design-jobs/${id}`);
      toast.show('Design job deleted');
      navigate('/design-jobs');
    } catch (err: any) { toast.show(err.message, 'error'); }
  };

  return (
    <div>
      <DetailHeader
        backTo="/design-jobs"
        backLabel="Design Jobs"
        title={`${job.roomType} · ${job.styleId}`}
        subtitle={job.id}
        status={job.status}
        actions={(
          <>
            {job.status === 'failed' && canModerate(admin?.role) && (
              <button className="button ghost" onClick={retry} disabled={busy}><RotateCcw size={14} /> Retry</button>
            )}
            {isSuperAdmin(admin?.role) && (
              <button className="button danger" onClick={() => setConfirmingDelete(true)}><Trash2 size={14} /> Delete</button>
            )}
          </>
        )}
      />

      <Tabs tabs={[{ key: 'overview', label: 'Overview' }, { key: 'designs', label: `Designs (${job.designs.length})` }]} active={tab} onChange={setTab} />

      {tab === 'overview' && (
        <div className="tab-panel">
          <div className="panel" style={{ padding: 20 }}>
            <FieldGrid items={[
              { label: 'Status', value: job.status },
              { label: 'Progress', value: `${job.progress}%` },
              { label: 'Room type', value: job.roomTypeOther || job.roomType },
              { label: 'Style', value: job.styleId },
              { label: 'Concept count', value: job.conceptCount },
              { label: 'Session', value: job.sessionId },
              { label: 'Created', value: new Date(job.createdAt).toLocaleString() },
              { label: 'Completed', value: job.completedAt ? new Date(job.completedAt).toLocaleString() : null },
              { label: 'Error code', value: job.errorCode },
              { label: 'Error message', value: job.errorMessage },
            ]} />
          </div>

          {(job.roomPhotoAsset || job.roomMapAsset) && (
            <SubCard title="Source images">
              <div className="media-row">
                {job.roomPhotoAsset && (
                  <figure className="media-card">
                    <img src={job.roomPhotoAsset.url} alt="Room photo" />
                    <figcaption>Room photo · {job.roomPhotoAsset.width}×{job.roomPhotoAsset.height}</figcaption>
                  </figure>
                )}
                {job.roomMapAsset && (
                  <figure className="media-card">
                    <img src={job.roomMapAsset.url} alt="Room map" />
                    <figcaption>Room map · {job.roomMapAsset.width}×{job.roomMapAsset.height}</figcaption>
                  </figure>
                )}
              </div>
            </SubCard>
          )}

          <JsonBlock label="Preferences" value={job.preferences} />
          <JsonBlock label="Room structure (AI-detected layout)" value={job.roomStructure} />
          <JsonBlock label="Options" value={job.options} />
        </div>
      )}

      {tab === 'designs' && (
        <div className="tab-panel">
          <SubCard title={`${job.designs.length} generated design${job.designs.length === 1 ? '' : 's'}`}>
            <div className="design-grid">
              {job.designs.map((d: any) => (
                <div className="design-card" key={d.id} onClick={() => navigate(`/designs/${d.id}`)} style={{ cursor: 'pointer' }}>
                  <img src={d.imageUrl} alt={d.title} />
                  <div className="dc-body">
                    <strong>{d.title}</strong>
                    <span>{d.badge}</span>
                    <div className="swatches" style={{ marginTop: 8 }}>
                      {d.colors.map((c: string, i: number) => <span key={i} className="swatch" style={{ background: c }} />)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {job.designs.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 12 }}>No designs yet.</p>}
          </SubCard>
        </div>
      )}

      {confirmingDelete && (
        <ConfirmModal
          title="Delete this design job?"
          message={`This deletes the job and all ${job.designs.length} of its designs. This can't be undone.`}
          onConfirm={doDelete}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </div>
  );
}
