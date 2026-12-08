import { and, desc, eq, gte } from 'drizzle-orm';
import { db } from './index.ts';
import { foundReports, items, notifications } from './schema.ts';
import {
  generatePublicItemId,
  type AppNotification,
  type ItemCategory,
  type ItemStatus,
  type PublicItemView,
  type RegisteredItem,
} from '../utils/findbackLogic.ts';

export async function listUserItems(userId: number): Promise<RegisteredItem[]> {
  try {
    const userItems = await db
      .select()
      .from(items)
      .where(eq(items.userId, userId))
      .orderBy(desc(items.updatedAt));

    const results: RegisteredItem[] = [];
    for (const row of userItems) {
      const latestReports = await db
        .select()
        .from(foundReports)
        .where(eq(foundReports.itemId, row.id))
        .orderBy(desc(foundReports.createdAt))
        .limit(1);

      const latest = latestReports[0];
      results.push({
        id: String(row.id),
        publicId: row.publicId,
        studentName: row.studentName,
        ownerEmail: row.ownerEmail,
        itemName: row.itemName,
        category: row.category as ItemCategory,
        description: row.description,
        photoDataUrl: row.photoDataUrl ?? null,
        status: row.status as ItemStatus,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
        lastFoundLocation: latest ? latest.foundLocation : null,
        lastReportedAt: latest ? latest.createdAt.toISOString() : null,
        lastMessage: latest?.message ?? null,
        source: 'cloud',
      });
    }
    return results;
  } catch (error) {
    console.error('Database query failed in listUserItems:', error);
    throw new Error('Failed to load registered items.', { cause: error });
  }
}

export async function createUserItem(
  userId: number,
  input: {
    studentName: string;
    ownerEmail: string;
    itemName: string;
    category: ItemCategory;
    description: string;
    photoDataUrl?: string | null;
  }
): Promise<RegisteredItem> {
  try {
    const publicId = generatePublicItemId();
    const inserted = await db
      .insert(items)
      .values({
        publicId,
        userId,
        studentName: input.studentName.trim(),
        ownerEmail: input.ownerEmail.trim(),
        itemName: input.itemName.trim(),
        category: input.category,
        description: input.description.trim(),
        photoDataUrl: input.photoDataUrl ?? null,
        status: 'Registered',
      })
      .returning();

    const row = inserted[0];
    return {
      id: String(row.id),
      publicId: row.publicId,
      studentName: row.studentName,
      ownerEmail: row.ownerEmail,
      itemName: row.itemName,
      category: row.category as ItemCategory,
      description: row.description,
      photoDataUrl: row.photoDataUrl ?? null,
      status: row.status as ItemStatus,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      lastFoundLocation: null,
      lastReportedAt: null,
      lastMessage: null,
      source: 'cloud',
    };
  } catch (error) {
    console.error('Database insert failed in createUserItem:', error);
    throw new Error('Failed to register item.', { cause: error });
  }
}

export async function markItemRecovered(userId: number, itemId: number): Promise<RegisteredItem | null> {
  try {
    const updated = await db
      .update(items)
      .set({
        status: 'Recovered',
        updatedAt: new Date(),
      })
      .where(and(eq(items.id, itemId), eq(items.userId, userId)))
      .returning();

    const row = updated[0];
    if (!row) return null;

    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.itemId, itemId), eq(notifications.userId, userId)));

    const latestReports = await db
      .select()
      .from(foundReports)
      .where(eq(foundReports.itemId, row.id))
      .orderBy(desc(foundReports.createdAt))
      .limit(1);
    const latest = latestReports[0];

    return {
      id: String(row.id),
      publicId: row.publicId,
      studentName: row.studentName,
      ownerEmail: row.ownerEmail,
      itemName: row.itemName,
      category: row.category as ItemCategory,
      description: row.description,
      photoDataUrl: row.photoDataUrl ?? null,
      status: row.status as ItemStatus,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      lastFoundLocation: latest ? latest.foundLocation : null,
      lastReportedAt: latest ? latest.createdAt.toISOString() : null,
      lastMessage: latest?.message ?? null,
      source: 'cloud',
    };
  } catch (error) {
    console.error('Database update failed in markItemRecovered:', error);
    throw new Error('Failed to update item recovery status.', { cause: error });
  }
}

export async function deleteUserItem(userId: number, itemId: number): Promise<boolean> {
  try {
    const deleted = await db
      .delete(items)
      .where(and(eq(items.id, itemId), eq(items.userId, userId)))
      .returning({ id: items.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database delete failed in deleteUserItem:', error);
    throw new Error('Failed to remove item.', { cause: error });
  }
}

export async function getPublicItemByPublicId(publicId: string): Promise<PublicItemView | null> {
  try {
    const found = await db
      .select({
        publicId: items.publicId,
        itemName: items.itemName,
        category: items.category,
        description: items.description,
        photoDataUrl: items.photoDataUrl,
        status: items.status,
      })
      .from(items)
      .where(eq(items.publicId, publicId))
      .limit(1);

    const row = found[0];
    if (!row) return null;

    return {
      publicId: row.publicId,
      itemName: row.itemName,
      category: row.category as ItemCategory,
      description: row.description,
      photoDataUrl: row.photoDataUrl ?? null,
      status: row.status as ItemStatus,
      source: 'cloud',
    };
  } catch (error) {
    console.error('Database query failed in getPublicItemByPublicId:', error);
    throw new Error('Unable to look up QR item.', { cause: error });
  }
}

export async function getItemInternalForReport(publicId: string) {
  try {
    const found = await db
      .select()
      .from(items)
      .where(eq(items.publicId, publicId))
      .limit(1);
    return found[0] ?? null;
  } catch (error) {
    console.error('Database query failed in getItemInternalForReport:', error);
    throw new Error('Unable to look up item for reporting.', { cause: error });
  }
}

export async function countRecentReportsForItem(
  itemId: number,
  reporterIpHash: string,
  sinceDate: Date
): Promise<{ sameReporterCount: number; totalRecentCount: number }> {
  try {
    const recent = await db
      .select({
        reporterIpHash: foundReports.reporterIpHash,
      })
      .from(foundReports)
      .where(and(eq(foundReports.itemId, itemId), gte(foundReports.createdAt, sinceDate)));

    const sameReporterCount = recent.filter((r) => r.reporterIpHash === reporterIpHash).length;
    return {
      sameReporterCount,
      totalRecentCount: recent.length,
    };
  } catch (error) {
    console.error('Database query failed in countRecentReportsForItem:', error);
    throw new Error('Unable to verify report rate limit.', { cause: error });
  }
}

export async function recordFoundReportAndNotify(params: {
  itemId: number;
  userId: number;
  itemPublicId: string;
  itemName: string;
  foundLocation: string;
  message: string;
  reporterIpHash: string;
  emailDeliveryStatus: 'sent' | 'simulated' | 'failed';
}) {
  try {
    const insertedReport = await db
      .insert(foundReports)
      .values({
        itemId: params.itemId,
        foundLocation: params.foundLocation,
        message: params.message || null,
        reporterIpHash: params.reporterIpHash,
        emailDeliveryStatus: params.emailDeliveryStatus,
      })
      .returning();

    const report = insertedReport[0];

    await db
      .update(items)
      .set({
        status: 'Found Reported',
        updatedAt: new Date(),
      })
      .where(eq(items.id, params.itemId));

    const body = params.message
      ? `Spotted at ${params.foundLocation}. Finder note: "${params.message}"`
      : `Spotted at ${params.foundLocation}.`;

    const deliveryChannel =
      params.emailDeliveryStatus === 'sent' ? 'n8n_webhook_email' : 'simulated_email';

    await db.insert(notifications).values({
      userId: params.userId,
      itemId: params.itemId,
      reportId: report.id,
      title: `${params.itemName} reported found`,
      body,
      foundLocation: params.foundLocation,
      deliveryChannel,
      isRead: false,
    });

    return report;
  } catch (error) {
    console.error('Database transaction failed in recordFoundReportAndNotify:', error);
    throw new Error('Unable to record found item report.', { cause: error });
  }
}

export async function listUserNotifications(userId: number): Promise<AppNotification[]> {
  try {
    const rows = await db
      .select({
        id: notifications.id,
        itemId: notifications.itemId,
        itemPublicId: items.publicId,
        itemName: items.itemName,
        itemStatus: items.status,
        title: notifications.title,
        body: notifications.body,
        foundLocation: notifications.foundLocation,
        deliveryChannel: notifications.deliveryChannel,
        isRead: notifications.isRead,
        createdAt: notifications.createdAt,
      })
      .from(notifications)
      .innerJoin(items, eq(notifications.itemId, items.id))
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);

    return rows.map((row) => ({
      id: String(row.id),
      itemId: String(row.itemId),
      itemPublicId: row.itemPublicId,
      itemName: row.itemName,
      title: row.title,
      body: row.body,
      foundLocation: row.foundLocation,
      deliveryChannel:
        row.deliveryChannel === 'n8n_webhook_email' ? 'n8n_webhook_email' : 'simulated_email',
      isRead: row.isRead,
      createdAt: row.createdAt.toISOString(),
      itemStatus: row.itemStatus as ItemStatus,
      source: 'cloud',
    }));
  } catch (error) {
    console.error('Database query failed in listUserNotifications:', error);
    throw new Error('Unable to fetch notifications.', { cause: error });
  }
}

export async function markNotificationRead(userId: number, notificationId: number): Promise<boolean> {
  try {
    const updated = await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)))
      .returning({ id: notifications.id });
    return updated.length > 0;
  } catch (error) {
    console.error('Database update failed in markNotificationRead:', error);
    throw new Error('Unable to mark notification as read.', { cause: error });
  }
}

export async function markAllNotificationsRead(userId: number): Promise<void> {
  try {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
  } catch (error) {
    console.error('Database update failed in markAllNotificationsRead:', error);
    throw new Error('Unable to mark notifications as read.', { cause: error });
  }
}
