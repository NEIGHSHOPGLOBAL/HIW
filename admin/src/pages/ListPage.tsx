import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Search, SlidersHorizontal, Download, ChevronUp, ChevronDown,
  SearchX, Loader2, Trash2, RotateCcw, Sparkles, Globe,
} from 'lucide-react';
import api, { buildQuery } from '../api';
import { moduleConfigs } from '../config/modules';
import ConfirmModal from '../components/ConfirmModal';
import { useToast } from '../components/Toast';
import { useAuth, canModerate, isSuperAdmin } from '../auth';

const PER_PAGE = 25;
const FURNITURE_CATEGORIES = ['sofas', 'sofa-sets', 'carpets', 'clocks', 'floor-lamps'];
const IMPORTED_CATEGORY_COUNTS: Record<string, number> = { sofas: 21, 'sofa-sets': 15, carpets: 14, clocks: 18, 'floor-lamps': 17 };

export default function ListPage({ moduleKey: moduleKeyProp }: { moduleKey?: string }) {
  const params = useParams();
  const moduleKey = moduleKeyProp || params.moduleKey || '';
  const config = moduleConfigs[moduleKey];
  const navigate = useNavigate();
  const toast = useToast();
  const { admin } = useAuth();

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState(config?.defaultSort || '');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [meta, setMeta] = useState<{ total: number; totalPages: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState<any>(null);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [bulkUrls, setBulkUrls] = useState('');
  const [bulkImporting, setBulkImporting] = useState(false);

  useEffect(() => {
    setPage(1);
    setSort(config?.defaultSort || '');
    setSearch('');
    setFilters({});
    setSelected([]);
  }, [moduleKey]);

  const load = useCallback(async () => {
    if (!config) return;
    setLoading(true);
    try {
      const qs = buildQuery({ page, perPage: PER_PAGE, sort, search, ...filters });
      const res = await api.get(`${config.endpoint}${qs}`);
      setRows(res.data);
      setMeta(res.meta);
    } catch (err: any) {
      toast.show(err.message || 'Failed to load', 'error');
    } finally {
      setLoading(false);
    }
  }, [config, page, sort, search, filters]);

  useEffect(() => { load(); }, [load]);

  if (!config) return <div className="placeholder"><h2>Not found</h2></div>;

  const toggleSort = (key: string) => {
    const current = sort.replace(/^-/, '');
    if (current === key) setSort(sort.startsWith('-') ? key : `-${key}`);
    else setSort(key);
  };

  const activeFilterChips = Object.entries(filters).filter(([, v]) => v);

  const exportCsv = () => {
    if (!rows.length) return;
    const headers = config.columns.map((c) => c.key);
    const csvRows = [headers.join(','), ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(','))];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.key}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.show(`Exported ${rows.length} rows to CSV`);
  };

  const canDelete = isSuperAdmin(admin?.role) && ['design-jobs', 'designs', 'assets', 'professionals', 'users'].includes(moduleKey);
  const canRetry = canModerate(admin?.role) && moduleKey === 'design-jobs';

  const doDelete = async (row: any) => {
    try {
      await api.delete(`${config.endpoint}/${row.id}`);
      toast.show('Deleted');
      setConfirmDelete(null);
      load();
    } catch (err: any) {
      toast.show(err.message, 'error');
    }
  };

  const doRetry = async (row: any) => {
    try {
      await api.post(`${config.endpoint}/${row.id}/retry`);
      toast.show('Job re-queued for processing');
      load();
    } catch (err: any) {
      toast.show(err.message, 'error');
    }
  };

  const cleanupOrphaned = async () => {
    try {
      const res = await api.post('/assets/cleanup-orphaned', { olderThanDays: 30 });
      toast.show(`Deleted ${res.data.deletedCount} orphaned asset${res.data.deletedCount === 1 ? '' : 's'} older than 30 days`);
      load();
    } catch (err: any) {
      toast.show(err.message, 'error');
    }
  };

  const scrapeFurnitureUrl = async () => {
    const url = window.prompt('Paste a furniture product URL to import');
    if (!url) return;
    try {
      const res = await api.post('/furniture-products/scrape', { url, save: true });
      toast.show(`Imported “${res.data?.name || 'product'}” into furniture_products`);
      if (moduleKey === 'products') load();
    } catch (err: any) {
      toast.show(err.message || 'Could not scrape that URL', 'error');
    }
  };

  const scrapeFurnitureUrls = async () => {
    const urls = bulkUrls.split(/[\n,]+/).map((url) => url.trim()).filter(Boolean);
    if (!urls.length) return toast.show('Paste at least one URL', 'error');
    setBulkImporting(true);
    let imported = 0; const failures: string[] = [];
    for (const url of urls) {
      try { await api.post('/furniture-products/scrape', { url, save: true }); imported += 1; }
      catch (err: any) { failures.push(err.message || url); }
    }
    setBulkImporting(false); setBulkImportOpen(false); setBulkUrls('');
    toast.show(`${imported} of ${urls.length} product${urls.length === 1 ? '' : 's'} imported${failures.length ? ` · ${failures.length} failed` : ''}`, failures.length ? 'error' : 'success');
    load();
  };

  const scrapeFurnitureCategory = async () => {
    const url = window.prompt('Paste a category or collection URL');
    if (!url) return;
    try {
      const res = await api.post('/furniture-products/scrape-category', { url, limit: 20 });
      toast.show(`Found ${res.data.found} product links · imported ${res.data.imported.length}${res.data.failed.length ? ` · ${res.data.failed.length} failed` : ''}`, res.data.failed.length ? 'error' : 'success');
      load();
    } catch (err: any) { toast.show(err.message || 'Could not scrape category URL', 'error'); }
  };

  const bulkApprove = async () => {
    try {
      await Promise.all(selected.map((id) => api.patch(`/professionals/${id}/status`, { status: 'approved' })));
      toast.show(`Approved ${selected.length} professionals`);
      setSelected([]);
      load();
    } catch (err: any) {
      toast.show(err.message, 'error');
    }
  };

  return (
    <div className="listwrap">
      {moduleKey === 'products' && (
        <div className="category-strip">
          {FURNITURE_CATEGORIES.map((category) => (
            <button key={category} className={filters.category === category ? 'category-card selected' : 'category-card'} onClick={() => { setPage(1); setFilters((p) => ({ ...p, category: p.category === category ? '' : category })); }}>
              <strong>{category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</strong>
              <span>{IMPORTED_CATEGORY_COUNTS[category] ? `${IMPORTED_CATEGORY_COUNTS[category]} imported` : 'No products yet'}</span>
            </button>
          ))}
        </div>
      )}
      <div className="filters">
        {config.filters?.map((f) => (
          <select key={f.key} value={filters[f.key] || ''} onChange={(e) => { setPage(1); setFilters((p) => ({ ...p, [f.key]: e.target.value })); }}>
            <option value="">{f.label}: All</option>
            {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ))}
        {config.searchPlaceholder && (
          <div className="filter-search">
            <Search size={16} />
            <input placeholder={config.searchPlaceholder} value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} />
          </div>
        )}
        <button className="filter-button" onClick={() => toast.show('All filters are already shown above for this module')}>
          <SlidersHorizontal size={16} /> Filters
        </button>
        <span className="result-count">{meta ? `${meta.total} result${meta.total === 1 ? '' : 's'}` : ''}</span>
      </div>

      {activeFilterChips.length > 0 && (
        <div className="chips">
          {activeFilterChips.map(([k, v]) => (
            <span className="chip" key={k}>
              {k}: {v}
              <button onClick={() => setFilters((p) => { const n = { ...p }; delete n[k]; return n; })}>×</button>
            </span>
          ))}
        </div>
      )}

      <div className="panel table-panel">
        <table>
          <thead>
            <tr>
              <th className="check">
                <input
                  type="checkbox"
                  checked={rows.length > 0 && selected.length === rows.length}
                  onChange={(e) => setSelected(e.target.checked ? rows.map((r) => String(r.id)) : [])}
                />
              </th>
              {config.columns.map((col) => (
                <th key={col.key} className={col.sortable ? `sortable${sort.replace('-', '') === col.key ? ' active' : ''}` : ''}>
                  {col.sortable ? (
                    <button onClick={() => toggleSort(col.key)}>
                      {col.label}
                      {sort.replace('-', '') === col.key ? (sort.startsWith('-') ? <ChevronDown size={12} /> : <ChevronUp size={12} />) : null}
                    </button>
                  ) : col.label}
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={config.columns.length + 2}><div className="loading-row"><Loader2 size={16} className="spin" /> Loading…</div></td></tr>
            )}
            {!loading && rows.map((row) => (
              <tr key={row.id} onClick={() => config.hasDetail && navigate(`/${moduleKey}/${row.id}`)}>
                <td className="check" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selected.includes(String(row.id))}
                    onChange={(e) => setSelected(e.target.checked ? [...selected, String(row.id)] : selected.filter((x) => x !== String(row.id)))}
                  />
                </td>
                {config.columns.map((col) => (
                  <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                ))}
                <td onClick={(e) => e.stopPropagation()}>
                  <div className="row-actions">
                    {config.hasDetail && <button className="link" onClick={() => navigate(`/${moduleKey}/${row.id}`)}>View</button>}
                    {canRetry && row.status === 'failed' && (
                      <button className="iconbtn tiny" title="Retry" onClick={() => doRetry(row)}><RotateCcw size={14} /></button>
                    )}
                    {canDelete && (
                      <button className="iconbtn tiny" title="Delete" onClick={() => setConfirmDelete(row)}><Trash2 size={14} /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!loading && rows.length === 0 && (
          <div className="empty">
            <SearchX />
            <strong>No results found</strong>
            <span>Try changing your filters or search term.</span>
          </div>
        )}

        {meta && (
          <div className="table-footer">
            <span>Showing <b>{rows.length ? (page - 1) * PER_PAGE + 1 : 0}–{(page - 1) * PER_PAGE + rows.length}</b> of <b>{meta.total}</b></span>
            <div className="pagination">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>‹</button>
              {Array.from({ length: Math.min(meta.totalPages, 7) }, (_, i) => i + 1).map((p) => (
                <button key={p} className={p === page ? 'current' : ''} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>›</button>
            </div>
          </div>
        )}
      </div>

      {selected.length > 0 && (
        <div className="bulk">
          <strong>{selected.length} selected</strong>
          {moduleKey === 'professionals' && canModerate(admin?.role) && (
            <button onClick={bulkApprove}><Sparkles size={13} /> Approve</button>
          )}
          <button onClick={exportCsv}><Download size={13} /> Export</button>
          <button onClick={() => setSelected([])}>Clear</button>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
        {moduleKey === 'products' && canModerate(admin?.role) && (
          <><button className="button ghost" onClick={scrapeFurnitureCategory}><Globe size={14} /> Import category URL</button><button className="button ghost" onClick={() => setBulkImportOpen(true)}><Globe size={14} /> Import multiple URLs</button><button className="button ghost" onClick={scrapeFurnitureUrl}>Import one URL</button></>
        )}
        {moduleKey === 'assets' && isSuperAdmin(admin?.role) && (
          <button className="button ghost" onClick={cleanupOrphaned}><Trash2 size={14} /> Clean up orphaned (30d+)</button>
        )}
        <button className="button ghost" onClick={exportCsv}><Download size={14} /> Export CSV</button>
      </div>

      {confirmDelete && (
        <ConfirmModal
          title={`Delete this ${config.title.toLowerCase().replace(/s$/, '')}?`}
          message="This action is permanent and cannot be undone."
          onConfirm={() => doDelete(confirmDelete)}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
      {bulkImportOpen && (
        <div className="modal-overlay" onClick={() => !bulkImporting && setBulkImportOpen(false)}>
          <div className="modal bulk-import-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Import multiple furniture products</h3>
            <p>Paste one product URL per line. Comma-separated URLs are also supported.</p>
            <textarea className="bulk-url-input" autoFocus value={bulkUrls} onChange={(e) => setBulkUrls(e.target.value)} placeholder="https://www.pepperfry.com/product/...\nhttps://www.pepperfry.com/product/..." disabled={bulkImporting} />
            <div className="modal-actions"><button className="button ghost" onClick={() => setBulkImportOpen(false)} disabled={bulkImporting}>Cancel</button><button className="button primary" onClick={scrapeFurnitureUrls} disabled={bulkImporting}>{bulkImporting ? 'Importing…' : 'Import URLs'}</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
