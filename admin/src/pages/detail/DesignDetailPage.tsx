import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Trash2, Loader2 } from 'lucide-react';
import api from '../../api';
import { useToast } from '../../components/Toast';
import { isSuperAdmin, useAuth } from '../../auth';
import DetailHeader, { FieldGrid, SubCard } from '../../components/DetailHeader';
import ConfirmModal from '../../components/ConfirmModal';

export default function DesignDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { admin } = useAuth();
  const [design, setDesign] = useState<any>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => { api.get(`/designs/${id}`).then((res) => setDesign(res.data)).catch((err) => toast.show(err.message, 'error')); }, [id]);

  if (!design) return <div className="loading-row" style={{ padding: 100 }}><Loader2 size={18} className="spin" /> Loading…</div>;

  const doDelete = async () => {
    try {
      await api.delete(`/designs/${id}`);
      toast.show('Design deleted');
      navigate('/designs');
    } catch (err: any) { toast.show(err.message, 'error'); }
  };

  return (
    <div>
      <DetailHeader
        backTo="/designs"
        backLabel="Designs"
        title={design.title}
        subtitle={design.badge}
        actions={isSuperAdmin(admin?.role) ? <button className="button danger" onClick={() => setConfirmingDelete(true)}><Trash2 size={14} /> Delete</button> : null}
      />

      <div className="tab-panel">
        <div className="media-row">
          <figure className="media-card" style={{ width: 360 }}>
            <img src={design.imageUrl} alt={design.title} style={{ height: 240 }} />
          </figure>
          <div style={{ flex: 1, minWidth: 260 }}>
            <FieldGrid items={[
              { label: 'Job', value: <a onClick={() => navigate(`/design-jobs/${design.designJobId}`)} style={{ cursor: 'pointer', color: 'var(--accent)' }}>{design.designJobId}</a> },
              { label: 'Created', value: new Date(design.createdAt).toLocaleString() },
            ]} />
            <div style={{ marginTop: 14 }}>
              <span className="fg-label">Palette</span>
              <div className="swatches" style={{ marginTop: 6 }}>
                {design.colors.map((c: string, i: number) => <span key={i} className="swatch" style={{ background: c }} title={c} />)}
              </div>
            </div>
          </div>
        </div>

        <SubCard title="Description">
          <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0 }}>{design.description}</p>
        </SubCard>

        <SubCard title={`Shopping list (${design.shoppingList.length} items)`}>
          <div className="panel">
            <table>
              <thead><tr><th>Item</th><th>Category</th><th>Price</th><th>Match</th></tr></thead>
              <tbody>
                {design.shoppingList.map((item: any, i: number) => (
                  <tr key={i}>
                    <td><strong>{item.itemName}</strong></td>
                    <td>{item.category}</td>
                    <td>{item.price ? `₹${item.price.toLocaleString('en-IN')}` : '—'}</td>
                    <td>{item.matched ? <span className="status approved"><i />matched</span> : <span className="status pending"><i />unmatched</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SubCard>
      </div>

      {confirmingDelete && (
        <ConfirmModal
          title="Delete this design?"
          message="This removes the generated concept from its job. This can't be undone."
          onConfirm={doDelete}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </div>
  );
}
