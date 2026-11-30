import React, { useEffect, useState } from 'react';
import * as Icons from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { Pin } from 'lucide-react';
import api from '../api';

type NavItem = { label: string; icon: keyof typeof Icons; to: string; badgeKey?: string };
type NavGroup = { section: string; items: NavItem[] };

const NAV: NavGroup[] = [
  { section: 'Overview', items: [{ label: 'Dashboard', icon: 'LayoutDashboard', to: '/' }] },
  { section: 'AI Studio', items: [
    { label: 'Design Jobs', icon: 'Workflow', to: '/design-jobs', badgeKey: 'failedJobs' },
    { label: 'Designs', icon: 'Image', to: '/designs' },
    { label: 'Assets', icon: 'FolderOpen', to: '/assets' },
  ] },
  { section: 'People', items: [
    { label: 'Users', icon: 'Users', to: '/users' },
    { label: 'Professionals', icon: 'Briefcase', to: '/professionals', badgeKey: 'pendingPros' },
    { label: 'Leads', icon: 'Inbox', to: '/leads', badgeKey: 'staleLeads' },
  ] },
  { section: 'Credits', items: [
    { label: 'Credit Packages', icon: 'Coins', to: '/credit-packages' },
  ] },
  { section: 'Catalog', items: [{ label: 'Products', icon: 'ShoppingBag', to: '/products' }] },
  { section: 'Partner Directory', items: [
    { label: 'Ranking Config', icon: 'SlidersHorizontal', to: '/ranking-config' },
    { label: 'Listing Plans', icon: 'CreditCard', to: '/listing-plans' },
  ] },
  { section: 'System', items: [
    { label: 'Gemini Usage', icon: 'Gauge', to: '/gemini-usage' },
    { label: 'Settings', icon: 'Settings', to: '/settings' },
    { label: 'Audit Log', icon: 'ScrollText', to: '/audit-log', superOnly: true } as NavItem & { superOnly?: boolean },
  ] },
];

function Icon({ name, size = 18 }: { name: keyof typeof Icons; size?: number }) {
  const C = Icons[name] as React.ComponentType<{ size?: number; strokeWidth?: number }>;
  return <C size={size} strokeWidth={1.8} />;
}

export default function Sidebar({ pinned, setPinned, role, adminName }: { pinned: boolean; setPinned: (v: boolean) => void; role?: string; adminName?: string }) {
  const [expanded, setExpanded] = useState(false);
  const [badges, setBadges] = useState<Record<string, number>>({});

  useEffect(() => {
    api.get('/dashboard/summary').then((res) => {
      const na = res.data.needsAttention;
      setBadges({
        failedJobs: na.failedJobsLast24h.length,
        pendingPros: na.pendingProfessionals.length,
        staleLeads: na.unassignedStaleLeads.length,
      });
    }).catch(() => {});
  }, []);

  const initials = (adminName || 'A').split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase();

  return (
    <aside
      className={`sidebar${pinned ? ' pinned' : ''}${expanded ? ' expanded' : ''}`}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div className="brand">
        <div className="brandmark"><span>H</span></div>
        <div className="brandwords">HOME INTERIORS<span>WORLD · ADMIN</span></div>
        <button className={`pin${pinned ? ' active' : ''}`} onClick={() => setPinned(!pinned)} title={pinned ? 'Unpin sidebar' : 'Pin sidebar open'}>
          <Pin size={15} />
        </button>
      </div>
      <nav>
        {NAV.map((group) => (
          <div className="navgroup" key={group.section}>
            <div className="navlabel">{group.section}</div>
            {group.items.map((item) => {
              const superOnly = (item as any).superOnly;
              if (superOnly && role !== 'super_admin') return null;
              const badge = item.badgeKey ? badges[item.badgeKey] : undefined;
              return (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'navitem active' : 'navitem')}>
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                  {!!badge && <b>{badge}</b>}
                  {!!badge && <i className="dotbadge" />}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="sidebar-foot">
        <div className="avatar">{initials}</div>
        <div className="brandwords"><strong>{adminName}</strong><span>{role?.replace('_', ' ')}</span></div>
      </div>
    </aside>
  );
}
