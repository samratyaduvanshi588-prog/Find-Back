export type ItemStatus = 'Registered' | 'Found Reported' | 'Recovered';

export type ItemCategory =
  | 'Electronics'
  | 'Bags & Accessories'
  | 'Books & Stationery'
  | 'ID Cards & Keys'
  | 'Lab Equipment'
  | 'Other';

export const ITEM_CATEGORIES: ItemCategory[] = [
  'Electronics',
  'Bags & Accessories',
  'Books & Stationery',
  'ID Cards & Keys',
  'Lab Equipment',
  'Other',
];

export type DataSourceMode = 'demo' | 'cloud';

export interface FoundReport {
  id: string;
  itemPublicId: string;
  foundLocation: string;
  message: string;
  emailDeliveryStatus: 'sent' | 'simulated' | 'failed';
  createdAt: string;
}

export interface RegisteredItem {
  id: string;
  publicId: string;
  studentName: string;
  ownerEmail: string;
  itemName: string;
  category: ItemCategory;
  description: string;
  photoDataUrl: string | null;
  status: ItemStatus;
  createdAt: string;
  updatedAt: string;
  lastFoundLocation: string | null;
  lastReportedAt: string | null;
  lastMessage: string | null;
  source: DataSourceMode;
}

export interface PublicItemView {
  publicId: string;
  itemName: string;
  category: ItemCategory;
  description: string;
  photoDataUrl: string | null;
  status: ItemStatus;
  source: DataSourceMode;
}

export interface AppNotification {
  id: string;
  itemId: string;
  itemPublicId: string;
  itemName: string;
  title: string;
  body: string;
  foundLocation: string;
  deliveryChannel: 'n8n_webhook_email' | 'simulated_email';
  isRead: boolean;
  createdAt: string;
  itemStatus: ItemStatus;
  source: DataSourceMode;
}

export interface ItemRegistrationInput {
  studentName: string;
  ownerEmail: string;
  itemName: string;
  category: string;
  description: string;
  photoDataUrl?: string | null;
}

export interface FoundReportInput {
  foundLocation: string;
  message?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SAFE_DATA_IMAGE_PATTERN = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_PHOTO_DATA_URL_LENGTH = 550_000;

export function generatePublicItemId(): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const bytes = new Uint8Array(14);
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let token = 'fb_';
  for (let i = 0; i < bytes.length; i += 1) {
    token += alphabet[bytes[i] % alphabet.length];
  }
  return token;
}

export function buildPublicReportUrl(origin: string, publicId: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `${cleanOrigin}/report/${encodeURIComponent(publicId.trim())}`;
}

export function validateItemRegistration(input: ItemRegistrationInput): ValidationResult {
  const errors: Record<string, string> = {};
  const studentName = (input.studentName || '').trim();
  const ownerEmail = (input.ownerEmail || '').trim();
  const itemName = (input.itemName || '').trim();
  const category = (input.category || '').trim();
  const description = (input.description || '').trim();

  if (studentName.length < 2 || studentName.length > 80) {
    errors.studentName = 'Enter the student name (2–80 characters).';
  }
  if (!EMAIL_PATTERN.test(ownerEmail) || ownerEmail.length > 120) {
    errors.ownerEmail = 'Enter a valid campus or personal email address.';
  }
  if (itemName.length < 2 || itemName.length > 90) {
    errors.itemName = 'Enter an item name (2–90 characters).';
  }
  if (!ITEM_CATEGORIES.includes(category as ItemCategory)) {
    errors.category = 'Select a valid item category.';
  }
  if (description.length < 8 || description.length > 500) {
    errors.description = 'Add a helpful description (8–500 characters) so a finder can verify the item.';
  }
  if (input.photoDataUrl) {
    if (
      !SAFE_DATA_IMAGE_PATTERN.test(input.photoDataUrl) ||
      input.photoDataUrl.length > MAX_PHOTO_DATA_URL_LENGTH
    ) {
      errors.photoDataUrl = 'Photograph must be a valid PNG, JPEG, or WebP image under 400 KB.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateFoundReport(input: FoundReportInput): ValidationResult {
  const errors: Record<string, string> = {};
  const foundLocation = (input.foundLocation || '').trim();
  const message = (input.message || '').trim();

  if (foundLocation.length < 3 || foundLocation.length > 160) {
    errors.foundLocation = 'Specify where the item was found (3–160 characters).';
  }
  if (message.length > 500) {
    errors.message = 'Optional message must be 500 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function sanitizePublicItemView(item: RegisteredItem): PublicItemView {
  return {
    publicId: item.publicId,
    itemName: item.itemName,
    category: item.category,
    description: item.description,
    photoDataUrl: item.photoDataUrl,
    status: item.status,
    source: item.source,
  };
}

export function isDuplicateReportWindow(
  existingReports: Array<{ itemPublicId: string; createdAt: string }>,
  itemPublicId: string,
  nowMs: number,
  windowMs = 60_000
): boolean {
  return existingReports.some((report) => {
    if (report.itemPublicId !== itemPublicId) return false;
    const reportMs = Date.parse(report.createdAt);
    if (Number.isNaN(reportMs)) return false;
    return nowMs - reportMs >= 0 && nowMs - reportMs < windowMs;
  });
}

const CATEGORY_ESTIMATED_VALUE_INR: Record<ItemCategory, number> = {
  Electronics: 2200,
  'Bags & Accessories': 1600,
  'Books & Stationery': 650,
  'ID Cards & Keys': 450,
  'Lab Equipment': 1800,
  Other: 800,
};

export interface DashboardMetrics {
  totalRegistered: number;
  activeProtected: number;
  foundReported: number;
  recovered: number;
  unreadNotifications: number;
  recoveryRatePercent: number;
  estimatedSavingsInr: number;
}

export function computeDashboardMetrics(
  items: RegisteredItem[],
  notifications: AppNotification[]
): DashboardMetrics {
  const totalRegistered = items.length;
  const activeProtected = items.filter((item) => item.status === 'Registered').length;
  const foundReported = items.filter((item) => item.status === 'Found Reported').length;
  const recoveredItems = items.filter((item) => item.status === 'Recovered');
  const recovered = recoveredItems.length;
  const unreadNotifications = notifications.filter((n) => !n.isRead).length;
  const reportedOrRecovered = foundReported + recovered;
  const recoveryRatePercent =
    reportedOrRecovered > 0 ? Math.round((recovered / reportedOrRecovered) * 100) : 0;
  const estimatedSavingsInr = recoveredItems.reduce(
    (sum, item) => sum + (CATEGORY_ESTIMATED_VALUE_INR[item.category] ?? 800),
    0
  );

  return {
    totalRegistered,
    activeProtected,
    foundReported,
    recovered,
    unreadNotifications,
    recoveryRatePercent,
    estimatedSavingsInr,
  };
}

export function validateWebhookUrl(rawUrl: string): { valid: boolean; reason?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { valid: true };
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: 'Webhook URL is not a valid URL.' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, reason: 'Webhook URL must use https:// or http://.' };
  }
  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname === '::1' ||
    hostname === '[::1]' ||
    hostname.endsWith('.local') ||
    hostname.startsWith('10.') ||
    hostname.startsWith('192.168.') ||
    hostname.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
  ) {
    return { valid: false, reason: 'Private or loopback webhook hosts are not permitted.' };
  }
  return { valid: true };
}

export interface DemoStoreState {
  items: RegisteredItem[];
  reports: FoundReport[];
  notifications: AppNotification[];
}

export function applyDemoFoundReport(
  state: DemoStoreState,
  publicId: string,
  foundLocation: string,
  message: string,
  nowIso: string
): { state: DemoStoreState; report: FoundReport; notification: AppNotification } {
  const target = state.items.find((item) => item.publicId === publicId);
  if (!target) {
    throw new Error('Item not found for this QR code.');
  }

  const cleanLocation = foundLocation.trim();
  const cleanMessage = message.trim();
  const reportId = `rep_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const notificationId = `notif_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

  const report: FoundReport = {
    id: reportId,
    itemPublicId: target.publicId,
    foundLocation: cleanLocation,
    message: cleanMessage,
    emailDeliveryStatus: 'simulated',
    createdAt: nowIso,
  };

  const notification: AppNotification = {
    id: notificationId,
    itemId: target.id,
    itemPublicId: target.publicId,
    itemName: target.itemName,
    title: `${target.itemName} reported found`,
    body: cleanMessage
      ? `Spotted at ${cleanLocation}. Finder note: "${cleanMessage}"`
      : `Spotted at ${cleanLocation}.`,
    foundLocation: cleanLocation,
    deliveryChannel: 'simulated_email',
    isRead: false,
    createdAt: nowIso,
    itemStatus: 'Found Reported',
    source: 'demo',
  };

  const nextItems = state.items.map((item) =>
    item.publicId === publicId
      ? {
          ...item,
          status: 'Found Reported' as ItemStatus,
          lastFoundLocation: cleanLocation,
          lastReportedAt: nowIso,
          lastMessage: cleanMessage || null,
          updatedAt: nowIso,
        }
      : item
  );

  return {
    state: {
      items: nextItems,
      reports: [report, ...state.reports],
      notifications: [notification, ...state.notifications],
    },
    report,
    notification,
  };
}

export function applyDemoMarkRecovered(
  state: DemoStoreState,
  itemId: string,
  nowIso: string
): DemoStoreState {
  const nextItems = state.items.map((item) =>
    item.id === itemId
      ? {
          ...item,
          status: 'Recovered' as ItemStatus,
          updatedAt: nowIso,
        }
      : item
  );

  const nextNotifications = state.notifications.map((notif) =>
    notif.itemId === itemId
      ? {
          ...notif,
          isRead: true,
          itemStatus: 'Recovered' as ItemStatus,
        }
      : notif
  );

  return {
    ...state,
    items: nextItems,
    notifications: nextNotifications,
  };
}
