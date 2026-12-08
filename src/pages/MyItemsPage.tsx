import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Package,
  QrCode,
  ScanLine,
  Search,
  Trash2,
} from 'lucide-react';
import { StatusBadge } from '../components/FindBackLogo';
import { useFindBack } from '../context/FindBackContext';
import { ITEM_CATEGORIES, type ItemStatus } from '../utils/findbackLogic';

interface MyItemsPageProps {
  onNavigate: (path: string) => void;
}

export function MyItemsPage({ onNavigate }: MyItemsPageProps) {
  const { items, loading, markRecovered, deleteItem } = useFindBack();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ItemStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (q) {
        const hay = `${item.itemName} ${item.publicId} ${item.description} ${item.lastFoundLocation || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, search, statusFilter, categoryFilter]);

  const handleRecover = async (id: string, name: string) => {
    setBusyId(id);
    setFeedback(null);
    try {
      await markRecovered(id);
      setFeedback(`Marked "${name}" as recovered.`);
    } catch (err: unknown) {
      setFeedback(err instanceof Error ? err.message : 'Unable to mark recovered.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    setBusyId(id);
    setFeedback(null);
    try {
      await deleteItem(id);
      setFeedback(`Removed "${name}" from your registered list.`);
    } catch (err: unknown) {
      setFeedback(err instanceof Error ? err.message : 'Unable to remove item.');
    } finally {
      setBusyId(null);
    }
  };

  const statusTabs: Array<'All' | ItemStatus> = ['All', 'Registered', 'Found Reported', 'Recovered'];

  return (
    <div className="space-y-5">
      {/* Filters Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by item name, QR ID, or location..."
              aria-label="Search registered items"
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="tablist" aria-label="Filter by status">
              {statusTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === tab
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex items-center justify-between">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-medium text-emerald-800 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Items List */}
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="h-20 rounded-lg bg-slate-100" />
          <div className="h-20 rounded-lg bg-slate-100" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <Package className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900">
            {items.length === 0 ? 'No items registered yet' : 'No matching items found'}
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            {items.length === 0
              ? 'Register your backpack, calculator, or notebook to generate a protective QR code.'
              : 'Try clearing your search query or switching status filters.'}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('All');
                  setCategoryFilter('All');
                }}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700"
            >
              Register Item
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                {item.photoDataUrl ? (
                  <img
                    src={item.photoDataUrl}
                    alt={item.itemName}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0">
                    <QrCode className="h-6 w-6 text-slate-500" aria-hidden="true" />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {item.itemName}
                    </h3>
                    <StatusBadge status={item.status} />
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-700">{item.publicId}</span>
                    <span aria-hidden="true">·</span>
                    <span>Owner: {item.studentName}</span>
                  </div>

                  <p className="mt-2 text-sm text-slate-600 line-clamp-2">{item.description}</p>

                  {item.lastFoundLocation && (
                    <div className="mt-2.5 inline-flex flex-wrap items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs text-amber-900">
                      <MapPin className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                      <span>Found at: {item.lastFoundLocation}</span>
                      {item.lastReportedAt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {new Date(item.lastReportedAt).toLocaleString()}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate(`/qr/${item.publicId}`)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  View QR
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(`/report/${item.publicId}`)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                >
                  <ScanLine className="h-3.5 w-3.5" />
                  Simulate Scan
                </button>
                {item.status === 'Found Reported' && (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void handleRecover(item.id, item.itemName)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Recovered
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => void handleDelete(item.id, item.itemName)}
                  aria-label={`Delete ${item.itemName}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
