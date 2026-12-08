import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDemoFoundReport,
  applyDemoMarkRecovered,
  buildPublicReportUrl,
  computeDashboardMetrics,
  generatePublicItemId,
  isDuplicateReportWindow,
  sanitizePublicItemView,
  validateFoundReport,
  validateItemRegistration,
  validateWebhookUrl,
} from './findbackLogic';
import { createInitialDemoState } from './demoData';

test('generatePublicItemId creates unpredictable non-PII tokens', () => {
  const id1 = generatePublicItemId();
  const id2 = generatePublicItemId();
  assert.ok(id1.startsWith('fb_'));
  assert.ok(id1.length >= 17);
  assert.notEqual(id1, id2);
});

test('buildPublicReportUrl encodes only public item ID and no PII', () => {
  const url = buildPublicReportUrl('https://findback.campus.edu/', 'fb_KCC991CalcFX');
  assert.equal(url, 'https://findback.campus.edu/report/fb_KCC991CalcFX');
  assert.equal(url.includes('@'), false);
});

test('validateItemRegistration rejects empty fields and accepts valid data', () => {
  const invalid = validateItemRegistration({
    studentName: '',
    ownerEmail: 'not-an-email',
    itemName: 'A',
    category: 'Unknown',
    description: 'short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.studentName);
  assert.ok(invalid.errors.ownerEmail);
  assert.ok(invalid.errors.itemName);
  assert.ok(invalid.errors.category);
  assert.ok(invalid.errors.description);

  const valid = validateItemRegistration({
    studentName: 'Samrat Yaduvanshi',
    ownerEmail: 'samrat@kccitm.edu.in',
    itemName: 'Scientific calculator',
    category: 'Electronics',
    description: 'Casio fx-991EX in black protective cover with lab sticker.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('sanitizePublicItemView strips owner email and student name', () => {
  const demo = createInitialDemoState();
  const publicView = sanitizePublicItemView(demo.items[0]);
  assert.equal(publicView.itemName, 'Scientific calculator');
  assert.equal('ownerEmail' in publicView, false);
  assert.equal('studentName' in publicView, false);
});

test('applyDemoFoundReport and applyDemoMarkRecovered advance item lifecycle cleanly', () => {
  const initial = createInitialDemoState();
  const nowIso = '2026-12-08T10:30:00.000Z';

  const { state: afterReport, report, notification } = applyDemoFoundReport(
    initial,
    'fb_KCC991CalcFX',
    'Auditorium Row C',
    'Left near projector desk',
    nowIso
  );

  assert.equal(report.emailDeliveryStatus, 'simulated');
  assert.equal(notification.foundLocation, 'Auditorium Row C');
  const reportedItem = afterReport.items.find((i) => i.publicId === 'fb_KCC991CalcFX');
  assert.equal(reportedItem?.status, 'Found Reported');
  assert.equal(reportedItem?.lastFoundLocation, 'Auditorium Row C');

  const afterRecover = applyDemoMarkRecovered(afterReport, 'demo_item_calc', '2026-12-08T11:00:00.000Z');
  const recoveredItem = afterRecover.items.find((i) => i.id === 'demo_item_calc');
  assert.equal(recoveredItem?.status, 'Recovered');

  const metrics = computeDashboardMetrics(afterRecover.items, afterRecover.notifications);
  assert.equal(metrics.totalRegistered, 3);
  assert.equal(metrics.recovered, 2);
  assert.equal(metrics.foundReported, 1);
  assert.ok(metrics.estimatedSavingsInr > 0);
});

test('isDuplicateReportWindow blocks rapid repeat reports within cooldown', () => {
  const now = Date.parse('2026-12-08T10:00:30.000Z');
  const reports = [{ itemPublicId: 'fb_abc', createdAt: '2026-12-08T10:00:00.000Z' }];
  assert.equal(isDuplicateReportWindow(reports, 'fb_abc', now, 60_000), true);
  assert.equal(isDuplicateReportWindow(reports, 'fb_abc', now + 60_000, 60_000), false);
});

test('validateFoundReport and validateWebhookUrl enforce constraints and SSRF protection', () => {
  assert.equal(validateFoundReport({ foundLocation: 'Hi', message: '' }).valid, false);
  assert.equal(validateFoundReport({ foundLocation: 'Cafeteria Table 4', message: 'Safe with guard' }).valid, true);
  assert.equal(validateWebhookUrl('https://n8n.example.org/webhook/findback').valid, true);
  assert.equal(validateWebhookUrl('http://127.0.0.1:5678/webhook').valid, false);
  assert.equal(validateWebhookUrl('http://169.254.169.254/latest').valid, false);
});
