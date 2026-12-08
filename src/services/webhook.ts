import { validateWebhookUrl } from '../utils/findbackLogic.ts';

export interface WebhookNotificationPayload {
  event: 'item_found_reported';
  publicId: string;
  itemName: string;
  category: string;
  studentName: string;
  ownerEmail: string;
  foundLocation: string;
  message: string;
  reportedAt: string;
}

export async function dispatchN8nEmailWebhook(
  payload: WebhookNotificationPayload
): Promise<'sent' | 'simulated' | 'failed'> {
  const webhookUrl = (process.env.N8N_WEBHOOK_URL || '').trim();
  if (!webhookUrl) {
    return 'simulated';
  }

  const check = validateWebhookUrl(webhookUrl);
  if (!check.valid) {
    console.warn('Configured N8N_WEBHOOK_URL rejected by safety policy:', check.reason);
    return 'failed';
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) {
      console.warn(`n8n webhook returned status ${response.status}`);
      return 'failed';
    }
    return 'sent';
  } catch (err) {
    console.warn('n8n webhook dispatch failed:', err);
    return 'failed';
  } finally {
    clearTimeout(timeout);
  }
}
