import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { FindBackLogo, StatusBadge } from '../components/FindBackLogo';
import { useFindBack } from '../context/FindBackContext';
import { validateFoundReport, type PublicItemView } from '../utils/findbackLogic';

interface PublicReportPageProps {
  publicId?: string;
  onNavigate: (path: string) => void;
}

export function PublicReportPage({ publicId, onNavigate }: PublicReportPageProps) {
  const { items, lookupPublicItem, submitFoundReport } = useFindBack();

  const [lookupId, setLookupId] = useState(publicId || '');
  const [publicItem, setPublicItem] = useState<PublicItemView | null>(null);
  const [loadingItem, setLoadingItem] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [foundLocation, setFoundLocation] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    foundLocation: string;
    createdAt: string;
    emailDeliveryStatus: 'sent' | 'simulated' | 'failed';
    source: 'demo' | 'cloud';
  } | null>(null);

  useEffect(() => {
    setLookupId(publicId || '');
    setSubmittedReceipt(null);
    setSubmitError(null);
    setFieldErrors({});
    setFoundLocation('');
    setMessage('');

    if (!publicId) {
      setPublicItem(null);
      setLookupError(null);
      return;
    }

    let cancelled = false;
    setLoadingItem(true);
    setLookupError(null);
    void lookupPublicItem(publicId).then((found) => {
      if (cancelled) return;
      setLoadingItem(false);
      if (!found) {
        setPublicItem(null);
        setLookupError('No registered item matches this QR code.');
      } else {
        setPublicItem(found);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [publicId, lookupPublicItem]);

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupId.trim();
    if (!cleaned) return;
    onNavigate(`/report/${encodeURIComponent(cleaned)}`);
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicItem) return;
    setSubmitError(null);

    const validation = validateFoundReport({ foundLocation, message });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    const result = await submitFoundReport(publicItem.publicId, foundLocation, message);
    setSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error || 'Could not submit found report.');
      return;
    }

    setPublicItem((prev) => (prev ? { ...prev, status: 'Found Reported' } : prev));
    setSubmittedReceipt({
      foundLocation: foundLocation.trim(),
      createdAt: result.createdAt || new Date().toISOString(),
      emailDeliveryStatus: result.emailDeliveryStatus || 'simulated',
      source: result.source || publicItem.source,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Minimal Public Finder Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md"
          >
            <FindBackLogo size={28} />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/dashboard')}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            Owner Dashboard
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 sm:py-10 space-y-6">
        {/* Direct QR Picker when opened at /report without ID */}
        {!publicId && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div>
              <h1 className="font-display text-xl font-bold text-slate-900">
                Simulate QR Scan / Public Finder Portal
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Select a registered item below to simulate scanning its QR sticker, or enter any FindBack QR ID. No finder login is required.
              </p>
            </div>

            <form onSubmit={handleLookupSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                placeholder="Enter QR Item ID (e.g., fb_KCC991CalcFX)"
                aria-label="QR Item ID"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 whitespace-nowrap"
              >
                Open Finder Page
              </button>
            </form>

            {items.length > 0 && (
              <div className="pt-3 border-t border-slate-200 space-y-2.5">
                <p className="text-xs font-medium text-slate-500">
                  Quick-scan registered items in current workspace:
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {items.map((it) => (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => onNavigate(`/report/${it.publicId}`)}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 text-left hover:bg-emerald-50/50 hover:border-emerald-300 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-sm font-semibold text-slate-900 truncate">
                          {it.itemName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {it.category} · <span className="font-mono">{it.publicId}</span>
                        </p>
                      </div>
                      <StatusBadge status={it.status} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Loading State */}
        {loadingItem && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm text-slate-600">Loading item details from QR token...</p>
          </div>
        )}

        {/* Lookup Error */}
        {!loadingItem && publicId && lookupError && (
          <div className="rounded-xl border border-rose-200 bg-white p-8 text-center space-y-3">
            <AlertCircle className="h-9 w-9 text-rose-600 mx-auto" />
            <h1 className="font-display text-lg font-semibold text-slate-900">
              QR Code Not Found
            </h1>
            <p className="text-sm text-slate-600">{lookupError}</p>
            <button
              type="button"
              onClick={() => onNavigate('/report')}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white"
            >
              Choose Another QR Tag
            </button>
          </div>
        )}

        {/* Public Item View + Reporting Form */}
        {!loadingItem && publicItem && (
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            {/* Item Summary Header (Zero PII) */}
            <div className="p-6 border-b border-slate-200 bg-slate-900 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                  <QrCode className="h-4 w-4" />
                  Verified FindBack Tag · {publicItem.category}
                </span>
                <StatusBadge status={publicItem.status} />
              </div>
              <h1 className="font-display text-2xl font-bold text-white">
                {publicItem.itemName}
              </h1>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                {publicItem.description}
              </p>
              {publicItem.photoDataUrl && (
                <img
                  src={publicItem.photoDataUrl}
                  alt={publicItem.itemName}
                  referrerPolicy="no-referrer"
                  className="mt-4 h-40 w-full max-w-xs rounded-lg object-cover border border-slate-700"
                />
              )}
            </div>

            {submittedReceipt ? (
              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Thank you — Found report submitted
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      The owner has received an in-app recovery alert and the item status is now <strong className="font-semibold text-slate-900">Found Reported</strong>.
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-800">
                    <MapPin className="h-4 w-4 text-emerald-700 shrink-0" />
                    <span className="font-medium">Reported Location:</span>
                    <span>{submittedReceipt.foundLocation}</span>
                  </div>
                  <p className="text-xs text-slate-500 tabular-nums">
                    Timestamp: {new Date(submittedReceipt.createdAt).toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-600 pt-1 border-t border-slate-200">
                    {submittedReceipt.emailDeliveryStatus === 'sent'
                      ? 'Email notification dispatched to the owner via configured n8n webhook.'
                      : submittedReceipt.emailDeliveryStatus === 'failed'
                        ? 'In-app notification recorded. Real email delivery failed because the configured n8n webhook did not respond.'
                        : 'Notification mode: Simulated email (no external n8n webhook configured; in-app owner notification is live).'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('/notifications')}
                    className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    View Owner Notification
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/dashboard')}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
                  >
                    Return to Dashboard
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => void handleReportSubmit(e)} noValidate className="p-6 sm:p-8 space-y-5">
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center gap-2 text-xs text-slate-600">
                  <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>No login required. Owner contact info stays hidden for privacy.</span>
                </div>

                {submitError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                    {submitError}
                  </div>
                )}

                <div>
                  <label htmlFor="foundLocation" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Found Location
                  </label>
                  <input
                    id="foundLocation"
                    name="foundLocation"
                    type="text"
                    value={foundLocation}
                    onChange={(e) => setFoundLocation(e.target.value)}
                    placeholder="e.g., Central Library, 2nd Floor or Block B Room 204"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                  {fieldErrors.foundLocation && (
                    <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.foundLocation}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="finderMessage" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Optional Message for the Owner
                  </label>
                  <textarea
                    id="finderMessage"
                    name="finderMessage"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="e.g., Left safely at the main reception security desk."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                  {fieldErrors.message && (
                    <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Notifying Owner...' : 'Report Found Item'}
                </button>
              </form>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
