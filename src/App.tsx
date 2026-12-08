import React, { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { FindBackProvider } from './context/FindBackContext';
import { AboutPage } from './pages/AboutPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { MyItemsPage } from './pages/MyItemsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { PublicReportPage } from './pages/PublicReportPage';
import { QrPreviewPage } from './pages/QrPreviewPage';
import { RegisterItemPage } from './pages/RegisterItemPage';

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

function RouterView() {
  const [path, setPath] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && window.location.pathname === '/') {
      return '/dashboard';
    }
    return normalizePath(window.location.pathname);
  });

  useEffect(() => {
    const handlePop = () => {
      setPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const navigate = (nextPath: string) => {
    const clean = normalizePath(nextPath);
    if (clean !== path) {
      window.history.pushState({}, '', clean);
      setPath(clean);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  if (path === '/') {
    return <LandingPage onNavigate={navigate} />;
  }

  if (path === '/report' || path.startsWith('/report/')) {
    const publicId = path.startsWith('/report/') ? decodeURIComponent(path.slice('/report/'.length)) : undefined;
    return <PublicReportPage publicId={publicId} onNavigate={navigate} />;
  }

  if (path === '/register') {
    return (
      <AppShell
        currentPath={path}
        pageTitle="Register Item"
        breadcrumb="FindBack / Register Item"
        primaryAction={{ label: 'View My Items', onClick: () => navigate('/items') }}
        onNavigate={navigate}
      >
        <RegisterItemPage onNavigate={navigate} />
      </AppShell>
    );
  }

  if (path === '/items') {
    return (
      <AppShell
        currentPath={path}
        pageTitle="My Registered Items"
        breadcrumb="FindBack / My Registered Items"
        primaryAction={{ label: 'Register Item', onClick: () => navigate('/register') }}
        onNavigate={navigate}
      >
        <MyItemsPage onNavigate={navigate} />
      </AppShell>
    );
  }

  if (path === '/qr' || path.startsWith('/qr/')) {
    const selectedPublicId = path.startsWith('/qr/')
      ? decodeURIComponent(path.slice('/qr/'.length))
      : undefined;
    return (
      <AppShell
        currentPath={path}
        pageTitle="QR Code Preview & Download"
        breadcrumb="FindBack / QR Code Preview"
        primaryAction={{ label: 'Register New Item', onClick: () => navigate('/register') }}
        onNavigate={navigate}
      >
        <QrPreviewPage selectedPublicId={selectedPublicId} onNavigate={navigate} />
      </AppShell>
    );
  }

  if (path === '/notifications') {
    return (
      <AppShell
        currentPath={path}
        pageTitle="Notifications"
        breadcrumb="FindBack / Notifications"
        primaryAction={{ label: 'Simulate QR Scan', onClick: () => navigate('/report') }}
        onNavigate={navigate}
      >
        <NotificationsPage onNavigate={navigate} />
      </AppShell>
    );
  }

  if (path === '/about') {
    return (
      <AppShell
        currentPath={path}
        pageTitle="About FindBack & SDG 12"
        breadcrumb="FindBack / About & Impact"
        primaryAction={{ label: 'Open Dashboard', onClick: () => navigate('/dashboard') }}
        onNavigate={navigate}
      >
        <AboutPage onNavigate={navigate} />
      </AppShell>
    );
  }

  return (
    <AppShell
      currentPath="/dashboard"
      pageTitle="Student Dashboard"
      breadcrumb="FindBack / Dashboard"
      primaryAction={{ label: 'Register Item', onClick: () => navigate('/register') }}
      onNavigate={navigate}
    >
      <DashboardPage onNavigate={navigate} />
    </AppShell>
  );
}

export default function App() {
  return (
    <FindBackProvider>
      <RouterView />
    </FindBackProvider>
  );
}
