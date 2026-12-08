import React, { useState } from 'react';
import { ArrowRight, Leaf, Lock, QrCode, ScanLine } from 'lucide-react';
import { FindBackLogo } from '../components/FindBackLogo';
import { useFindBack } from '../context/FindBackContext';

interface LandingPageProps {
  onNavigate: (path: string) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const { user, signInWithGoogle, setMode } = useFindBack();
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleEnterDemo = () => {
    setMode('demo');
    onNavigate('/dashboard');
  };

  const handleSignInAndOpen = async () => {
    await signInWithGoogle();
    onNavigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md"
          >
            <FindBackLogo size={30} />
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Main navigation">
            <a
              href="#how-it-works"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <button
              type="button"
              onClick={handleEnterDemo}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Student Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/report')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Report Found
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              About & SDG 12
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleEnterDemo}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Open Demo Workspace
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Split */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-emerald-700 tracking-wide mb-3">
                Scan. Notify. Recover. · KCC Institute of Technology and Management
              </p>
              <h1
                className="font-display font-bold text-slate-900 tracking-tight leading-[1.08] mb-5"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)', textWrap: 'balance' }}
              >
                Recover lost campus belongings in one scan.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                Attach a privacy-safe QR tag to calculators, backpacks, and notebooks. Anyone who finds a misplaced item scans the code, submits its location without creating an account, and alerts you immediately.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleEnterDemo}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Enter Interactive Demo
                  <ArrowRight className="h-4 w-4" />
                </button>
                {user ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('/dashboard')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    Open My Cloud Account
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleSignInAndOpen()}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    Sign in with Google
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-xl border border-slate-200 bg-slate-100 overflow-hidden relative">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_campus_essentials_1796718927407.jpg"
                    alt="Campus backpack, scientific calculator, and engineering notebook tagged with a FindBack QR sticker"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-slate-900 text-white text-center">
                    <QrCode className="h-14 w-14 text-emerald-400 mb-3" />
                    <p className="font-display text-lg font-semibold">Privacy-Safe Campus QR Tagging</p>
                    <p className="text-sm text-slate-300 mt-1 max-w-xs">
                      Every registered item receives an unpredictable public token and printable QR label.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column summary strip directly below hero */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl bg-slate-50/70 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            <div className="p-5">
              <p className="font-display text-sm font-semibold text-slate-900">Unpredictable QR IDs</p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Public URLs encode only a random token—never email addresses or phone numbers.
              </p>
            </div>
            <div className="p-5">
              <p className="font-display text-sm font-semibold text-slate-900">Zero Finder Login</p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Finders report a campus location in under 20 seconds on any mobile browser.
              </p>
            </div>
            <div className="p-5">
              <p className="font-display text-sm font-semibold text-slate-900">Live Recovery Tracking</p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Track Registered, Found Reported, and Recovered states with optional n8n alerts.
              </p>
            </div>
            <div className="p-5">
              <p className="font-display text-sm font-semibold text-slate-900">SDG 12 Campus Reuse</p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Reduces unnecessary replacement of electronics, bags, and academic materials.
              </p>
            </div>
          </div>
        </section>

        {/* Mechanism Section */}
        <section id="how-it-works" className="border-t border-slate-200 bg-slate-50/60 py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                How FindBack returns lost items faster
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                Built for a three-step campus recovery workflow you can demonstrate end to end in two minutes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">01</span>
                  <QrCode className="h-5 w-5 text-slate-700" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Register & Print QR Tag
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Enter item details once to generate a unique token and downloadable PNG or SVG QR label for your calculator, backpack, or notebook.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">02</span>
                  <ScanLine className="h-5 w-5 text-slate-700" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Scan & Submit Location
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  The finder scans the QR code, sees only the item description and category, enters where they left it, and submits with zero sign-up.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">03</span>
                  <Lock className="h-5 w-5 text-slate-700" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Alert Owner & Mark Recovered
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  FindBack logs an instant dashboard alert (plus optional n8n email webhook) and updates item status once you collect it.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Academic & SDG 12 Proof Strip */}
        <section className="border-t border-slate-200 py-12 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 mb-2">
                <Leaf className="h-4 w-4" aria-hidden="true" />
                <span>SDG 12 — Responsible Consumption and Production</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                First-Year B.Tech Innovation & Design Thinking Project
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Developed by <strong className="font-semibold text-slate-900">Samrat Yaduvanshi</strong> and{' '}
                <strong className="font-semibold text-slate-900">Suhan Beg</strong> at{' '}
                <strong className="font-semibold text-slate-900">KCC Institute of Technology and Management</strong>, under the guidance of{' '}
                <strong className="font-semibold text-slate-900">Mr. Khemendra</strong>, Faculty of Electrical Engineering.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Read SDG 12 Impact
              </button>
              <button
                type="button"
                onClick={handleEnterDemo}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                Launch Demo Mode
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>FindBack · Scan. Notify. Recover. · KCC Institute of Technology and Management</p>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => onNavigate('/dashboard')} className="hover:text-slate-900">
              Dashboard
            </button>
            <button type="button" onClick={() => onNavigate('/register')} className="hover:text-slate-900">
              Register Item
            </button>
            <button type="button" onClick={() => onNavigate('/report')} className="hover:text-slate-900">
              Found Item Portal
            </button>
            <button type="button" onClick={() => onNavigate('/about')} className="hover:text-slate-900">
              About
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
