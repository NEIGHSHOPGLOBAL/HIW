import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Trash2, Loader2 } from 'lucide-react';
import api from '../../api';
import { useToast } from '../../components/Toast';
import { isSuperAdmin, useAuth } from '../../auth';
import DetailHeader, { FieldGrid } from '../../components/DetailHeader';
import ConfirmModal from '../../components/ConfirmModal';

export default function UserDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { admin } = useAuth();
  const [user, setUser] = useState<any>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => { api.get(`/users/${id}`).then((res) => setUser(res.data)).catch((err) => toast.show(err.message, 'error')); }, [id]);

  if (!user) return <div className="loading-row" style={{ padding: 100 }}><Loader2 size={18} className="spin" /> Loading…</div>;

  const doDelete = async () => {
    try {
      await api.delete(`/users/${id}`);
      toast.show('User deleted');
      navigate('/users');
    } catch (err: any) { toast.show(err.message, 'error'); }
  };

  return (
    <div>
      <DetailHeader
        backTo="/users"
        backLabel="Users"
        title={user.name}
        subtitle={user.email}
        actions={isSuperAdmin(admin?.role) ? <button className="button danger" onClick={() => setConfirmingDelete(true)}><Trash2 size={14} /> Delete</button> : null}
      />
      <div className="tab-panel">
        <div className="panel" style={{ padding: 20 }}>
          <FieldGrid items={[
            { label: 'ID', value: user.id },
            { label: 'Email', value: user.email },
            { label: 'Joined', value: new Date(user.createdAt).toLocaleString() },
          ]} />
        </div>
      </div>
      {confirmingDelete && (
        <ConfirmModal title="Delete this user?" message="This can't be undone." onConfirm={doDelete} onCancel={() => setConfirmingDelete(false)} />
      )}
    </div>
  );
}
