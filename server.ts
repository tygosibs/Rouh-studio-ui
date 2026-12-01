import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'tiraz-db.json');

interface StoreConfigRecord {
  id: string;
  brandName: string;
  themeId: string;
  updatedAt: string;
  config: Record<string, unknown>;
}

interface LeadRecord {
  id: string;
  storeName: string;
  offerId: string;
  offerHeadline: string;
  couponCode: string;
  name: string;
  phone: string;
  createdAt: string;
  webhookStatus: 'not-configured' | 'sent' | 'failed';
}

interface CommissionRecord {
  id: string;
  storeName: string;
  name: string;
  phone: string;
  material: string;
  dimension: string;
  budget: string;
  targetDate: string;
  notes: string;
  createdAt: string;
  webhookStatus: 'not-configured' | 'sent' | 'failed';
}

interface PublishedStorefrontRecord {
  brandName: string;
  themeId: string;
  publishedAt: string;
  config: Record<string, unknown>;
}

interface AnalyticsEventRecord {
  id: string;
  type:
    | 'pdf_download'
    | 'coupon_copy'
    | 'offer_claim'
    | 'whatsapp_click'
    | 'page_view'
    | 'commission_request'
    | 'qr_download';
  label: string;
  meta?: string;
  timestamp: string;
}

interface WebhookSettings {
  webhookUrl: string;
  enabled: boolean;
  lastStatus?: string;
  lastTriggeredAt?: string;
}

interface DatabaseSchema {
  storeConfigs: StoreConfigRecord[];
  leads: LeadRecord[];
  commissions: CommissionRecord[];
  publishedStorefront: PublishedStorefrontRecord | null;
  analytics: {
    pageViews: number;
    offerClaims: number;
    whatsappClicks: number;
    pdfDownloads: Record<string, number>;
    couponCopies: Record<string, number>;
    recentEvents: AnalyticsEventRecord[];
  };
  webhook: WebhookSettings;
}

const DEFAULT_DB: DatabaseSchema = {
  storeConfigs: [],
  leads: [],
  commissions: [],
  publishedStorefront: null,
  analytics: {
    pageViews: 0,
    offerClaims: 0,
    whatsappClicks: 0,
    pdfDownloads: {},
    couponCopies: {},
    recentEvents: [],
  },
  webhook: {
    webhookUrl: '',
    enabled: false,
  },
};

function ensureDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
    return JSON.parse(JSON.stringify(DEFAULT_DB)) as DatabaseSchema;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      storeConfigs: Array.isArray(parsed.storeConfigs) ? parsed.storeConfigs : [],
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      commissions: Array.isArray(parsed.commissions) ? parsed.commissions : [],
      publishedStorefront: parsed.publishedStorefront || null,
      analytics: {
        pageViews: parsed.analytics?.pageViews ?? 0,
        offerClaims: parsed.analytics?.offerClaims ?? 0,
        whatsappClicks: parsed.analytics?.whatsappClicks ?? 0,
        pdfDownloads: parsed.analytics?.pdfDownloads ?? {},
        couponCopies: parsed.analytics?.couponCopies ?? {},
        recentEvents: Array.isArray(parsed.analytics?.recentEvents)
          ? parsed.analytics.recentEvents
          : [],
      },
      webhook: {
        webhookUrl: parsed.webhook?.webhookUrl ?? '',
        enabled: Boolean(parsed.webhook?.enabled),
        lastStatus: parsed.webhook?.lastStatus,
        lastTriggeredAt: parsed.webhook?.lastTriggeredAt,
      },
    };
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_DB)) as DatabaseSchema;
  }
}

function writeDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl.trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

async function dispatchWebhook(
  webhook: WebhookSettings,
  payload: Record<string, unknown>
): Promise<'not-configured' | 'sent' | 'failed'> {
  if (!webhook.enabled || !webhook.webhookUrl || !isSafeWebhookUrl(webhook.webhookUrl)) {
    return 'not-configured';
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(webhook.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    return res.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

function escapeCsvCell(value: string): string {
  const safe = String(value ?? '').replace(/"/g, '""');
  return `"${safe}"`;
}

function formatBytesLabel(bytes: number, ext: string): string {
  const sizeLabel =
    bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return ext ? `${sizeLabel} · ${ext}` : sizeLabel;
}

async function createServer() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  const app = express();
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Universal File Upload (supports PDF, ZIP, DOCX, XLSX, Images, Audio, PSD, etc. up to 25MB)
  app.post(
    '/api/upload',
    express.raw({ type: '*/*', limit: '25mb' }),
    (req, res) => {
      try {
        const buffer = req.body as Buffer;
        if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
          res.status(400).json({ error: 'Empty file payload' });
          return;
        }
        const rawHeaderName = String(req.headers['x-filename'] || 'uploaded-file');
        let decodedName = rawHeaderName;
        try {
          decodedName = decodeURIComponent(rawHeaderName);
        } catch {
          decodedName = rawHeaderName;
        }
        const parsed = path.parse(path.basename(decodedName));
        const safeBase =
          parsed.name.replace(/[^\w\u0600-\u06FF.-]+/g, '_').slice(0, 60) || 'file';
        const safeExt = parsed.ext.replace(/[^a-zA-Z0-9.]/g, '').slice(0, 12);
        const extDisplay = safeExt.replace(/^\./, '').toUpperCase() || 'FILE';
        const uniqueName = `${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}-${safeBase}${safeExt}`;
        const destPath = path.join(UPLOADS_DIR, uniqueName);
        fs.writeFileSync(destPath, buffer);

        res.status(201).json({
          ok: true,
          url: `/uploads/${encodeURIComponent(uniqueName)}`,
          fileName: `${safeBase}${safeExt}`,
          fileExt: extDisplay,
          fileSize: formatBytesLabel(buffer.length, extDisplay),
          bytes: buffer.length,
        });
      } catch (err) {
        console.error('Upload failed:', err);
        res.status(500).json({ error: 'Failed to store uploaded file' });
      }
    }
  );

  app.use(express.json({ limit: '6mb' }));

  // 1. Health Check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'tiraz-rouh-studio', timestamp: new Date().toISOString() });
  });

  // 2. Store Configurations Database API
  app.get('/api/store-configs', (_req, res) => {
    const db = ensureDb();
    res.json({ configs: db.storeConfigs });
  });

  app.post('/api/store-configs', (req, res) => {
    const body = req.body as {
      id?: string;
      brandName?: string;
      themeId?: string;
      config?: Record<string, unknown>;
    };
    if (!body || !body.config || typeof body.config !== 'object') {
      res.status(400).json({ error: 'Invalid config payload' });
      return;
    }

    const db = ensureDb();
    const id = String(body.id || `store-${Date.now()}`).slice(0, 80);
    const record: StoreConfigRecord = {
      id,
      brandName: String(body.brandName || 'Untitled Store').slice(0, 120),
      themeId: String(body.themeId || 'default').slice(0, 80),
      updatedAt: new Date().toISOString(),
      config: body.config,
    };

    const existingIdx = db.storeConfigs.findIndex((c) => c.id === id);
    if (existingIdx >= 0) {
      db.storeConfigs[existingIdx] = record;
    } else {
      db.storeConfigs.unshift(record);
    }
    db.storeConfigs = db.storeConfigs.slice(0, 30);
    writeDb(db);
    res.status(201).json({ ok: true, record });
  });

  app.delete('/api/store-configs/:id', (req, res) => {
    const db = ensureDb();
    db.storeConfigs = db.storeConfigs.filter((c) => c.id !== req.params.id);
    writeDb(db);
    res.json({ ok: true });
  });

  // 3. Leads Capture & CSV Export API
  app.get('/api/leads', (_req, res) => {
    const db = ensureDb();
    res.json({ leads: db.leads });
  });

  app.get('/api/leads/export.csv', (_req, res) => {
    const db = ensureDb();
    const headers = ['ID', 'Name', 'Phone', 'Offer', 'Coupon', 'Store', 'Webhook', 'Date'];
    const lines = [
      headers.join(','),
      ...db.leads.map((l) =>
        [
          escapeCsvCell(l.id),
          escapeCsvCell(l.name),
          escapeCsvCell(l.phone),
          escapeCsvCell(l.offerHeadline),
          escapeCsvCell(l.couponCode),
          escapeCsvCell(l.storeName),
          escapeCsvCell(l.webhookStatus),
          escapeCsvCell(l.createdAt),
        ].join(',')
      ),
    ];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="tiraz-leads.csv"');
    res.send('\uFEFF' + lines.join('\n'));
  });

  app.post('/api/leads', async (req, res) => {
    const body = req.body as {
      storeName?: string;
      offerId?: string;
      offerHeadline?: string;
      couponCode?: string;
      name?: string;
      phone?: string;
    };

    const name = String(body?.name || '').trim().slice(0, 120);
    const phone = String(body?.phone || '').trim().slice(0, 60);
    if (!name || !phone) {
      res.status(400).json({ error: 'Name and phone are required' });
      return;
    }

    const db = ensureDb();
    const createdAt = new Date().toISOString();
    const webhookStatus = await dispatchWebhook(db.webhook, {
      event: 'offer_lead_claimed',
      storeName: String(body.storeName || ''),
      offerId: String(body.offerId || ''),
      offerHeadline: String(body.offerHeadline || ''),
      couponCode: String(body.couponCode || ''),
      name,
      phone,
      createdAt,
    });

    if (webhookStatus !== 'not-configured') {
      db.webhook.lastStatus = webhookStatus;
      db.webhook.lastTriggeredAt = createdAt;
    }

    const lead: LeadRecord = {
      id: `lead-${Date.now()}`,
      storeName: String(body.storeName || 'Tiraz Studio').slice(0, 120),
      offerId: String(body.offerId || '').slice(0, 80),
      offerHeadline: String(body.offerHeadline || '').slice(0, 200),
      couponCode: String(body.couponCode || '').slice(0, 60),
      name,
      phone,
      createdAt,
      webhookStatus,
    };

    db.leads.unshift(lead);
    db.leads = db.leads.slice(0, 300);
    db.analytics.offerClaims += 1;
    db.analytics.recentEvents.unshift({
      id: `evt-${Date.now()}`,
      type: 'offer_claim',
      label: `${name} · ${lead.couponCode || lead.offerHeadline}`,
      meta: phone,
      timestamp: createdAt,
    });
    db.analytics.recentEvents = db.analytics.recentEvents.slice(0, 80);

    writeDb(db);
    res.status(201).json({ ok: true, lead });
  });

  // 4. Custom Commission Requests API
  app.get('/api/commissions', (_req, res) => {
    const db = ensureDb();
    res.json({ commissions: db.commissions });
  });

  app.post('/api/commissions', async (req, res) => {
    const body = req.body as {
      storeName?: string;
      name?: string;
      phone?: string;
      material?: string;
      dimension?: string;
      budget?: string;
      targetDate?: string;
      notes?: string;
    };

    const name = String(body?.name || '').trim().slice(0, 120);
    const phone = String(body?.phone || '').trim().slice(0, 60);
    if (!name || !phone) {
      res.status(400).json({ error: 'Name and phone are required' });
      return;
    }

    const db = ensureDb();
    const createdAt = new Date().toISOString();
    const material = String(body?.material || '').trim().slice(0, 120);
    const dimension = String(body?.dimension || '').trim().slice(0, 120);
    const budget = String(body?.budget || '').trim().slice(0, 120);
    const targetDate = String(body?.targetDate || '').trim().slice(0, 60);
    const notes = String(body?.notes || '').trim().slice(0, 1000);
    const storeName = String(body?.storeName || 'Tiraz Studio').slice(0, 120);

    const webhookStatus = await dispatchWebhook(db.webhook, {
      event: 'custom_commission_requested',
      storeName,
      name,
      phone,
      material,
      dimension,
      budget,
      targetDate,
      notes,
      createdAt,
    });

    if (webhookStatus !== 'not-configured') {
      db.webhook.lastStatus = webhookStatus;
      db.webhook.lastTriggeredAt = createdAt;
    }

    const commission: CommissionRecord = {
      id: `comm-${Date.now()}`,
      storeName,
      name,
      phone,
      material,
      dimension,
      budget,
      targetDate,
      notes,
      createdAt,
      webhookStatus,
    };

    db.commissions.unshift(commission);
    db.commissions = db.commissions.slice(0, 300);
    db.analytics.recentEvents.unshift({
      id: `evt-${Date.now()}`,
      type: 'commission_request',
      label: `${name} · ${material || 'Custom'}`,
      meta: [dimension, budget].filter(Boolean).join(' · ') || phone,
      timestamp: createdAt,
    });
    db.analytics.recentEvents = db.analytics.recentEvents.slice(0, 80);

    writeDb(db);
    res.status(201).json({ ok: true, commission });
  });

  app.delete('/api/commissions/:id', (req, res) => {
    const db = ensureDb();
    db.commissions = db.commissions.filter((c) => c.id !== req.params.id);
    writeDb(db);
    res.json({ ok: true });
  });

  // 5. Published Storefront Snapshot API (Draft vs. Published Live Workflow)
  app.get('/api/storefront/published', (_req, res) => {
    const db = ensureDb();
    res.json({ ok: true, published: db.publishedStorefront || null });
  });

  app.post('/api/storefront/published', (req, res) => {
    const body = req.body as {
      brandName?: string;
      themeId?: string;
      config?: Record<string, unknown>;
    };
    if (!body || !body.config || typeof body.config !== 'object') {
      res.status(400).json({ error: 'Invalid storefront config payload' });
      return;
    }
    const db = ensureDb();
    const record: PublishedStorefrontRecord = {
      brandName: String(body.brandName || 'Untitled Store').slice(0, 120),
      themeId: String(body.themeId || 'default').slice(0, 80),
      publishedAt: new Date().toISOString(),
      config: body.config,
    };
    db.publishedStorefront = record;
    writeDb(db);
    res.status(201).json({ ok: true, published: record });
  });

  // 6. Live Analytics API
  app.get('/api/analytics', (_req, res) => {
    const db = ensureDb();
    res.json({
      analytics: db.analytics,
      totalLeads: db.leads.length,
      totalCommissions: db.commissions.length,
    });
  });

  app.post('/api/analytics/event', (req, res) => {
    const body = req.body as {
      type?: AnalyticsEventRecord['type'];
      label?: string;
      meta?: string;
    };
    const allowed = [
      'pdf_download',
      'coupon_copy',
      'offer_claim',
      'whatsapp_click',
      'page_view',
      'commission_request',
      'qr_download',
    ];
    if (!body?.type || !allowed.includes(body.type)) {
      res.status(400).json({ error: 'Invalid analytics event type' });
      return;
    }

    const db = ensureDb();
    const label = String(body.label || 'item').slice(0, 140);
    const timestamp = new Date().toISOString();

    if (body.type === 'page_view') db.analytics.pageViews += 1;
    if (body.type === 'offer_claim') db.analytics.offerClaims += 1;
    if (body.type === 'whatsapp_click') db.analytics.whatsappClicks += 1;
    if (body.type === 'pdf_download') {
      db.analytics.pdfDownloads[label] = (db.analytics.pdfDownloads[label] || 0) + 1;
    }
    if (body.type === 'coupon_copy') {
      db.analytics.couponCopies[label] = (db.analytics.couponCopies[label] || 0) + 1;
    }

    db.analytics.recentEvents.unshift({
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      type: body.type,
      label,
      meta: body.meta ? String(body.meta).slice(0, 140) : undefined,
      timestamp,
    });
    db.analytics.recentEvents = db.analytics.recentEvents.slice(0, 80);

    writeDb(db);
    res.json({ ok: true, analytics: db.analytics });
  });

  // 5. Webhook / Google Sheets Automation Settings
  app.get('/api/webhook', (_req, res) => {
    const db = ensureDb();
    res.json({ webhook: db.webhook });
  });

  app.post('/api/webhook', (req, res) => {
    const body = req.body as { webhookUrl?: string; enabled?: boolean };
    const url = String(body?.webhookUrl || '').trim();
    if (url && !isSafeWebhookUrl(url)) {
      res.status(400).json({ error: 'Webhook URL must begin with https:// or http://' });
      return;
    }
    const db = ensureDb();
    db.webhook = {
      ...db.webhook,
      webhookUrl: url,
      enabled: Boolean(body?.enabled && url),
    };
    writeDb(db);
    res.json({ ok: true, webhook: db.webhook });
  });

  app.post('/api/webhook/test', async (_req, res) => {
    const db = ensureDb();
    if (!db.webhook.webhookUrl || !isSafeWebhookUrl(db.webhook.webhookUrl)) {
      res.status(400).json({ error: 'Please save a valid Webhook URL first' });
      return;
    }
    const status = await dispatchWebhook(
      { ...db.webhook, enabled: true },
      {
        event: 'tiraz_test_ping',
        storeName: 'طراز | Tiraz Studio',
        sampleLead: { name: 'اختبار الربط', phone: '201000000000', couponCode: 'TIRAZ25' },
        timestamp: new Date().toISOString(),
      }
    );
    db.webhook.lastStatus = status;
    db.webhook.lastTriggeredAt = new Date().toISOString();
    writeDb(db);
    res.json({ ok: status === 'sent', status, webhook: db.webhook });
  });

  // Mount Vite middleware in development, static dist in production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tiraz & Rouh Control Studio listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
