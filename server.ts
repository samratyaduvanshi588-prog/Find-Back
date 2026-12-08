import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { getOrCreateUser } from './src/db/users.ts';
import {
  countRecentReportsForItem,
  createUserItem,
  deleteUserItem,
  getItemInternalForReport,
  getPublicItemByPublicId,
  listUserItems,
  listUserNotifications,
  markAllNotificationsRead,
  markItemRecovered,
  markNotificationRead,
  recordFoundReportAndNotify,
} from './src/db/items.ts';
import { dispatchN8nEmailWebhook } from './src/services/webhook.ts';
import {
  validateFoundReport,
  validateItemRegistration,
  type ItemCategory,
} from './src/utils/findbackLogic.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      webhookConfigured: Boolean((process.env.N8N_WEBHOOK_URL || '').trim()),
    });
  });

  app.get('/api/items', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email || 'student@campus.edu';
      const dbUser = await getOrCreateUser(uid, email, req.user!.name ?? null);
      const userItems = await listUserItems(dbUser.id);
      res.json({ items: userItems });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to fetch items.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/items', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email || 'student@campus.edu';
      const dbUser = await getOrCreateUser(uid, email, req.user!.name ?? null);

      const validation = validateItemRegistration({
        studentName: String(req.body?.studentName || ''),
        ownerEmail: String(req.body?.ownerEmail || ''),
        itemName: String(req.body?.itemName || ''),
        category: String(req.body?.category || ''),
        description: String(req.body?.description || ''),
        photoDataUrl: req.body?.photoDataUrl ? String(req.body.photoDataUrl) : null,
      });

      if (!validation.valid) {
        return res.status(400).json({
          error: 'Validation failed.',
          fieldErrors: validation.errors,
        });
      }

      const item = await createUserItem(dbUser.id, {
        studentName: String(req.body.studentName),
        ownerEmail: String(req.body.ownerEmail),
        itemName: String(req.body.itemName),
        category: String(req.body.category) as ItemCategory,
        description: String(req.body.description),
        photoDataUrl: req.body?.photoDataUrl ? String(req.body.photoDataUrl) : null,
      });

      return res.status(201).json({ item });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to register item.';
      return res.status(500).json({ error: message });
    }
  });

  app.patch('/api/items/:id/recover', requireAuth, async (req: AuthRequest, res) => {
    try {
      const itemId = Number(req.params.id);
      if (!Number.isInteger(itemId) || itemId <= 0) {
        return res.status(400).json({ error: 'Invalid item ID.' });
      }
      const dbUser = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || 'student@campus.edu',
        req.user!.name ?? null
      );
      const updated = await markItemRecovered(dbUser.id, itemId);
      if (!updated) {
        return res.status(404).json({ error: 'Item not found.' });
      }
      return res.json({ item: updated });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to mark item recovered.';
      return res.status(500).json({ error: message });
    }
  });

  app.delete('/api/items/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const itemId = Number(req.params.id);
      if (!Number.isInteger(itemId) || itemId <= 0) {
        return res.status(400).json({ error: 'Invalid item ID.' });
      }
      const dbUser = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || 'student@campus.edu',
        req.user!.name ?? null
      );
      const removed = await deleteUserItem(dbUser.id, itemId);
      if (!removed) {
        return res.status(404).json({ error: 'Item not found.' });
      }
      return res.json({ ok: true });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to delete item.';
      return res.status(500).json({ error: message });
    }
  });

  app.get('/api/notifications', requireAuth, async (req: AuthRequest, res) => {
    try {
      const dbUser = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || 'student@campus.edu',
        req.user!.name ?? null
      );
      const list = await listUserNotifications(dbUser.id);
      res.json({ notifications: list });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to fetch notifications.';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/notifications/:id/read', requireAuth, async (req: AuthRequest, res) => {
    try {
      const notifId = Number(req.params.id);
      if (!Number.isInteger(notifId) || notifId <= 0) {
        return res.status(400).json({ error: 'Invalid notification ID.' });
      }
      const dbUser = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || 'student@campus.edu',
        req.user!.name ?? null
      );
      const ok = await markNotificationRead(dbUser.id, notifId);
      if (!ok) {
        return res.status(404).json({ error: 'Notification not found.' });
      }
      return res.json({ ok: true });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to update notification.';
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/notifications/mark-all-read', requireAuth, async (req: AuthRequest, res) => {
    try {
      const dbUser = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || 'student@campus.edu',
        req.user!.name ?? null
      );
      await markAllNotificationsRead(dbUser.id);
      res.json({ ok: true });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to mark notifications read.';
      res.status(500).json({ error: message });
    }
  });

  // Public QR code lookup (never returns owner email or student name)
  app.get('/api/public/items/:publicId', async (req, res) => {
    try {
      const publicId = String(req.params.publicId || '').trim();
      if (!publicId || publicId.length > 64) {
        return res.status(400).json({ error: 'Invalid item QR code.' });
      }
      const item = await getPublicItemByPublicId(publicId);
      if (!item) {
        return res.status(404).json({ error: 'No registered item matches this QR code.' });
      }
      return res.json({ item });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to verify QR code.';
      return res.status(500).json({ error: message });
    }
  });

  // Public found-item reporting (no account required; rate-limited against duplicates)
  app.post('/api/public/items/:publicId/report', async (req, res) => {
    try {
      const publicId = String(req.params.publicId || '').trim();
      if (!publicId || publicId.length > 64) {
        return res.status(400).json({ error: 'Invalid item QR code.' });
      }

      const foundLocation = String(req.body?.foundLocation || '').trim();
      const message = String(req.body?.message || '').trim();

      const validation = validateFoundReport({ foundLocation, message });
      if (!validation.valid) {
        return res.status(400).json({
          error: 'Please check the report fields.',
          fieldErrors: validation.errors,
        });
      }

      const item = await getItemInternalForReport(publicId);
      if (!item) {
        return res.status(404).json({ error: 'No registered item matches this QR code.' });
      }

      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      const reporterIpHash = crypto
        .createHash('sha256')
        .update(`${clientIp}::${publicId}`)
        .digest('hex');

      const cooldownSince = new Date(Date.now() - 60_000);
      const { sameReporterCount, totalRecentCount } = await countRecentReportsForItem(
        item.id,
        reporterIpHash,
        cooldownSince
      );

      if (sameReporterCount > 0 || totalRecentCount >= 3) {
        return res.status(429).json({
          error:
            'A found report for this item was already submitted recently. Please wait 60 seconds before submitting another update.',
        });
      }

      const reportedAt = new Date().toISOString();
      const emailDeliveryStatus = await dispatchN8nEmailWebhook({
        event: 'item_found_reported',
        publicId: item.publicId,
        itemName: item.itemName,
        category: item.category,
        studentName: item.studentName,
        ownerEmail: item.ownerEmail,
        foundLocation,
        message,
        reportedAt,
      });

      const report = await recordFoundReportAndNotify({
        itemId: item.id,
        userId: item.userId,
        itemPublicId: item.publicId,
        itemName: item.itemName,
        foundLocation,
        message,
        reporterIpHash,
        emailDeliveryStatus,
      });

      return res.status(201).json({
        ok: true,
        reportId: String(report.id),
        emailDeliveryStatus,
        createdAt: report.createdAt.toISOString(),
        status: 'Found Reported',
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to submit found report.';
      return res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FindBack server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FindBack server:', err);
  process.exit(1);
});
