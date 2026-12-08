import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  Printer,
  QrCode,
  ScanLine,
  ShieldCheck,
} from 'lucide-react';
import { FindBackLogo, StatusBadge } from '../components/FindBackLogo';
import { useFindBack } from '../context/FindBackContext';
import { buildPublicReportUrl } from '../utils/findbackLogic';

interface QrPreviewPageProps {
  selectedPublicId?: string;
  onNavigate: (path: string) => void;
}

export function QrPreviewPage({ selectedPublicId, onNavigate }: QrPreviewPageProps) {
  const { items } = useFindBack();
  const activeItem =
    items.find((it) => it.publicId === selectedPublicId) || items[0] || null;

  const [qrPngUrl, setQrPngUrl] = useState<string>('');
  const [qrSvgMarkup, setQrSvgMarkup] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const reportUrl = activeItem
    ? buildPublicReportUrl(window.location.origin, activeItem.publicId)
    : '';

  useEffect(() => {
    if (!reportUrl) {
      setQrPngUrl('');
      setQrSvgMarkup('');
      return;
    }

    let cancelled = false;
    void QRCode.toDataURL(reportUrl, {
      width: 480,
      margin: 2,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    }).then((url) => {
      if (!cancelled) setQrPngUrl(url);
    });

    void QRCode.toString(reportUrl, {
      type: 'svg',
      margin: 2,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    }).then((svg) => {
      if (!cancelled) setQrSvgMarkup(svg);
    });

    return () => {
      cancelled = true;
    };
  }, [reportUrl]);

  const handleDownloadPng = () => {
    if (!qrPngUrl || !activeItem) return;
    const a = document.createElement('a');
    a.href = qrPngUrl;
    a.download = `findback-${activeItem.publicId}.png`;
    a.click();
  };

  const handleDownloadSvg = () => {
    if (!qrSvgMarkup || !activeItem) return;
    const blob = new Blob([qrSvgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `findback-${activeItem.publicId}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyUrl = async () => {
    if (!reportUrl) return;
    try {
      await navigator.clipboard.writeText(reportUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  if (!activeItem) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center max-w-xl">
        <QrCode className="h-10 w-10 text-slate-400 mx-auto mb-3" />
        <h2 className="font-display text-lg font-semibold text-slate-900">
          No QR codes available yet
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Register an item first to generate its unique printable QR label.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/register')}
          className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Register Item
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Item Switcher */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3">
          <label htmlFor="qr-item-select" className="text-sm font-medium text-slate-700 whitespace-nowrap">
            Select Item:
          </label>
          <select
            id="qr-item-select"
            value={activeItem.publicId}
            onChange={(e) => onNavigate(`/qr/${e.target.value}`)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
          >
            {items.map((item) => (
              <option key={item.id} value={item.publicId}>
                {item.itemName} ({item.publicId})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => onNavigate(`/report/${activeItem.publicId}`)}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <ScanLine className="h-4 w-4" />
          Simulate QR Scan
        </button>
      </div>

      {/* Printable Tag + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Printable Sticker Card */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 text-center print-only-card">
          <div className="flex justify-center mb-4">
            <FindBackLogo size={28} />
          </div>

          <div className="mx-auto w-60 h-60 rounded-xl border border-slate-200 bg-white p-3 flex items-center justify-center">
            {qrPngUrl ? (
              <img
                src={qrPngUrl}
                alt={`QR code for ${activeItem.itemName}`}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-xs text-slate-400">Generating QR...</span>
            )}
          </div>

          <div className="mt-5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {activeItem.itemName}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {activeItem.category} · <span className="font-mono">{activeItem.publicId}</span>
            </p>
            <p className="mt-3 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
              Found this item? Scan to report its campus location — no login needed.
            </p>
          </div>
        </div>

        {/* Download, Print & Privacy Details */}
        <div className="lg:col-span-7 space-y-5 no-print">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  QR Code Actions & Tag Export
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Download high-resolution stickers or print directly onto adhesive labels.
                </p>
              </div>
              <StatusBadge status={activeItem.status} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={!qrPngUrl}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                Download PNG
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                disabled={!qrSvgMarkup}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                Download SVG
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                <Printer className="h-4 w-4" />
                Print Tag
              </button>
            </div>

            <div className="pt-2 border-t border-slate-200 space-y-2">
              <p className="text-xs font-medium text-slate-700">Encoded Public Reporting URL</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-800 truncate">
                  {reportUrl}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 shrink-0"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-950 space-y-1">
                <p className="font-semibold">Zero-PII QR Payload Verified</p>
                <p className="leading-relaxed">
                  This QR code encodes only the public random identifier (<span className="font-mono">{activeItem.publicId}</span>). Owner name, email address, and phone number are never stored inside the QR code or exposed on the public reporting screen.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
