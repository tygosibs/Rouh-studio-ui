import { PageConfig } from '../types/studio';

export type AnalyticsEventType =
  | 'pdf_download'
  | 'coupon_copy'
  | 'offer_claim'
  | 'whatsapp_click'
  | 'page_view'
  | 'commission_request'
  | 'qr_download';

export interface AnalyticsEventRecord {
  id: string;
  type: AnalyticsEventType;
  label: string;
  meta?: string;
  timestamp: string;
}

export interface AnalyticsSummary {
  pageViews: number;
  offerClaims: number;
  whatsappClicks: number;
  pdfDownloads: Record<string, number>;
  couponCopies: Record<string, number>;
  recentEvents: AnalyticsEventRecord[];
}

export interface LeadRecord {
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

export interface CommissionRecord {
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

export interface PublishedStorefrontRecord {
  brandName: string;
  themeId: string;
  publishedAt: string;
  config: Partial<PageConfig>;
}

export interface StoreConfigRecord {
  id: string;
  brandName: string;
  themeId: string;
  updatedAt: string;
  config: Partial<PageConfig>;
}

export interface WebhookSettings {
  webhookUrl: string;
  enabled: boolean;
  lastStatus?: string;
  lastTriggeredAt?: string;
}

export async function trackAnalyticsEvent(
  type: AnalyticsEventType,
  label: string,
  meta?: string
): Promise<void> {
  try {
    await fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, label, meta }),
      keepalive: true,
    });
  } catch {
    // Non-blocking telemetry
  }
}

export async function submitOfferLead(payload: {
  storeName: string;
  offerId: string;
  offerHeadline: string;
  couponCode: string;
  name: string;
  phone: string;
}): Promise<{ ok: boolean; lead?: LeadRecord }> {
  try {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false };
    return (await res.json()) as { ok: boolean; lead: LeadRecord };
  } catch {
    return { ok: false };
  }
}

export async function fetchAnalyticsData(): Promise<{
  analytics: AnalyticsSummary;
  totalLeads: number;
} | null> {
  try {
    const res = await fetch('/api/analytics');
    if (!res.ok) return null;
    return (await res.json()) as { analytics: AnalyticsSummary; totalLeads: number };
  } catch {
    return null;
  }
}

export async function fetchLeadsData(): Promise<LeadRecord[]> {
  try {
    const res = await fetch('/api/leads');
    if (!res.ok) return [];
    const data = (await res.json()) as { leads: LeadRecord[] };
    return Array.isArray(data.leads) ? data.leads : [];
  } catch {
    return [];
  }
}

export async function submitCommissionRequest(payload: {
  storeName: string;
  name: string;
  phone: string;
  material: string;
  dimension: string;
  budget: string;
  targetDate: string;
  notes: string;
}): Promise<{ ok: boolean; commission?: CommissionRecord }> {
  try {
    const res = await fetch('/api/commissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false };
    return (await res.json()) as { ok: boolean; commission: CommissionRecord };
  } catch {
    return { ok: false };
  }
}

export async function fetchCommissionsData(): Promise<CommissionRecord[]> {
  try {
    const res = await fetch('/api/commissions');
    if (!res.ok) return [];
    const data = (await res.json()) as { commissions: CommissionRecord[] };
    return Array.isArray(data.commissions) ? data.commissions : [];
  } catch {
    return [];
  }
}

export async function deleteCommissionFromDb(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/commissions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchPublishedStorefront(): Promise<PublishedStorefrontRecord | null> {
  try {
    const res = await fetch('/api/storefront/published');
    if (!res.ok) return null;
    const data = (await res.json()) as { published: PublishedStorefrontRecord | null };
    return data.published || null;
  } catch {
    return null;
  }
}

export async function publishStorefrontToServer(payload: {
  brandName: string;
  themeId: string;
  config: PageConfig;
}): Promise<{ ok: boolean; published?: PublishedStorefrontRecord }> {
  try {
    const res = await fetch('/api/storefront/published', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false };
    return (await res.json()) as { ok: boolean; published: PublishedStorefrontRecord };
  } catch {
    return { ok: false };
  }
}

export async function fetchStoreConfigs(): Promise<StoreConfigRecord[]> {
  try {
    const res = await fetch('/api/store-configs');
    if (!res.ok) return [];
    const data = (await res.json()) as { configs: StoreConfigRecord[] };
    return Array.isArray(data.configs) ? data.configs : [];
  } catch {
    return [];
  }
}

export async function saveStoreConfigToDb(payload: {
  id?: string;
  brandName: string;
  themeId: string;
  config: PageConfig;
}): Promise<{ ok: boolean; record?: StoreConfigRecord }> {
  try {
    const res = await fetch('/api/store-configs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false };
    return (await res.json()) as { ok: boolean; record: StoreConfigRecord };
  } catch {
    return { ok: false };
  }
}

export async function deleteStoreConfigFromDb(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/store-configs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchWebhookConfig(): Promise<WebhookSettings | null> {
  try {
    const res = await fetch('/api/webhook');
    if (!res.ok) return null;
    const data = (await res.json()) as { webhook: WebhookSettings };
    return data.webhook;
  } catch {
    return null;
  }
}

export async function saveWebhookConfig(
  webhookUrl: string,
  enabled: boolean
): Promise<{ ok: boolean; webhook?: WebhookSettings; error?: string }> {
  try {
    const res = await fetch('/api/webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ webhookUrl, enabled }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      webhook?: WebhookSettings;
      error?: string;
    };
    return { ok: res.ok && Boolean(data.ok), webhook: data.webhook, error: data.error };
  } catch {
    return { ok: false, error: 'Network error' };
  }
}

export async function triggerWebhookTest(): Promise<{
  ok: boolean;
  status?: string;
  webhook?: WebhookSettings;
  error?: string;
}> {
  try {
    const res = await fetch('/api/webhook/test', { method: 'POST' });
    const data = (await res.json()) as {
      ok?: boolean;
      status?: string;
      webhook?: WebhookSettings;
      error?: string;
    };
    return {
      ok: res.ok && Boolean(data.ok),
      status: data.status,
      webhook: data.webhook,
      error: data.error,
    };
  } catch {
    return { ok: false, error: 'Network error' };
  }
}

export interface UploadedFileResult {
  ok: boolean;
  url: string;
  fileName: string;
  fileExt: string;
  fileSize: string;
  error?: string;
}

export async function uploadFileToServer(file: File): Promise<UploadedFileResult> {
  const parts = file.name.split('.');
  const ext = parts.length > 1 ? parts[parts.length - 1].toUpperCase() : 'FILE';
  const sizeLabel =
    file.size >= 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB · ${ext}`
      : `${Math.max(1, Math.round(file.size / 1024))} KB · ${ext}`;

  try {
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'x-filename': encodeURIComponent(file.name),
      },
      body: file,
    });
    if (res.ok) {
      const data = (await res.json()) as UploadedFileResult;
      if (data.ok && data.url) return data;
    }
  } catch {
    // Fallback below if server upload unavailable
  }

  // Fallback for small offline files (< 1.5 MB) via DataURL
  if (file.size <= 1.5 * 1024 * 1024) {
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
    if (dataUrl) {
      return {
        ok: true,
        url: dataUrl,
        fileName: file.name,
        fileExt: ext,
        fileSize: sizeLabel,
      };
    }
  }

  return {
    ok: false,
    url: '',
    fileName: file.name,
    fileExt: ext,
    fileSize: sizeLabel,
    error: 'Upload failed',
  };
}

