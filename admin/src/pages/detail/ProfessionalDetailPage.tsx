import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, X, Ban, Trash2, Loader2 } from 'lucide-react';
import api from '../../api';
import { useToast } from '../../components/Toast';
import { useAuth, canModerate, isSuperAdmin } from '../../auth';
import DetailHeader, { Tabs, FieldGrid, SubCard } from '../../components/DetailHeader';
import StatusPill from '../../components/StatusPill';
import ConfirmModal from '../../components/ConfirmModal';

export default function ProfessionalDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { admin } = useAuth();
  const [pro, setPro] = useState<any>(null);
  const [tab, setTab] = useState('overview');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () => api.get(`/professionals/${id}`).then((res) => setPro(res.data)).catch((err) => toast.show(err.message, 'error'));
  useEffect(() => { load(); }, [id]);

  if (!pro) return <div className="loading-row" style={{ padding: 100 }}><Loader2 size={18} className="spin" /> Loading…</div>;

  const setStatus = async (status: string) => {
    setBusy(true);
    try {
      await api.patch(`/professionals/${id}/status`, { status });
      toast.show(`Marked ${status}`);
      load();
    } catch (err: any) { toast.show(err.message, 'error'); } finally { setBusy(false); }
  };

  const setPlan = async (planTier: string) => {
    try {
      await api.patch(`/professionals/${id}/plan`, { planTier });
      toast.show(`Plan changed to ${planTier}`);
      load();
    } catch (err: any) { toast.show(err.message, 'error'); }
  };

  const reviewVerification = async (status: string) => {
    try {
      await api.patch(`/professionals/${id}/verification`, { status });
      toast.show(`Verification marked ${status.replace(/_/g, ' ')}`);
      load();
    } catch (err: any) { toast.show(err.message, 'error'); }
  };

  const doDelete = async () => {
    try {
      await api.delete(`/professionals/${id}`);
      toast.show('Professional deleted');
      navigate('/professionals');
    } catch (err: any) { toast.show(err.message, 'error'); }
  };

  return (
    <div>
      <DetailHeader
        backTo="/professionals"
        backLabel="Professionals"
        title={pro.name}
        subtitle={pro.companyName}
        status={pro.status}
        actions={(
          <>
            {pro.status === 'pending' && canModerate(admin?.role) && (
              <>
                <button className="button ghost" onClick={() => setStatus('approved')} disabled={busy}><Check size={14} /> Approve</button>
                <button className="button ghost" onClick={() => setStatus('rejected')} disabled={busy}><X size={14} /> Reject</button>
              </>
            )}
            {pro.status === 'approved' && canModerate(admin?.role) && (
              <button className="button ghost" onClick={() => setStatus('suspended')} disabled={busy}><Ban size={14} /> Suspend</button>
            )}
            {isSuperAdmin(admin?.role) && (
              <button className="button danger" onClick={() => setConfirmingDelete(true)}><Trash2 size={14} /> Delete</button>
            )}
          </>
        )}
      />

      <Tabs tabs={[
        { key: 'overview', label: 'Overview' },
        { key: 'verification', label: 'Verification' },
        { key: 'leads', label: `Leads (${pro.leads.length})` },
        { key: 'audit', label: 'Audit Trail' },
      ]} active={tab} onChange={setTab} />

      {tab === 'overview' && (
        <div className="tab-panel">
          <div className="panel" style={{ padding: 20 }}>
            <FieldGrid items={[
              { label: 'Email', value: pro.email },
              { label: 'Phone', value: pro.phone },
              { label: 'Company', value: pro.companyName },
              { label: 'Specialization', value: pro.specialization },
              { label: 'City', value: pro.city },
              { label: 'Years experience', value: pro.yearsExperience },
              { label: 'Portfolio', value: pro.portfolioUrl ? <a href={pro.portfolioUrl} target="_blank" rel="noreferrer">{pro.portfolioUrl}</a> : null },
              { label: 'Joined', value: new Date(pro.createdAt).toLocaleString() },
            ]} />
          </div>
          <SubCard title="Bio">
            <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0 }}>{pro.bio || '—'}</p>
          </SubCard>
          {canModerate(admin?.role) && (
            <SubCard title="Plan tier">
              <div style={{ display: 'flex', gap: 8 }}>
                {['free', 'pro', 'premium'].map((p) => (
                  <button key={p} className={`button ${pro.planTier === p ? 'primary' : 'ghost'}`} onClick={() => setPlan(p)}>{p}</button>
                ))}
              </div>
            </SubCard>
          )}
          <SubCard title={`Portfolio (${(pro.portfolio || []).length})`}>
            <div className="design-grid">
              {(pro.portfolio || []).map((item: any) => (
                <div className="design-card" key={item.id}>
                  {item.imageUrl && <img src={item.imageUrl} alt={item.title} />}
                  <div className="dc-body"><strong>{item.title}</strong><span>{item.description}</span></div>
                </div>
              ))}
            </div>
            {(pro.portfolio || []).length === 0 && <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>No portfolio items submitted yet.</p>}
          </SubCard>
          <SubCard title={`Credentials (${(pro.credentials || []).length})`}>
            {(pro.credentials || []).length === 0 && <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>No credentials submitted yet.</p>}
            {(pro.credentials || []).map((c: any) => (
              <div className="audit-item" key={c.id}>
                <div className="ai-dot" />
                <div>
                  <div>{c.title} {c.issuer ? `— ${c.issuer}` : ''}</div>
                  <div className="ai-meta">{c.type}{c.issuedYear ? ` · ${c.issuedYear}` : ''}</div>
                </div>
              </div>
            ))}
          </SubCard>
        </div>
      )}

      {tab === 'verification' && (
        <div className="tab-panel">
          <div className="panel" style={{ padding: 20 }}>
            <FieldGrid items={[
              { label: 'Status', value: <StatusPill value={pro.verification?.status} /> },
              { label: 'AI plausibility score', value: pro.verification?.aiScore != null ? `${pro.verification.aiScore} / 100` : null },
              { label: 'Reviewed at', value: pro.verification?.reviewedAt ? new Date(pro.verification.reviewedAt).toLocaleString() : null },
            ]} />
          </div>
          <SubCard title="AI summary">
            <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0 }}>{pro.verification?.aiSummary || 'Not run yet.'}</p>
            <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 10 }}>{pro.verification?.disclaimer}</p>
          </SubCard>
          <SubCard title={`Flags (${(pro.verification?.flags || []).length})`}>
            {(pro.verification?.flags || []).length === 0 && <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>No flags raised.</p>}
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>
              {(pro.verification?.flags || []).map((f: string, i: number) => <li key={i}>{f}</li>)}
            </ul>
          </SubCard>
          <SubCard title="Evidence (submitted-data checks)">
            <div className="panel">
              <table>
                <thead><tr><th>Field</th><th>Submitted</th><th>Note</th><th>Status</th></tr></thead>
                <tbody>
                  {(pro.verification?.evidence || []).map((e: any, i: number) => (
                    <tr key={i}>
                      <td><strong>{e.field}</strong></td>
                      <td>{String(e.submittedValue ?? '—')}</td>
                      <td>{e.note}</td>
                      <td><StatusPill value={e.status === 'ok' ? 'approved' : 'needs_review'} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(pro.verification?.evidence || []).length === 0 && <div className="empty" style={{ height: 100 }}><strong>No evidence yet — professional hasn't submitted for verification.</strong></div>}
            </div>
          </SubCard>
          {canModerate(admin?.role) && (
            <SubCard title="Manual override">
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="button primary" onClick={() => reviewVerification('manually_verified')}><Check size={14} /> Manually verify</button>
                <button className="button ghost" onClick={() => reviewVerification('needs_review')}>Mark needs review</button>
                <button className="button ghost" onClick={() => reviewVerification('not_verified')}>Reset</button>
              </div>
            </SubCard>
          )}
        </div>
      )}

      {tab === 'leads' && (
        <div className="tab-panel">
          <SubCard title="Leads sent to this professional">
            <div className="panel">
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Source</th><th>Status</th><th>Created</th></tr></thead>
                <tbody>
                  {pro.leads.map((l: any) => (
                    <tr key={l.id} onClick={() => navigate(`/leads/${l.id}`)} style={{ cursor: 'pointer' }}>
                      <td><strong>{l.name}</strong></td>
                      <td>{l.email}</td>
                      <td>{l.source}</td>
                      <td><StatusPill value={l.status} /></td>
                      <td>{new Date(l.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {pro.leads.length === 0 && <div className="empty" style={{ height: 120 }}><strong>No leads yet</strong></div>}
            </div>
          </SubCard>
        </div>
      )}

      {tab === 'audit' && (
        <div className="tab-panel">
          <SubCard title="Status + plan changes">
            {pro.auditTrail.length === 0 && <p style={{ fontSize: 12, color: 'var(--muted)' }}>No admin actions recorded yet.</p>}
            {pro.auditTrail.map((a: any) => (
              <div className="audit-item" key={a.id}>
                <div className="ai-dot" />
                <div>
                  <div>{a.adminName} — {a.action.replace(/_/g, ' ')}</div>
                  <div className="ai-meta">{new Date(a.createdAt).toLocaleString()} · {JSON.stringify(a.metadata)}</div>
                </div>
              </div>
            ))}
          </SubCard>
        </div>
      )}

      {confirmingDelete && (
        <ConfirmModal
          title="Delete this professional?"
          message="This removes their profile and plan permanently. Their leads will remain but become unassigned."
          onConfirm={doDelete}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </div>
  );
}
