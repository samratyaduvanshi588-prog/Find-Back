import React from 'react';
import { CheckCircle2, Clock3, ShieldCheck } from 'lucide-react';
import type { ItemStatus } from '../utils/findbackLogic';

export function FindBackLogo({
  size = 32,
  showWordmark = true,
  inverted = false,
}: {
  size?: number;
  showWordmark?: boolean;
  inverted?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Location Pin Silhouette */}
        <path
          d="M20 3C11.7157 3 5 9.71573 5 18C5 27.6 17.55 36.45 19.28 37.62C19.72 37.92 20.28 37.92 20.72 37.62C22.45 36.45 35 27.6 35 18C35 9.71573 28.2843 3 20 3Z"
          fill={inverted ? '#10B981' : '#0F172A'}
        />
        {/* Inner QR Module Frame */}
        <rect x="12" y="10" width="16" height="16" rx="2.5" fill="#FFFFFF" />
        {/* Top-left QR Finder */}
        <rect x="14" y="12" width="5" height="5" rx="0.8" fill={inverted ? '#0F172A' : '#059669'} />
        <rect x="15.5" y="13.5" width="2" height="2" fill="#FFFFFF" />
        {/* Top-right QR Finder */}
        <rect x="21" y="12" width="5" height="5" rx="0.8" fill="#0F172A" />
        <rect x="22.5" y="13.5" width="2" height="2" fill="#FFFFFF" />
        {/* Bottom-left QR Finder */}
        <rect x="14" y="19" width="5" height="5" rx="0.8" fill="#0F172A" />
        <rect x="15.5" y="20.5" width="2" height="2" fill="#FFFFFF" />
        {/* Bottom-right QR Matrix Dots */}
        <rect x="21" y="19" width="2.2" height="2.2" fill={inverted ? '#0F172A' : '#059669'} />
        <rect x="23.8" y="21.8" width="2.2" height="2.2" fill={inverted ? '#0F172A' : '#059669'} />
        <rect x="21" y="21.8" width="2.2" height="2.2" fill="#0F172A" />
      </svg>
      {showWordmark && (
        <span
          className={`font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 ${
            inverted ? 'text-white' : 'text-slate-900'
          }`}
        >
          FindBack
        </span>
      )}
    </span>
  );
}

export function StatusBadge({ status }: { status: ItemStatus }) {
  if (status === 'Recovered') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
        Recovered
      </span>
    );
  }
  if (status === 'Found Reported') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 whitespace-nowrap shrink-0">
        <Clock3 className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
        Found Reported
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
      <ShieldCheck className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
      Registered
    </span>
  );
}
