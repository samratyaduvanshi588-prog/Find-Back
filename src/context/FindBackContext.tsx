import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, type User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { createInitialDemoState } from '../utils/demoData';
import {
  applyDemoFoundReport,
  applyDemoMarkRecovered,
  computeDashboardMetrics,
  generatePublicItemId,
  isDuplicateReportWindow,
  sanitizePublicItemView,
  type AppNotification,
  type DashboardMetrics,
  type DataSourceMode,
  type DemoStoreState,
  type ItemCategory,
  type ItemRegistrationInput,
  type PublicItemView,
  type RegisteredItem,
} from '../utils/findbackLogic';

const DEMO_STORAGE_KEY = 'findback_demo_state_v1';

interface SubmitFoundResult {
  ok: boolean;
  error?: string;
  emailDeliveryStatus?: 'sent' | 'simulated' | 'failed';
  createdAt?: string;
  source?: DataSourceMode;
}

interface FindBackContextValue {
  mode: DataSourceMode;
  setMode: (mode: DataSourceMode) => void;
  user: User | null;
  authReady: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  items: RegisteredItem[];
  notifications: AppNotification[];
  metrics: DashboardMetrics;
  loading: boolean;
  dataError: string | null;
  webhookConfigured: boolean;
  registerItem: (input: ItemRegistrationInput) => Promise<RegisteredItem>;
  markRecovered: (itemId: string) => Promise<void>;
  deleteItem: (itemId: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  resetDemoData: () => void;
  lookupPublicItem: (publicId: string) => Promise<PublicItemView | null>;
  submitFoundReport: (
    publicId: string,
    foundLocation: string,
    message: string
  ) => Promise<SubmitFoundResult>;
}

const FindBackContext = createContext<FindBackContextValue | null>(null);

function loadDemoState(): DemoStoreState {
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return createInitialDemoState();
    const parsed = JSON.parse(raw) as DemoStoreState;
    if (!Array.isArray(parsed.items) || !Array.isArray(parsed.notifications)) {
      return createInitialDemoState();
    }
    return parsed;
  } catch {
    return createInitialDemoState();
  }
}

export function FindBackProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<DataSourceMode>('demo');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [demoState, setDemoState] = useState<DemoStoreState>(() => loadDemoState());
  const [cloudItems, setCloudItems] = useState<RegisteredItem[]>([]);
  const [cloudNotifications, setCloudNotifications] = useState<AppNotification[]>([]);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [webhookConfigured, setWebhookConfigured] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoState));
    } catch {
      // Ignore storage quota errors in sandboxed browsers
    }
  }, [demoState]);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.webhookConfigured === 'boolean') {
          setWebhookConfigured(data.webhookConfigured);
        }
      })
      .catch(() => {
        // Ignore transient health errors
      });
  }, []);

  const fetchCloudData = useCallback(async (firebaseUser: User) => {
    setCloudLoading(true);
    setDataError(null);
    try {
      const token = await firebaseUser.getIdToken();
      const [itemsRes, notifRes] = await Promise.all([
        fetch('/api/items', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('/api/notifications', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (!itemsRes.ok) {
        const errBody = await itemsRes.json().catch(() => ({}));
        throw new Error(errBody.error || 'Failed to load items from database.');
      }
      if (!notifRes.ok) {
        const errBody = await notifRes.json().catch(() => ({}));
        throw new Error(errBody.error || 'Failed to load notifications from database.');
      }

      const itemsJson = await itemsRes.json();
      const notifJson = await notifRes.json();
      setCloudItems(itemsJson.items || []);
      setCloudNotifications(notifJson.notifications || []);
    } catch (err: unknown) {
      setDataError(err instanceof Error ? err.message : 'Unable to sync Campus Cloud data.');
    } finally {
      setCloudLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setModeState('cloud');
        void fetchCloudData(firebaseUser);
      } else {
        setCloudItems([]);
        setCloudNotifications([]);
        setModeState('demo');
      }
    });
    return () => unsubscribe();
  }, [fetchCloudData]);

  const setMode = useCallback(
    (nextMode: DataSourceMode) => {
      if (nextMode === 'cloud' && !user) {
        setModeState('demo');
        return;
      }
      setModeState(nextMode);
      if (nextMode === 'cloud' && user) {
        void fetchCloudData(user);
      }
    },
    [user, fetchCloudData]
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      if (result.user) {
        setModeState('cloud');
        await fetchCloudData(result.user);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In could not be completed.';
      setAuthError(msg);
    }
  }, [fetchCloudData]);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setModeState('demo');
  }, []);

  const registerItem = useCallback(
    async (input: ItemRegistrationInput): Promise<RegisteredItem> => {
      if (mode === 'cloud' && user) {
        const token = await user.getIdToken();
        const res = await fetch('/api/items', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(input),
        });
        const body = await res.json();
        if (!res.ok) {
          throw new Error(body.error || 'Could not register item.');
        }
        const created = body.item as RegisteredItem;
        setCloudItems((prev) => [created, ...prev]);
        return created;
      }

      const nowIso = new Date().toISOString();
      const created: RegisteredItem = {
        id: `demo_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        publicId: generatePublicItemId(),
        studentName: input.studentName.trim(),
        ownerEmail: input.ownerEmail.trim(),
        itemName: input.itemName.trim(),
        category: input.category as ItemCategory,
        description: input.description.trim(),
        photoDataUrl: input.photoDataUrl ?? null,
        status: 'Registered',
        createdAt: nowIso,
        updatedAt: nowIso,
        lastFoundLocation: null,
        lastReportedAt: null,
        lastMessage: null,
        source: 'demo',
      };
      setDemoState((prev) => ({
        ...prev,
        items: [created, ...prev.items],
      }));
      return created;
    },
    [mode, user]
  );

  const markRecovered = useCallback(
    async (itemId: string) => {
      if (mode === 'cloud' && user) {
        const token = await user.getIdToken();
        const res = await fetch(`/api/items/${encodeURIComponent(itemId)}/recover`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
        });
        const body = await res.json();
        if (!res.ok) {
          throw new Error(body.error || 'Unable to mark item recovered.');
        }
        const updated = body.item as RegisteredItem;
        setCloudItems((prev) => prev.map((it) => (it.id === itemId ? updated : it)));
        setCloudNotifications((prev) =>
          prev.map((n) =>
            n.itemId === itemId ? { ...n, isRead: true, itemStatus: 'Recovered' } : n
          )
        );
        return;
      }

      const nowIso = new Date().toISOString();
      setDemoState((prev) => applyDemoMarkRecovered(prev, itemId, nowIso));
    },
    [mode, user]
  );

  const deleteItem = useCallback(
    async (itemId: string) => {
      if (mode === 'cloud' && user) {
        const token = await user.getIdToken();
        const res = await fetch(`/api/items/${encodeURIComponent(itemId)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || 'Unable to remove item.');
        }
        setCloudItems((prev) => prev.filter((it) => it.id !== itemId));
        setCloudNotifications((prev) => prev.filter((n) => n.itemId !== itemId));
        return;
      }

      setDemoState((prev) => ({
        ...prev,
        items: prev.items.filter((it) => it.id !== itemId),
        notifications: prev.notifications.filter((n) => n.itemId !== itemId),
      }));
    },
    [mode, user]
  );

  const markNotificationRead = useCallback(
    async (notificationId: string) => {
      if (mode === 'cloud' && user) {
        const token = await user.getIdToken();
        const res = await fetch(`/api/notifications/${encodeURIComponent(notificationId)}/read`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setCloudNotifications((prev) =>
            prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
          );
        }
        return;
      }

      setDemoState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId ? { ...n, isRead: true } : n
        ),
      }));
    },
    [mode, user]
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (mode === 'cloud' && user) {
      const token = await user.getIdToken();
      const res = await fetch('/api/notifications/mark-all-read', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setCloudNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      }
      return;
    }

    setDemoState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  }, [mode, user]);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialDemoState();
    setDemoState(fresh);
  }, []);

  const lookupPublicItem = useCallback(
    async (publicId: string): Promise<PublicItemView | null> => {
      const demoMatch = demoState.items.find((it) => it.publicId === publicId);
      if (demoMatch) {
        return sanitizePublicItemView(demoMatch);
      }

      try {
        const res = await fetch(`/api/public/items/${encodeURIComponent(publicId)}`);
        if (!res.ok) return null;
        const json = await res.json();
        return (json.item as PublicItemView) ?? null;
      } catch {
        return null;
      }
    },
    [demoState.items]
  );

  const submitFoundReport = useCallback(
    async (publicId: string, foundLocation: string, message: string): Promise<SubmitFoundResult> => {
      const demoMatch = demoState.items.find((it) => it.publicId === publicId);
      if (demoMatch) {
        const nowMs = Date.now();
        if (isDuplicateReportWindow(demoState.reports, publicId, nowMs, 30_000)) {
          return {
            ok: false,
            error:
              'A found report for this item was just submitted. Please wait 30 seconds before sending another update.',
          };
        }
        const nowIso = new Date(nowMs).toISOString();
        const { state: nextState, report } = applyDemoFoundReport(
          demoState,
          publicId,
          foundLocation,
          message,
          nowIso
        );
        setDemoState(nextState);
        return {
          ok: true,
          emailDeliveryStatus: report.emailDeliveryStatus,
          createdAt: report.createdAt,
          source: 'demo',
        };
      }

      try {
        const res = await fetch(`/api/public/items/${encodeURIComponent(publicId)}/report`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ foundLocation, message }),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false,
            error: body.error || 'Could not submit found item report.',
          };
        }
        if (user) {
          void fetchCloudData(user);
        }
        return {
          ok: true,
          emailDeliveryStatus: body.emailDeliveryStatus,
          createdAt: body.createdAt,
          source: 'cloud',
        };
      } catch {
        return {
          ok: false,
          error: 'Network error while submitting report. Please try again.',
        };
      }
    },
    [demoState, user, fetchCloudData]
  );

  const activeItems = mode === 'cloud' && user ? cloudItems : demoState.items;
  const activeNotifications =
    mode === 'cloud' && user ? cloudNotifications : demoState.notifications;

  const metrics = useMemo(
    () => computeDashboardMetrics(activeItems, activeNotifications),
    [activeItems, activeNotifications]
  );

  const value: FindBackContextValue = {
    mode,
    setMode,
    user,
    authReady,
    authError,
    signInWithGoogle,
    signOut,
    items: activeItems,
    notifications: activeNotifications,
    metrics,
    loading: mode === 'cloud' && cloudLoading,
    dataError,
    webhookConfigured,
    registerItem,
    markRecovered,
    deleteItem,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
    lookupPublicItem,
    submitFoundReport,
  };

  return <FindBackContext.Provider value={value}>{children}</FindBackContext.Provider>;
}

export function useFindBack() {
  const ctx = useContext(FindBackContext);
  if (!ctx) {
    throw new Error('useFindBack must be used inside FindBackProvider');
  }
  return ctx;
}
