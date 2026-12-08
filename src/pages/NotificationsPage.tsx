import React, { useState } from 'react';
import { Bell, CheckCheck, CheckCircle2, Mail, MapPin, QrCode } from 'lucide-react';
import { StatusBadge } from '../components/FindBackLogo';
import { useFindBack } from '../context/FindBackContext';

interface NotificationsPageProps {
  onNavigate: (path: string) => void;
}

export function NotificationsPage({ onNavigate }: NotificationsPageProps) {
  const {
    mode,
    notifications,
    webhookConfigured,
    markNotificationRead,
    markAllNotificationsRead,
    markRecovered,
  } = useFindBack();
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleMarkRecovered = async (itemId: string) => {
    setBusyId(itemId);
    try {
      await markRecovered(itemId);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl">
      {/* Header & Webhook Status */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Mail className="h-4 w-4 text-emerald-700" />
            <span>
              {mode === 'demo'
                ? 'Notification Mode: In-App Alerts + Simulated Email (Demo)'
                : webhookConfigured
                  ? 'Notification Mode: In-App Alerts + Live n8n Email Webhook'
                  : 'Notification Mode: In-App Alerts + Simulated Email (No n8n Webhook Set)'}
            </span>
          </div>
          <p className="text-xs text-slate-600">
            {webhookConfigured && mode === 'cloud'
              ? 'An n8n webhook URL is configured on the server to deliver owner recovery emails.'
              : 'Configure N8N_WEBHOOK_URL on the server for real outbound email delivery; otherwise alerts are clearly labelled as simulated.'}
          </p>
        </div>

        {notifications.some((n) => !n.isRead) && (
          <button
            type="button"
            onClick={() => void markAllNotificationsRead()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <Bell className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            No notifications yet
          </h2>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Simulate scanning a QR code and submitting a found location to see instant owner notifications appear here.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/report')}
            className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700"
          >
            Simulate QR Scan
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <article
              key={notif.id}
              className={`rounded-xl border p-5 transition-colors ${
                notif.isRead
                  ? 'border-slate-200 bg-white'
                  : 'border-emerald-300 bg-emerald-50/35'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {notif.title}
                    </h3>
                    <StatusBadge status={notif.itemStatus} />
                    {!notif.isRead && (
                      <span className="text-xs font-semibold text-emerald-700">Unread</span>
                    )}
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">{notif.body}</p>

                  <div className="pt-1 flex flex-wrap items-center gap-2.5 text-xs text-slate-500 tabular-nums">
                    <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                      {notif.foundLocation}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(notif.createdAt).toLocaleString()}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {notif.deliveryChannel === 'n8n_webhook_email'
                        ? 'Email delivered via n8n webhook'
                        : 'Simulated email notification'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {notif.itemStatus === 'Found Reported' && (
                    <button
                      type="button"
                      disabled={busyId === notif.itemId}
                      onClick={() => void handleMarkRecovered(notif.itemId)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark as Recovered
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate(`/qr/${notif.itemPublicId}`)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    QR Tag
                  </button>
                  {!notif.isRead && (
                    <button
                      type="button"
                      onClick={() => void markNotificationRead(notif.id)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
