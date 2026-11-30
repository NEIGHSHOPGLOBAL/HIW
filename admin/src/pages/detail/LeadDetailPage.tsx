import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import api from '../../api';
import { useToast } from '../../components/Toast';
import DetailHeader, { FieldGrid, SubCard } from '../../components/DetailHeader';

const STATUSES = ['new', 'contacted', 'in_discussion', 'shortlisted', 'won', 'closed', 'archived'];

export default function LeadDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [lead, setLead] = useState<any>(null);
  const [professionals, setProfessionals] = useState<any[]>([]);

  const load = () => api.get(`/leads/${id}`).then((res) => setLead(res.data)).catch((err) => toast.show(err.message, 'error'));
  useEffect(() => { load(); }, [id]);
  useEffect(() => { api.get('/professionals?perPage=100&status=approved').then((res) => setProfessionals(res.data)).catch(() => {}); }, []);

  if (!lead) return <div className="loading-row" style={{ padding: 100 }}><Loader2 size={18} className="spin" /> Loading…</div>;

  const setStatus = async (status: string) => {
    try {
      await api.patch(`/leads/${id}`, { status });
      toast.show(`Status changed to ${status}`);
      load();
    } catch (err: any) { toast.show(err.message, 'error'); }
  };

  const assign = async (professionalId: string) => {
    try {
      await api.patch(`/leads/${id}`, { professionalId: professionalId ? Number(professionalId) : null });
      toast.show(professionalId ? 'Lead assigned' : 'Lead unassigned');
      load();
    } catch (err: any) { toast.show(err.message, 'error'); }
  };

  return (
    <div>
      <DetailHeader backTo="/leads" backLabel="Leads" title={lead.name} subtitle={lead.email} status={lead.status} />

      <div className="tab-panel">
        <div className="panel" style={{ padding: 20 }}>
          <FieldGrid items={[
            { label: 'Email', value: lead.email },
            { label: 'Phone', value: lead.phone },
            { label: 'Source', value: lead.source },
            { label: 'Message', value: lead.message },
            { label: 'Created', value: new Date(lead.createdAt).toLocaleString() },
          ]} />
        </div>

        <SubCard title="Status">
          <div style={{ display: 'flex', gap: 8 }}>
            {STATUSES.map((s) => (
              <button key={s} className={`button ${lead.status === s ? 'primary' : 'ghost'}`} onClick={() => setStatus(s)}>{s}</button>
            ))}
          </div>
        </SubCard>

        <SubCard title="Assigned professional">
          {lead.professional ? (
            <div className="rowname" style={{ cursor: 'pointer', marginBottom: 12 }} onClick={() => navigate(`/professionals/${lead.professional.id}`)}>
              <div><strong>{lead.professional.name}</strong><small>{lead.professional.companyName}</small></div>
            </div>
          ) : (
            <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 0 }}>Currently unassigned.</p>
          )}
          <select value={lead.professional?.id || ''} onChange={(e) => assign(e.target.value)}>
            <option value="">Unassigned</option>
            {professionals.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.companyName}</option>)}
          </select>
        </SubCard>

        {lead.relatedDesignJobId && (
          <SubCard title="Related design job">
            <button className="button ghost" onClick={() => navigate(`/design-jobs/${lead.relatedDesignJobId}`)}>View {lead.relatedDesignJobId}</button>
          </SubCard>
        )}
      </div>
    </div>
  );
}
