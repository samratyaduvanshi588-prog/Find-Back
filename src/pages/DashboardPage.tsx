import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  MapPin,
  Package,
  QrCode,
  RotateCcw,
  ScanLine,
} from 'lucide-react';
import { StatusBadge } from '../components/FindBackLogo';
import { useFindBack } from '../context/FindBackContext';

interface DashboardPageProps {
  onNavigate: (path: string) => void;
}

function formatShortTime(iso: string | null) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const {
    mode,
    items,
    notifications,
    metrics,
    loading,
    dataError,
    markRecovered,
    resetDemoData,
    signInWithGoogle,
  } = useFindBack();
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const handleMarkRecovered = async (itemId: string, itemName: string) => {
    setBusyItemId(itemId);
    setActionMessage(null);
    try {
      await markRecovered(itemId);
      setActionMessage(`Marked "${itemName}" as recovered.`);
    } catch (err: unknown) {
      setActionMessage(err instanceof Error ? err.message : 'Unable to update item status.');
    } finally {
      setBusyItemId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Distinction Banner */}
      {mode === 'demo' ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-900">
              <span>Demo Mode Active</span>
              <span aria-hidden="true">·</span>
              <span>Local Browser Sandbox</span>
              <span aria-hidden="true">·</span>
              <span>3 Sample Items Loaded</span>
            </div>
            <p className="text-sm text-amber-950/80">
              Demonstrate the full recovery flow on one laptop using <strong className="font-semibold">Simulate QR Scan</strong>, or sign in with Google to save real items in PostgreSQL.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const target = items[0];
                onNavigate(target ? `/report/${target.publicId}` : '/report');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <ScanLine className="h-3.5 w-3.5" />
              Simulate QR Scan
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs font-medium text-amber-900 hover:bg-amber-100/60 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo
            </button>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              Use Cloud Account
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-emerald-900">
              Campus Cloud Account · Persistent PostgreSQL Storage
            </p>
            <p className="text-sm text-emerald-950/80 mt-0.5">
              Items registered here generate live QR codes that any finder can scan from a mobile device.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/register')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
          >
            Register New Item
          </button>
        </div>
      )}

      {dataError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {dataError}
        </div>
      )}

      {actionMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex items-center justify-between">
          <span>{actionMessage}</span>
          <button
            type="button"
            onClick={() => setActionMessage(null)}
            className="text-xs font-medium text-emerald-800 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Summary Grid */}
      <section aria-label="Dashboard statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Registered Items</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {loading ? '—' : metrics.totalRegistered}
          </p>
          <p className="mt-1 text-xs text-slate-500">Protected with unique QR tags</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Found Reported</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-amber-700 tabular-nums">
            {loading ? '—' : metrics.foundReported}
          </p>
          <p className="mt-1 text-xs text-slate-500">Awaiting owner pickup</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Items Recovered</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums">
            {loading ? '—' : metrics.recovered}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.recoveryRatePercent}% recovery completion
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">SDG 12 Value Retained</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            ₹{loading ? '—' : metrics.estimatedSavingsInr.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500">Estimated replacement avoided</p>
        </div>
      </section>

      {/* Main Two-Column Operational View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Registered Items List */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Registered Belongings
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Quick-launch QR previews or simulate a finder scan for any item
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/items')}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
            >
              Manage all
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="p-5 space-y-3">
              <div className="h-14 rounded-lg bg-slate-100" />
              <div className="h-14 rounded-lg bg-slate-100" />
              <div className="h-14 rounded-lg bg-slate-100" />
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center">
              <Package className="h-9 w-9 text-slate-400 mx-auto mb-3" />
              <p className="font-display text-sm font-semibold text-slate-900">
                No registered items yet
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Register your first campus belonging to generate a scannable FindBack QR label.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/register')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700"
              >
                Register First Item
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {items.slice(0, 5).map((item) => (
                <div key={item.id} className="p-4 sm:px-5 hover:bg-slate-50/70 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-semibold text-slate-900">
                        {item.itemName}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{item.publicId}</span>
                      </div>
                      {item.lastFoundLocation && (
                        <p className="mt-1.5 text-xs text-amber-800 font-medium inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span>{item.lastFoundLocation}</span>
                        </p>
                      )}
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/qr/${item.publicId}`)}
                      aria-label={`View QR code for ${item.itemName}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      View QR
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/report/${item.publicId}`)}
                      aria-label={`Simulate QR scan for ${item.itemName}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                    >
                      <ScanLine className="h-3.5 w-3.5" />
                      Simulate Scan
                    </button>
                    {item.status === 'Found Reported' && (
                      <button
                        type="button"
                        disabled={busyItemId === item.id}
                        onClick={() => void handleMarkRecovered(item.id, item.itemName)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Recovered
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Recovery Notifications */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Recent Notifications
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Live in-app alerts & delivery status
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/notifications')}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="p-5 space-y-3">
              <div className="h-16 rounded-lg bg-slate-100" />
              <div className="h-16 rounded-lg bg-slate-100" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="h-9 w-9 text-slate-400 mx-auto mb-3" />
              <p className="font-display text-sm font-semibold text-slate-900">
                No recovery alerts yet
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                When someone scans a QR tag and submits a location, the alert will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {notifications.slice(0, 4).map((notif) => (
                <div
                  key={notif.id}
                  className={`p-4 sm:px-5 ${notif.isRead ? 'bg-white' : 'bg-emerald-50/40'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-slate-900">
                        {notif.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">{notif.body}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                        <span>{formatShortTime(notif.createdAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {notif.deliveryChannel === 'n8n_webhook_email'
                            ? 'Email sent via n8n'
                            : 'Simulated email (demo)'}
                        </span>
                      </div>
                    </div>
                    <StatusBadge status={notif.itemStatus} />
                  </div>
                  {notif.itemStatus === 'Found Reported' && (
                    <div className="mt-3">
                      <button
                        type="button"
                        disabled={busyItemId === notif.itemId}
                        onClick={() => void handleMarkRecovered(notif.itemId, notif.itemName)}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark as Recovered
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
