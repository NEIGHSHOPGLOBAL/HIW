import React from 'react';
import StatusPill from '../components/StatusPill';

export type ColumnDef = {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (row: any) => React.ReactNode;
};

export type FilterDef = {
  key: string;
  label: string;
  options: { value: string; label: string }[];
};

export type ModuleConfig = {
  key: string;
  title: string;
  subtitle: string;
  endpoint: string;
  columns: ColumnDef[];
  filters?: FilterDef[];
  searchPlaceholder: string;
  defaultSort: string;
  hasDetail?: boolean;
  thumbnailKey?: string;
};

function formatBytes(bytes: number) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function timeAgo(iso: string) {
  if (!iso) return '—';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export { formatBytes, timeAgo };

const ROOM_TYPES = ['living', 'bedroom', 'kitchen', 'office', 'bathroom', 'dining', 'outdoor', 'other'];
const STYLE_IDS = ['modern', 'minimal', 'luxury', 'industrial', 'scandinavian', 'bohemian', 'traditional', 'contemporary'];
const CITIES = ['Mumbai', 'Delhi', 'Bengaluru', 'Kochi', 'Pune', 'Jaipur', 'Hyderabad', 'Chennai', 'Ahmedabad', 'Kolkata', 'Chandigarh', 'Indore'];
const SPECIALIZATIONS = ['Residential', 'Commercial', 'Modular Kitchen', 'Full-home Turnkey', 'Luxury Villas', 'Office Interiors'];
const PRODUCT_CATEGORIES = [
  'sofa', 'coffee_table', 'accent_chair', 'floor_lamp', 'area_rug', 'wall_art', 'indoor_plant', 'tv_unit',
  'dining_table', 'dining_chair', 'bed_frame', 'wardrobe', 'bookshelf', 'pendant_light', 'kitchen_island',
  'bar_stool', 'curtain', 'mirror', 'outdoor_seating', 'storage_ottoman',
];

const opts = (values: string[]) => values.map((v) => ({ value: v, label: v.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) }));

export const moduleConfigs: Record<string, ModuleConfig> = {
  'design-jobs': {
    key: 'design-jobs',
    title: 'Design Jobs',
    subtitle: 'Operational visibility into the AI generation pipeline.',
    endpoint: '/design-jobs',
    searchPlaceholder: 'Search by job id, room, style…',
    defaultSort: '-createdAt',
    hasDetail: true,
    columns: [
      { key: 'id', label: 'Job', sortable: false, render: (r) => (
        <div className="rowname"><div><strong>{r.roomType} · {r.styleId}</strong><small>{r.id}</small></div></div>
      ) },
      { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusPill value={r.status} /> },
      { key: 'progress', label: 'Progress', sortable: true, render: (r) => `${r.progress}%` },
      { key: 'designCount', label: 'Designs' },
      { key: 'createdAt', label: 'Created', sortable: true, render: (r) => timeAgo(r.createdAt) },
    ],
    filters: [
      { key: 'status', label: 'Status', options: opts(['queued', 'processing', 'completed', 'failed']) },
      { key: 'roomType', label: 'Room', options: opts(ROOM_TYPES) },
      { key: 'styleId', label: 'Style', options: opts(STYLE_IDS) },
      { key: 'hasError', label: 'Errors', options: [{ value: 'true', label: 'Has error' }] },
    ],
  },
  designs: {
    key: 'designs',
    title: 'Designs',
    subtitle: 'Browse and moderate individual generated concepts.',
    endpoint: '/designs',
    searchPlaceholder: 'Search by title, badge, job id…',
    defaultSort: '-createdAt',
    hasDetail: true,
    thumbnailKey: 'imageUrl',
    columns: [
      { key: 'title', label: 'Design', render: (r) => (
        <div className="rowname">
          <img className="thumb" src={r.imageUrl} alt="" />
          <div><strong>{r.title}</strong><small>{r.id}</small></div>
        </div>
      ) },
      { key: 'badge', label: 'Badge' },
      { key: 'designJobId', label: 'Job' },
      { key: 'matchedCount', label: 'Matched', render: (r) => `${r.matchedCount} matched / ${r.unmatchedCount} unmatched` },
      { key: 'createdAt', label: 'Created', sortable: true, render: (r) => timeAgo(r.createdAt) },
    ],
  },
  assets: {
    key: 'assets',
    title: 'Assets',
    subtitle: 'Storage housekeeping for uploaded room photos and maps.',
    endpoint: '/assets',
    searchPlaceholder: 'Search by asset id…',
    defaultSort: '-createdAt',
    thumbnailKey: 'url',
    columns: [
      { key: 'id', label: 'Asset', render: (r) => (
        <div className="rowname">
          <img className="thumb" src={r.url} alt="" />
          <div><strong>{r.type.replace('_', ' ')}</strong><small>{r.id}</small></div>
        </div>
      ) },
      { key: 'mimeType', label: 'Type' },
      { key: 'width', label: 'Dimensions', render: (r) => `${r.width}×${r.height}` },
      { key: 'bytes', label: 'Size', sortable: true, render: (r) => formatBytes(r.bytes) },
      { key: 'createdAt', label: 'Uploaded', sortable: true, render: (r) => timeAgo(r.createdAt) },
    ],
    filters: [
      { key: 'type', label: 'Type', options: opts(['room_photo', 'room_map', 'reference']) },
      { key: 'orphaned', label: 'Orphaned', options: [{ value: 'true', label: 'Orphaned only' }] },
    ],
  },
  professionals: {
    key: 'professionals',
    title: 'Professionals',
    subtitle: 'The moderation queue for designers and firms listed on the platform.',
    endpoint: '/professionals',
    searchPlaceholder: 'Search by name, company, email…',
    defaultSort: '-createdAt',
    hasDetail: true,
    columns: [
      { key: 'name', label: 'Name', render: (r) => (
        <div className="rowname"><div><strong>{r.name}</strong><small>{r.companyName}</small></div></div>
      ) },
      { key: 'specialization', label: 'Specialization' },
      { key: 'city', label: 'City', sortable: true },
      { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusPill value={r.status} /> },
      { key: 'planTier', label: 'Plan', sortable: true },
      { key: 'leadCount', label: 'Leads' },
      { key: 'createdAt', label: 'Joined', sortable: true, render: (r) => timeAgo(r.createdAt) },
    ],
    filters: [
      { key: 'status', label: 'Status', options: opts(['pending', 'approved', 'rejected', 'suspended']) },
      { key: 'planTier', label: 'Plan', options: opts(['free', 'pro', 'premium']) },
      { key: 'city', label: 'City', options: opts(CITIES) },
      { key: 'specialization', label: 'Specialization', options: opts(SPECIALIZATIONS) },
    ],
  },
  leads: {
    key: 'leads',
    title: 'Leads',
    subtitle: 'Oversight of the matching pipeline between studio users and professionals.',
    endpoint: '/leads',
    searchPlaceholder: 'Search by name, email, phone…',
    defaultSort: '-createdAt',
    hasDetail: true,
    columns: [
      { key: 'name', label: 'Lead', render: (r) => (
        <div className="rowname"><div><strong>{r.name}</strong><small>{r.email}</small></div></div>
      ) },
      { key: 'source', label: 'Source' },
      { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusPill value={r.status} /> },
      { key: 'professionalName', label: 'Assigned to', render: (r) => r.professionalName || <span style={{ color: 'var(--muted)' }}>Unassigned</span> },
      { key: 'createdAt', label: 'Created', sortable: true, render: (r) => timeAgo(r.createdAt) },
    ],
    filters: [
      { key: 'source', label: 'Source', options: opts(['studio_opt_in', 'profile_inquiry']) },
      { key: 'status', label: 'Status', options: opts(['new', 'contacted', 'in_discussion', 'shortlisted', 'won', 'closed', 'archived']) },
      { key: 'assigned', label: 'Assignment', options: [{ value: 'true', label: 'Assigned' }, { value: 'false', label: 'Unassigned' }] },
    ],
  },
  products: {
    key: 'products',
    title: 'Products',
    subtitle: 'The "Shop the Look" catalog behind every AI-generated shopping list.',
    endpoint: '/furniture-products',
    searchPlaceholder: 'Search by name, category, material…',
    defaultSort: 'name',
    hasDetail: true,
    thumbnailKey: 'imageUrl',
    columns: [
      { key: 'name', label: 'Product', render: (r) => (
        <div className="rowname">
          <img className="thumb" src={r.imageUrl || r.image_url} alt="" />
          <div><strong>{r.name}</strong><small>{r.material || 'Material not specified'}</small></div>
        </div>
      ) },
      { key: 'category', label: 'Category', sortable: true },
      { key: 'price', label: 'Price', sortable: true, render: (r) => r.price ? `₹${Number(r.price).toLocaleString('en-IN')}` : '—' },
      { key: 'merchant', label: 'Merchant' },
      { key: 'isActive', label: 'Status', render: (r) => <StatusPill value={r.isActive ? 'active' : 'inactive'} /> },
    ],
    filters: [
      { key: 'category', label: 'Category', options: opts(['sofas', 'sofa-sets', 'carpets', 'clocks', 'floor-lamps']) },
      { key: 'isActive', label: 'Status', options: [{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }] },
    ],
  },
  users: {
    key: 'users',
    title: 'Users',
    subtitle: 'Registered customer accounts.',
    endpoint: '/users',
    searchPlaceholder: 'Search by name or email…',
    defaultSort: 'id',
    hasDetail: true,
    columns: [
      { key: 'name', label: 'Name', render: (r) => (
        <div className="rowname"><div><strong>{r.name}</strong><small>{r.email}</small></div></div>
      ) },
      { key: 'id', label: 'ID' },
      { key: 'createdAt', label: 'Joined', render: (r) => timeAgo(r.createdAt) },
    ],
  },
  'audit-log': {
    key: 'audit-log',
    title: 'Audit Log',
    subtitle: 'Accountability for every mutating admin action. Super admin only.',
    endpoint: '/audit-log',
    searchPlaceholder: '',
    defaultSort: '-createdAt',
    columns: [
      { key: 'createdAt', label: 'Time', sortable: true, render: (r) => new Date(r.createdAt).toLocaleString() },
      { key: 'adminName', label: 'Admin' },
      { key: 'action', label: 'Action' },
      { key: 'entityType', label: 'Entity', render: (r) => `${r.entityType} #${r.entityId}` },
    ],
    filters: [
      { key: 'entityType', label: 'Entity', options: opts(['design_job', 'design', 'asset', 'professional', 'lead', 'product', 'user', 'settings']) },
    ],
  },
};

export { CITIES, SPECIALIZATIONS, PRODUCT_CATEGORIES, ROOM_TYPES, STYLE_IDS };
