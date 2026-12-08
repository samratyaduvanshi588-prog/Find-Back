import React, { useState } from 'react';
import { Award, Leaf, Lock, QrCode, Users } from 'lucide-react';
import { useFindBack } from '../context/FindBackContext';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { metrics } = useFindBack();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Project Hero Banner */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
            <p className="text-xs font-semibold text-emerald-700 mb-2">
              UN SDG 12 — Responsible Consumption and Production
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Scan. Notify. Recover.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Every semester, students lose scientific calculators, notebooks, ID cards, and backpacks across lecture halls and labs. When belongings cannot be returned to their owners, students buy replacements prematurely—increasing waste and cost. FindBack closes that gap with privacy-first QR tags.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 pt-5 border-t border-slate-200">
              <div>
                <p className="font-display text-2xl font-bold text-emerald-700 tabular-nums">
                  {metrics.recovered}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">Items recovered in active workspace</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                  ₹{metrics.estimatedSavingsInr.toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">Estimated replacement waste avoided</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-100 min-h-[240px]">
            {!imgFailed ? (
              <img
                src="/src/assets/images/sdg_recovery_items_1796718931878.jpg"
                alt="Recovered college essentials: navy backpack, engineering notebook, and scientific calculator"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-slate-900 text-white text-center">
                <Leaf className="h-10 w-10 text-emerald-400 mb-2" />
                <p className="font-display text-base font-semibold">SDG 12 Campus Reuse</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Academic Attribution & Architecture */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-900">
            <Users className="h-5 w-5 text-emerald-700" />
            <h3 className="font-display text-lg font-semibold">Project Team & Mentorship</h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            FindBack is a first-year B.Tech <strong className="font-semibold text-slate-900">Innovation and Design Thinking</strong> project created to solve everyday campus item loss without expensive GPS hardware or invasive tracking.
          </p>
          <dl className="space-y-3 pt-2 border-t border-slate-200 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Developed By</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">
                Samrat Yaduvanshi & Suhan Beg
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Institution</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">
                KCC Institute of Technology and Management
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Faculty Guide</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">
                Mr. Khemendra, Faculty of Electrical Engineering
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-900">
            <Award className="h-5 w-5 text-emerald-700" />
            <h3 className="font-display text-lg font-semibold">Privacy & Technical Design</h3>
          </div>
          <ul className="space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-2.5">
              <QrCode className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-slate-900">Zero-PII QR Payloads:</strong> Each QR tag encodes only a random token (<span className="font-mono text-xs">fb_...</span>), keeping student email addresses private.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Lock className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-slate-900">Server-Validated Reporting:</strong> Public submissions are validated and rate-limited against duplicate reports, with optional n8n webhook email automation.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Leaf className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-slate-900">Dual Demo & Cloud Modes:</strong> Runs offline/in-sandbox with 3 sample items for instant classroom demos, or persistently with Google Sign-In and PostgreSQL.
              </span>
            </li>
          </ul>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-emerald-700"
            >
              Register an Item Now
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
