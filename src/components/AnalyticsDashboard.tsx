import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileText,
  Gift,
  MessageCircle,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  Trash2,
  Users,
  Webhook,
} from 'lucide-react';
import { PageConfig, UiLanguage } from '../types/studio';
import {
  AnalyticsSummary,
  CommissionRecord,
  deleteCommissionFromDb,
  deleteStoreConfigFromDb,
  fetchAnalyticsData,
  fetchCommissionsData,
  fetchLeadsData,
  fetchStoreConfigs,
  fetchWebhookConfig,
  LeadRecord,
  saveStoreConfigToDb,
  saveWebhookConfig,
  StoreConfigRecord,
  triggerWebhookTest,
} from '../utils/analytics';

interface AnalyticsDashboardProps {
  config: PageConfig;
  uiLang: UiLanguage;
  onLoadConfigFromServer: (loaded: Partial<PageConfig>) => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  config,
  uiLang,
  onLoadConfigFromServer,
}) => {
  const isAr = uiLang === 'ar';
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [savedConfigs, setSavedConfigs] = useState<StoreConfigRecord[]>([]);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [webhookEnabled, setWebhookEnabled] = useState(false);
  const [webhookLastStatus, setWebhookLastStatus] = useState<string | undefined>();
  const [webhookLastAt, setWebhookLastAt] = useState<string | undefined>();
  const [snapshotName, setSnapshotName] = useState(config.brandName || 'متجر طراز');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [testingWebhook, setTestingWebhook] = useState(false);

  const flashBanner = (msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => {
      setStatusBanner((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [anRes, leadsRes, commsRes, configsRes, whRes] = await Promise.all([
      fetchAnalyticsData(),
      fetchLeadsData(),
      fetchCommissionsData(),
      fetchStoreConfigs(),
      fetchWebhookConfig(),
    ]);
    if (anRes) setAnalytics(anRes.analytics);
    setLeads(leadsRes);
    setCommissions(commsRes);
    setSavedConfigs(configsRes);
    if (whRes) {
      setWebhookUrl(whRes.webhookUrl || '');
      setWebhookEnabled(Boolean(whRes.enabled));
      setWebhookLastStatus(whRes.lastStatus);
      setWebhookLastAt(whRes.lastTriggeredAt);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    setSnapshotName(config.brandName || '');
  }, [config.brandName]);

  const totalPdfDownloads = useMemo(() => {
    if (!analytics) return 0;
    return Object.values(analytics.pdfDownloads || {}).reduce((acc, n) => acc + n, 0);
  }, [analytics]);

  const totalCouponCopies = useMemo(() => {
    if (!analytics) return 0;
    return Object.values(analytics.couponCopies || {}).reduce((acc, n) => acc + n, 0);
  }, [analytics]);

  const handleSaveCurrentSnapshot = async () => {
    const res = await saveStoreConfigToDb({
      brandName: snapshotName.trim() || config.brandName || 'Tiraz Store',
      themeId: config.themeId,
      config,
    });
    if (res.ok && res.record) {
      setSavedConfigs((prev) => [res.record!, ...prev.filter((c) => c.id !== res.record!.id)]);
      flashBanner(
        isAr
          ? 'تم حفظ نسخة المتجر في قاعدة بيانات السيرفر بنجاح'
          : 'Storefront snapshot saved to server database'
      );
    } else {
      flashBanner(isAr ? 'تعذر الحفظ في قاعدة البيانات' : 'Failed to save snapshot');
    }
  };

  const handleDeleteSnapshot = async (id: string) => {
    const ok = await deleteStoreConfigFromDb(id);
    if (ok) {
      setSavedConfigs((prev) => prev.filter((c) => c.id !== id));
      flashBanner(isAr ? 'تم حذف النسخة المحفوظة' : 'Snapshot deleted');
    }
  };

  const handleDeleteCommission = async (id: string) => {
    const ok = await deleteCommissionFromDb(id);
    if (ok) {
      setCommissions((prev) => prev.filter((c) => c.id !== id));
      flashBanner(isAr ? 'تم حذف طلب التفصيل' : 'Commission request removed');
    }
  };

  const handleSaveWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveWebhookConfig(webhookUrl, webhookEnabled);
    if (res.ok && res.webhook) {
      setWebhookEnabled(res.webhook.enabled);
      flashBanner(
        isAr ? 'تم حفظ إعدادات Webhook / Google Sheets' : 'Webhook settings saved'
      );
    } else {
      flashBanner(res.error || (isAr ? 'رابط غير صالح' : 'Invalid Webhook URL'));
    }
  };

  const handleTestWebhook = async () => {
    setTestingWebhook(true);
    await saveWebhookConfig(webhookUrl, true);
    const res = await triggerWebhookTest();
    setTestingWebhook(false);
    if (res.webhook) {
      setWebhookLastStatus(res.webhook.lastStatus);
      setWebhookLastAt(res.webhook.lastTriggeredAt);
    }
    if (res.ok) {
      flashBanner(
        isAr ? 'نجح إرسال طلب التجربة إلى الرابط!' : 'Test payload delivered successfully!'
      );
    } else {
      flashBanner(
        res.error ||
          (isAr
            ? 'فشل الاتصال بالرابط — تأكد من قبول طلبات POST JSON'
            : 'Webhook delivery failed — verify endpoint accepts JSON POST')
      );
    }
  };

  const formatDate = (iso?: string) => {
    if (!iso) return '-';
    try {
      return new Date(iso).toLocaleString(isAr ? 'ar-EG' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const eventLabel = (type: string) => {
    if (!isAr) return type.replace('_', ' ');
    switch (type) {
      case 'page_view':
        return 'مشاهدة صفحة';
      case 'pdf_download':
        return 'تحميل PDF';
      case 'coupon_copy':
        return 'نسخ كوبون';
      case 'offer_claim':
        return 'حجز عرض';
      case 'whatsapp_click':
        return 'نقر واتساب';
      case 'commission_request':
        return 'طلب عمل خاص';
      case 'qr_download':
        return 'تنزيل بطاقة QR';
      default:
        return type;
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-6 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-6 dark:border-stone-800">
        <div>
          <p className="mb-1.5 text-xs font-bold text-amber-800 dark:text-amber-400">
            {isAr
              ? 'الإدارة الخلفية المتكاملة · قاعدة البيانات والتحليلات والأتمتة'
              : 'Full-Stack Store Operations · DB, Analytics & Webhook Automation'}
          </p>
          <h1
            className="text-2xl font-extrabold text-stone-900 dark:text-stone-50 lg:text-3xl"
            style={{
              fontFamily: isAr ? "'Cairo', sans-serif" : "'Playfair Display', serif",
            }}
          >
            {isAr
              ? 'لوحة العملاء (Leads)، التحليلات الحية، والحفظ السحابي'
              : 'Customer Leads, Live Analytics & Server Storage'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isAr ? 'تحديث البيانات' : 'Refresh'}</span>
          </button>

          <a
            href="/api/leads/export.csv"
            download="tiraz-leads.csv"
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-bold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isAr ? 'تصدير العملاء CSV (Excel)' : 'Export Leads CSV'}</span>
          </a>
        </div>
      </div>

      {statusBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          <Check className="h-4 w-4 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* 1. Live Analytics KPI Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[
          {
            label: isAr ? 'مشاهدات المعاينة والصفحة' : 'Storefront Views',
            value: analytics?.pageViews ?? 0,
            icon: Activity,
          },
          {
            label: isAr ? 'عملاء العروض المسجلين' : 'Captured Leads',
            value: leads.length,
            icon: Users,
          },
          {
            label: isAr ? 'طلبات الأعمال الخاصة' : 'Custom Commissions',
            value: commissions.length,
            icon: Sparkles,
          },
          {
            label: isAr ? 'مرات تحميل ملفات PDF' : 'PDF Downloads',
            value: totalPdfDownloads,
            icon: FileText,
          },
          {
            label: isAr ? 'مرات نسخ أكواد الخصم' : 'Coupon Copies',
            value: totalCouponCopies,
            icon: Copy,
          },
          {
            label: isAr ? 'نقرات الواتساب المباشر' : 'WhatsApp Clicks',
            value: analytics?.whatsappClicks ?? 0,
            icon: MessageCircle,
          },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
                <span className="text-xs font-semibold">{kpi.label}</span>
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-3 text-3xl font-extrabold tabular-nums text-stone-900 dark:text-stone-50">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* 2. Server DB Persistence & Webhook Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Server Database Storefront Snapshots */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-50">
                {isAr
                  ? 'قاعدة بيانات المتجر على السيرفر (حفظ واسترجاع دائم)'
                  : 'Server Database Storefront Snapshots'}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {isAr
                  ? 'احفظ التصميم الحالي في ملف قاعدة البيانات الدائم على الخادم واسترجعه من أي متصفح.'
                  : 'Persist active theme, motion, and content configs directly to the Express database.'}
              </p>
            </div>
          </div>

          <div className="mb-5 flex flex-wrap gap-2">
            <input
              type="text"
              value={snapshotName}
              onChange={(e) => setSnapshotName(e.target.value)}
              placeholder={isAr ? 'اسم المتجر أو النسخة...' : 'Snapshot name...'}
              className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 outline-none focus:border-stone-900 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
            />
            <button
              type="button"
              onClick={handleSaveCurrentSnapshot}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-bold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isAr ? 'حفظ التصميم الحالي بالخادم' : 'Save Active Config'}</span>
            </button>
          </div>

          <div className="space-y-2">
            {savedConfigs.length === 0 ? (
              <p className="rounded-xl border border-dashed border-stone-200 p-5 text-center text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
                {isAr
                  ? 'لا توجد نسخ محفوظة على الخادم حتى الآن. اضغط «حفظ التصميم الحالي بالخادم».'
                  : 'No server snapshots saved yet.'}
              </p>
            ) : (
              savedConfigs.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 dark:border-stone-800 dark:bg-stone-950"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-stone-900 dark:text-stone-100">
                      {rec.brandName}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-stone-500 dark:text-stone-400">
                      {rec.themeId} · {formatDate(rec.updatedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onLoadConfigFromServer(rec.config);
                        flashBanner(
                          isAr
                            ? `تم تحميل تصميم «${rec.brandName}» في الاستوديو`
                            : `Loaded "${rec.brandName}" into Studio`
                        );
                      }}
                      className="cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-[11px] font-bold text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                    >
                      {isAr ? 'تحميل بالاستوديو' : 'Load in Studio'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSnapshot(rec.id)}
                      className="cursor-pointer rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Webhook / Google Sheets Automation */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-white">
              <Webhook className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-50">
                {isAr
                  ? 'ربط Google Sheets و Webhook التلقائي'
                  : 'Google Sheets & CRM Webhook Automation'}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {isAr
                  ? 'يتم إرسال بيانات كل عميل يحجز عرضاً تلقائياً إلى Make / Zapier / Apps Script.'
                  : 'Automatically dispatches every claimed offer lead to your Webhook URL.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveWebhook} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                {isAr ? 'رابط Webhook (HTTPS)' : 'Webhook Endpoint URL'}
              </label>
              <input
                type="url"
                dir="ltr"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://hook.eu2.make.com/... or Google Apps Script URL"
                className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs text-stone-900 outline-none focus:border-stone-900 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 dark:border-stone-800 dark:bg-stone-950">
              <span className="text-xs font-bold text-stone-800 dark:text-stone-200">
                {isAr
                  ? 'تفعيل الإرسال التلقائي فور تسجيل العميل'
                  : 'Auto-send leads on offer claim'}
              </span>
              <input
                type="checkbox"
                checked={webhookEnabled}
                onChange={(e) => setWebhookEnabled(e.target.checked)}
                className="h-4 w-4 accent-stone-900"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-bold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{isAr ? 'حفظ الإعدادات' : 'Save Webhook'}</span>
                </button>
                <button
                  type="button"
                  disabled={!webhookUrl || testingWebhook}
                  onClick={handleTestWebhook}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 disabled:opacity-45 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {testingWebhook
                      ? isAr
                        ? 'جارٍ الإرسال...'
                        : 'Sending...'
                      : isAr
                      ? 'إرسال تجربة الآن'
                      : 'Send Test Ping'}
                  </span>
                </button>
              </div>

              {webhookLastStatus && (
                <span
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${
                    webhookLastStatus === 'sent'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                  }`}
                >
                  {webhookLastStatus === 'sent'
                    ? isAr
                      ? 'آخر إرسال: ناجح'
                      : 'Last: Sent'
                    : isAr
                    ? 'آخر إرسال: تعذر'
                    : 'Last: Failed'}
                  {webhookLastAt ? ` · ${formatDate(webhookLastAt)}` : ''}
                </span>
              )}
            </div>
          </form>
        </section>
      </div>

      {/* 3. Leads Table + Detailed Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Leads List */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gift className="h-4 w-4 text-amber-600" />
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-50">
                {isAr ? 'سجل العملاء المهتمين بالعروض (Leads)' : 'Captured Offer Leads'}
              </h2>
            </div>
            <span className="rounded-md bg-stone-100 px-2.5 py-1 text-xs font-bold tabular-nums text-stone-700 dark:bg-stone-800 dark:text-stone-300">
              {leads.length}
            </span>
          </div>

          {leads.length === 0 ? (
            <p className="rounded-xl border border-dashed border-stone-200 p-8 text-center text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
              {isAr
                ? 'لم يسجل أي عميل بعد — جرّب فتح المعاينة وحجز أحد العروض لتظهر بياناته هنا فوراً.'
                : 'No leads yet — claim any promo offer in the storefront preview to see live entries here.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500 dark:border-stone-800 dark:text-stone-400">
                    <th className="py-2.5 font-semibold text-start">{isAr ? 'العميل' : 'Name'}</th>
                    <th className="py-2.5 font-semibold text-start">{isAr ? 'الهاتف' : 'Phone'}</th>
                    <th className="py-2.5 font-semibold text-start">{isAr ? 'الكود' : 'Code'}</th>
                    <th className="py-2.5 font-semibold text-start">{isAr ? 'العرض' : 'Offer'}</th>
                    <th className="py-2.5 font-semibold text-start">{isAr ? 'التاريخ' : 'Date'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="py-3 font-bold text-stone-900 dark:text-stone-100">
                        {lead.name}
                      </td>
                      <td className="py-3 font-mono" dir="ltr">
                        <a
                          href={`https://wa.me/${lead.phone.replace(/[^\d]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-700 hover:underline dark:text-emerald-400"
                        >
                          <span>{lead.phone}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                      <td className="py-3">
                        <span className="rounded bg-stone-100 px-2 py-0.5 font-mono text-[11px] font-bold dark:bg-stone-800">
                          {lead.couponCode || '-'}
                        </span>
                      </td>
                      <td className="max-w-[180px] truncate py-3 text-stone-600 dark:text-stone-400">
                        {lead.offerHeadline}
                      </td>
                      <td className="py-3 text-[11px] text-stone-500 dark:text-stone-400">
                        {formatDate(lead.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Live Analytics Event Feed & Breakdown */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-stone-700 dark:text-stone-300" />
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-50">
              {isAr ? 'أكثر الملفات والأكواد تفاعلاً' : 'Top Documents, Coupons & Activity'}
            </h2>
          </div>

          <div className="space-y-4">
            {/* PDFs & Coupons mini breakdown */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
                <p className="mb-2 text-[11px] font-bold text-stone-600 dark:text-stone-400">
                  {isAr ? 'تحميلات الكتالوج PDF' : 'PDF Downloads'}
                </p>
                {Object.entries(analytics?.pdfDownloads || {}).length === 0 ? (
                  <p className="text-[11px] text-stone-400">-</p>
                ) : (
                  <ul className="space-y-1 text-xs">
                    {Object.entries(analytics?.pdfDownloads || {}).map(([name, count]) => (
                      <li key={name} className="flex items-center justify-between gap-2">
                        <span className="truncate">{name}</span>
                        <strong className="tabular-nums">{count}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
                <p className="mb-2 text-[11px] font-bold text-stone-600 dark:text-stone-400">
                  {isAr ? 'نسخ أكواد الخصم' : 'Coupon Copies'}
                </p>
                {Object.entries(analytics?.couponCopies || {}).length === 0 ? (
                  <p className="text-[11px] text-stone-400">-</p>
                ) : (
                  <ul className="space-y-1 text-xs">
                    {Object.entries(analytics?.couponCopies || {}).map(([code, count]) => (
                      <li key={code} className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold">{code}</span>
                        <strong className="tabular-nums">{count}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Recent Events Feed */}
            <div>
              <p className="mb-2 text-[11px] font-bold text-stone-600 dark:text-stone-400">
                {isAr ? 'سجل التفاعلات الفوري' : 'Recent Activity Stream'}
              </p>
              <div className="studio-scroll max-h-64 space-y-2 overflow-y-auto pr-1">
                {(analytics?.recentEvents || []).length === 0 ? (
                  <p className="rounded-xl border border-dashed border-stone-200 p-4 text-center text-xs text-stone-400 dark:border-stone-800">
                    {isAr ? 'لا توجد أحداث مسجلة بعد' : 'No activity events recorded yet'}
                  </p>
                ) : (
                  (analytics?.recentEvents || []).slice(0, 15).map((evt) => (
                    <div
                      key={evt.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-stone-100 bg-stone-50 px-3 py-2 text-xs dark:border-stone-800 dark:bg-stone-950"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-stone-900 dark:text-stone-100">
                          {eventLabel(evt.type)}
                        </span>
                        <span className="mx-1.5 text-stone-400">·</span>
                        <span className="truncate text-stone-600 dark:text-stone-300">
                          {evt.label}
                        </span>
                      </div>
                      <span className="shrink-0 text-[10px] text-stone-400">
                        {formatDate(evt.timestamp)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 4. Custom Commission Requests */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-600" />
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-50">
                {isAr
                  ? 'طلبات التفصيل والأعمال الخاصة (Custom Commissions)'
                  : 'Custom Commission Requests'}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {isAr
                  ? 'تفاصيل الخامات والمقاسات والميزانية المسجلة من نموذج الطلب الخاص.'
                  : 'Bespoke material, dimensions, budget, and delivery dates submitted by clients.'}
              </p>
            </div>
          </div>
          <span className="rounded-md bg-stone-100 px-2.5 py-1 text-xs font-bold tabular-nums text-stone-700 dark:bg-stone-800 dark:text-stone-300">
            {commissions.length}
          </span>
        </div>

        {commissions.length === 0 ? (
          <p className="rounded-xl border border-dashed border-stone-200 p-8 text-center text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
            {isAr
              ? 'لا توجد طلبات أعمال خاصة مسجلة بعد — فعّل قسم «طلب عمل خاص» في المتجر لتلقي الطلبات هنا.'
              : 'No commission requests yet — enable the Commission section in your storefront to capture requests.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {commissions.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-stone-800 dark:bg-stone-950"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                        {item.name}
                      </p>
                      <a
                        href={`https://wa.me/${item.phone.replace(/[^\d]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        <span>{item.phone}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCommission(item.id)}
                      className="cursor-pointer rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {item.material} · {item.dimension} · {item.budget}
                    {item.targetDate ? ` · ${item.targetDate}` : ''}
                  </p>

                  {item.notes && (
                    <p className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs leading-relaxed text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
                      {item.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-stone-200 pt-2 text-[11px] text-stone-500 dark:border-stone-800 dark:text-stone-400">
                  <span>{item.storeName}</span>
                  <span>{formatDate(item.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
