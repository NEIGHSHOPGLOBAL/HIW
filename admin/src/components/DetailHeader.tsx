import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import StatusPill from './StatusPill';

export default function DetailHeader({
  backTo,
  backLabel,
  title,
  subtitle,
  status,
  actions,
}: {
  backTo: string;
  backLabel: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  status?: string | null;
  actions?: React.ReactNode;
}) {
  return (
    <>
      <Link to={backTo} className="detail-back"><ArrowLeft size={14} /> Back to {backLabel}</Link>
      <div className="detail-header">
        <div className="detail-title">
          <h1>{title}</h1>
          {status && <StatusPill value={status} />}
          {subtitle && <div className="detail-sub" style={{ width: '100%' }}>{subtitle}</div>}
        </div>
        {actions && <div className="head-actions">{actions}</div>}
      </div>
    </>
  );
}

export function Tabs({ tabs, active, onChange }: { tabs: { key: string; label: string }[]; active: string; onChange: (k: string) => void }) {
  return (
    <div className="tabs">
      {tabs.map((t) => (
        <button key={t.key} className={`tab${active === t.key ? ' active' : ''}`} onClick={() => onChange(t.key)}>{t.label}</button>
      ))}
    </div>
  );
}

export function FieldGrid({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <div className="field-grid">
      {items.map((it) => (
        <div className="fg-item" key={it.label}>
          <span className="fg-label">{it.label}</span>
          <span className={`fg-value${it.value === null || it.value === undefined || it.value === '' ? ' muted' : ''}`}>{it.value ?? '—'}</span>
        </div>
      ))}
    </div>
  );
}

export function SubCard({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="subcard">
      <div className="subcard-title"><h3>{title}</h3>{right}</div>
      {children}
    </div>
  );
}
