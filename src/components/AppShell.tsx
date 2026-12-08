import React, { useState } from 'react';
import {
  Bell,
  Info,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  QrCode,
  RotateCcw,
  ScanLine,
  X,
} from 'lucide-react';
import { FindBackLogo } from './FindBackLogo';
import { useFindBack } from '../context/FindBackContext';

export type AppRoute =
  | '/'
  | '/dashboard'
  | '/register'
  | '/items'
  | '/qr'
  | '/report'
  | '/notifications'
  | '/about';

interface AppShellProps {
  currentPath: string;
  pageTitle: string;
  breadcrumb: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

export function AppShell({
  currentPath,
  pageTitle,
  breadcrumb,
  primaryAction,
  onNavigate,
  children,
}: AppShellProps) {
  const {
    mode,
    setMode,
    user,
    signInWithGoogle,
    signOut,
    metrics,
    resetDemoData,
    authError,
  } = useFindBack();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{
    label: string;
    path: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Register Item', path: '/register', icon: PlusCircle },
    { label: 'My Registered Items', path: '/items', icon: Package },
    { label: 'QR Codes', path: '/qr', icon: QrCode },
    {
      label: 'Notifications',
      path: '/notifications',
      icon: Bell,
      badge: metrics.unreadNotifications,
    },
    { label: 'Simulate Scan', path: '/report', icon: ScanLine },
    { label: 'About & SDG 12', path: '/about', icon: Info },
  ];

  const isActive = (path: string) => {
    if (path === '/qr' && currentPath.startsWith('/qr')) return true;
    if (path === '/report' && currentPath.startsWith('/report')) return true;
    return currentPath === path;
  };

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-950 text-slate-100 border-r border-slate-800 no-print">
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => handleNavClick('/')}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-md"
            aria-label="FindBack Home"
          >
            <FindBackLogo size={28} inverted />
          </button>
        </div>

        {/* Workspace Mode Card */}
        <div className="px-4 pt-4 pb-2">
          <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-400">Workspace Mode</span>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded border ${
                  mode === 'cloud'
                    ? 'border-emerald-700/60 bg-emerald-950/80 text-emerald-300'
                    : 'border-amber-700/60 bg-amber-950/70 text-amber-300'
                }`}
              >
                {mode === 'cloud' ? 'Campus Cloud' : 'Demo Mode'}
              </span>
            </div>

            {user ? (
              <div className="mt-2.5 space-y-2">
                <p className="text-xs text-slate-300 truncate" title={user.email || undefined}>
                  {user.displayName || user.email}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMode(mode === 'cloud' ? 'demo' : 'cloud')}
                    className="flex-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap"
                  >
                    {mode === 'cloud' ? 'Switch to Demo' : 'Switch to Cloud'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    aria-label="Sign out"
                    className="rounded-md border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-2.5 space-y-2">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Local sandbox with 3 sample items. Sign in for PostgreSQL storage.
                </p>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 transition-colors whitespace-nowrap"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign in with Google
                </button>
                {authError && <p className="text-[11px] text-rose-300">{authError}</p>}
              </div>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavClick(item.path)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`tabular-nums text-xs font-mono px-1.5 py-0.5 rounded ${
                      active
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-800 text-emerald-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Demo Reset Footer */}
        <div className="p-4 border-t border-slate-800/80 space-y-2">
          {mode === 'demo' && (
            <button
              type="button"
              onClick={resetDemoData}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          )}
          <p className="text-[11px] text-slate-500 text-center">
            Scan. Notify. Recover.
          </p>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-slate-950 text-slate-100 flex flex-col h-full">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-800">
              <FindBackLogo size={26} inverted />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-md text-slate-300 hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Mobile navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNavClick(item.path)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="tabular-nums text-xs font-mono px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-800 space-y-2">
              {!user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void signInWithGoogle();
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-3 py-2.5 text-xs font-medium text-white"
                >
                  <LogIn className="h-4 w-4" />
                  Sign in with Google
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void signOut();
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-700 px-3 py-2.5 text-xs font-medium text-slate-200"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 truncate">{breadcrumb}</p>
              <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {primaryAction && (
              <button
                type="button"
                onClick={primaryAction.onClick}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
              >
                {primaryAction.label}
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
