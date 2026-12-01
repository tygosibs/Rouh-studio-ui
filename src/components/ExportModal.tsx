import React, { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Database,
  Download,
  FileCode2,
  Terminal,
  Upload,
  X,
} from 'lucide-react';
import { generateTweakcnCss } from '../data/colorLibraries';
import { PageConfig, UiLanguage } from '../types/studio';
import { generateStandaloneHtml } from '../utils/exportHtml';

interface ExportModalProps {
  config: PageConfig;
  uiLang: UiLanguage;
  onClose: () => void;
  onImportConfig: (nextConfig: PageConfig) => void;
}

type ExportTab = 'export' | 'sdk';

const SDK_PACKAGE_FILES = [
  {
    name: 'css/rouh-35-themes.css',
    href: '/rouh-control-studio/css/rouh-35-themes.css',
    descAr: '٣٥+ سمة ألوان متكاملة ومتوازنة التباين',
    descEn: '35+ contrast-balanced full CSS themes',
  },
  {
    name: 'css/rouh-typography.css',
    href: '/rouh-control-studio/css/rouh-typography.css',
    descAr: 'موسوعة ١٤ خطاً عربياً وإنجليزياً مع RTL/LTR',
    descEn: '14 Arabic & English font pairings + RTL/LTR',
  },
  {
    name: 'css/rouh-layouts.css',
    href: '/rouh-control-studio/css/rouh-layouts.css',
    descAr: '٤ تخطيطات: Grid, Masonry, Editorial, Bento',
    descEn: 'Grid, Masonry, Editorial & Bento layouts',
  },
  {
    name: 'css/rouh-animations.css',
    href: '/rouh-control-studio/css/rouh-animations.css',
    descAr: 'محرك حركات التمرير، البريق، والشريط المتحرك Marquee',
    descEn: 'Scroll reveals, luxury shine & running marquee CSS',
  },
  {
    name: 'css/rouh-drawer.css',
    href: '/rouh-control-studio/css/rouh-drawer.css',
    descAr: 'تنسيقات معزولة للوحة التحكم العائمة',
    descEn: 'Scoped CSS styles for the floating drawer',
  },
  {
    name: 'js/rouh-50-palettes.js',
    href: '/rouh-control-studio/js/rouh-50-palettes.js',
    descAr: '٥٠ باليت ألوان منتقاة ومحرك تطبيق فوري',
    descEn: '50 curated 5-color palettes & applicator',
  },
  {
    name: 'js/rouh-motion.js',
    href: '/rouh-control-studio/js/rouh-motion.js',
    descAr: 'محرك تقاطع التمرير وميلان 3D المعاير بالماوس',
    descEn: 'IntersectionObserver reveal & calibrated 3D tilt engine',
  },
  {
    name: 'js/rouh-studio.js',
    href: '/rouh-control-studio/js/rouh-studio.js',
    descAr: 'محرك الحالة و loadFromDatabase / saveToDatabase',
    descEn: 'Core state manager & DB JSON API',
  },
];

export const ExportModal: React.FC<ExportModalProps> = ({
  config,
  uiLang,
  onClose,
  onImportConfig,
}) => {
  const [activeTab, setActiveTab] = useState<ExportTab>('export');
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedDbJson, setCopiedDbJson] = useState(false);
  const [copiedCss, setCopiedCss] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const isAr = uiLang === 'ar';

  const compactVendorJson = useMemo(
    () =>
      JSON.stringify({
        theme: config.rouhThemeId || 'aswan-clay',
        typography: config.typographyPersona || 'heritage',
        layout: config.storeLayout || 'grid',
        motion: config.motionStyle || 'none',
        tilt3D: Boolean(config.tilt3D),
        shineEffect: Boolean(config.shineEffect),
        smoothScroll: config.smoothScroll !== false,
        marqueeEnabled: Boolean(config.marqueeEnabled),
        marqueeText: config.marqueeText || '',
        borderRadius: `${config.cardRadius ?? 14}px`,
        gridGap: `${config.gridGap ?? 24}px`,
        accentColor: config.colors.accent,
        showArtistStory: config.visibility.artistStory,
        lang: config.language,
      }),
    [config]
  );

  const integrationSnippet = useMemo(
    () => `<!-- 1. Stylesheets & Fonts -->
<link rel="stylesheet" href="/rouh-control-studio/css/rouh-35-themes.css">
<link rel="stylesheet" href="/rouh-control-studio/css/rouh-typography.css">
<link rel="stylesheet" href="/rouh-control-studio/css/rouh-layouts.css">
<link rel="stylesheet" href="/rouh-control-studio/css/rouh-animations.css">
<link rel="stylesheet" href="/rouh-control-studio/css/rouh-drawer.css">

<!-- 2. Core Engine, Motion & 50 Palettes -->
<script src="/rouh-control-studio/js/rouh-50-palettes.js"></script>
<script src="/rouh-control-studio/js/rouh-motion.js"></script>
<script src="/rouh-control-studio/js/rouh-studio.js"></script>

<script>
  // Load saved vendor settings from database
  const savedVendorConfig = '${compactVendorJson}';
  RouhControlStudio.loadFromDatabase(savedVendorConfig);

  // Export updated settings to save to backend API (/api/store-configs)
  const jsonToSave = RouhControlStudio.saveToDatabase();
</script>`,
    [compactVendorJson]
  );

  const handleDownloadHtml = () => {
    const html = generateStandaloneHtml(config);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.themeId || 'landing-page'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    setCopiedJson(true);
    window.setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleCopyDbJson = async () => {
    await navigator.clipboard.writeText(compactVendorJson);
    setCopiedDbJson(true);
    window.setTimeout(() => setCopiedDbJson(false), 2000);
  };

  const handleCopyCss = async () => {
    await navigator.clipboard.writeText(
      generateTweakcnCss(config.colors, config.cardRadius ?? 14)
    );
    setCopiedCss(true);
    window.setTimeout(() => setCopiedCss(false), 2000);
  };

  const handleCopySnippet = async () => {
    await navigator.clipboard.writeText(integrationSnippet);
    setCopiedSnippet(true);
    window.setTimeout(() => setCopiedSnippet(false), 2000);
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importText);
      if (!parsed || typeof parsed !== 'object') {
        setImportError(isAr ? 'تنسيق JSON غير صالح.' : 'Invalid JSON object.');
        return;
      }

      // Support both full PageConfig JSON and compact SDK DB JSON
      if (parsed.colors && parsed.heroTitle) {
        onImportConfig(parsed as PageConfig);
        onClose();
        return;
      }

      if (parsed.theme || parsed.layout || parsed.typography) {
        window.RouhControlStudio?.loadFromDatabase(parsed);
        onClose();
        return;
      }

      setImportError(
        isAr
          ? 'صيغة الإعدادات غير مكتملة، تأكد من لصق JSON الكامل أو كود قاعدة البيانات المختصر.'
          : 'Incomplete configuration JSON.'
      );
    } catch {
      setImportError(
        isAr ? 'تعذر قراءة الكود، تأكد من صحة تنسيق JSON.' : 'Invalid JSON format.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <Code2 className="h-4 w-4 text-stone-700 dark:text-stone-300" />
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-50">
              {isAr ? 'تصدير الصفحة وحزمة المطورين' : 'Export & SDK Integration'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 2 Tabs */}
        <div className="grid grid-cols-2 gap-1.5 border-b border-stone-200 bg-stone-50 px-6 py-2.5 dark:border-stone-800 dark:bg-stone-950">
          <button
            type="button"
            onClick={() => setActiveTab('export')}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition-colors ${
              activeTab === 'export'
                ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
                : 'text-stone-600 hover:bg-stone-200/70 dark:text-stone-400 dark:hover:bg-stone-800'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isAr ? 'تصدير HTML وإعدادات JSON' : 'HTML & JSON Export'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sdk')}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition-colors ${
              activeTab === 'sdk'
                ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
                : 'text-stone-600 hover:bg-stone-200/70 dark:text-stone-400 dark:hover:bg-stone-800'
            }`}
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>{isAr ? 'حزمة المطورين وقاعدة البيانات (SDK)' : 'SDK & Database Integration'}</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="studio-scroll flex-1 overflow-y-auto p-6">
          {activeTab === 'export' ? (
            <div className="space-y-6">
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-stone-800 dark:bg-stone-950">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {isAr ? 'تحميل الصفحة كملف HTML مستقل' : 'Download Standalone HTML File'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                  {isAr
                    ? 'ملف جاهز للرفع مباشرة، يتضمن نظام الخطوط العربي والإنجليزي، الألوان، الصور، مشغّل الفيديو المدمج، والواتساب.'
                    : 'Ready-to-host standalone HTML including the Bilingual Typography System, colors, media, smart video, and WhatsApp.'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{isAr ? 'تنزيل ملف HTML' : 'Download HTML'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyCss}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
                  >
                    {copiedCss ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {copiedCss
                        ? isAr
                          ? 'تم نسخ متغيرات CSS'
                          : 'Copied CSS Vars'
                        : isAr
                        ? 'نسخ متغيرات CSS'
                        : 'Copy CSS Variables'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                    {isAr ? 'نسخ أو استيراد إعدادات التصميم (JSON)' : 'Copy or Import Design JSON'}
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyDbJson}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
                    >
                      {copiedDbJson ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Database className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedDbJson
                          ? isAr
                            ? 'تم نسخ DB JSON'
                            : 'Copied DB JSON'
                          : isAr
                          ? 'نسخ JSON مختصر لقاعدة البيانات'
                          : 'Copy Compact DB JSON'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyJson}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
                    >
                      {copiedJson ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedJson
                          ? isAr
                            ? 'تم النسخ'
                            : 'Copied'
                          : isAr
                          ? 'نسخ JSON الكامل'
                          : 'Copy Full JSON'}
                      </span>
                    </button>
                  </div>
                </div>

                <textarea
                  rows={4}
                  dir="ltr"
                  value={importText}
                  onChange={(e) => {
                    setImportText(e.target.value);
                    setImportError('');
                  }}
                  placeholder={
                    isAr
                      ? 'ألصق كود JSON الكامل أو كود قاعدة البيانات المختصر هنا...'
                      : 'Paste Full PageConfig JSON or Compact Vendor DB JSON...'
                  }
                  className="w-full rounded-xl border border-stone-200 bg-white p-3 font-mono text-xs text-stone-800 focus:border-stone-900 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200"
                />
                {importError && <p className="text-xs font-medium text-red-600">{importError}</p>}

                {importText.trim() && (
                  <button
                    type="button"
                    onClick={handleImport}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-900 px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-stone-900 hover:text-white dark:border-stone-200 dark:text-stone-100 dark:hover:bg-stone-100 dark:hover:text-stone-950"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{isAr ? 'تطبيق الإعدادات المستوردة' : 'Apply Imported Config'}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Quick DB Integration Code */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                      {isAr
                        ? 'ربط قاعدة البيانات والتحميل الفوري (Vanilla JS / Laravel / React)'
                        : 'Database Integration & Quick Start'}
                    </h3>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400">
                      {isAr
                        ? 'كود جاهز للربط مع أي Backend عبر RouhControlStudio.loadFromDatabase و saveToDatabase.'
                        : 'Drop-in visual layer compatible with PHP, Node.js, Laravel, Next.js, and static sites.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySnippet}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950"
                  >
                    {copiedSnippet ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedSnippet ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ الكود' : 'Copy Code')}</span>
                  </button>
                </div>

                <pre
                  dir="ltr"
                  className="studio-scroll max-h-52 overflow-auto rounded-xl border border-stone-200 bg-stone-950 p-3.5 font-mono text-[11px] leading-relaxed text-emerald-300 dark:border-stone-800"
                >
                  {integrationSnippet}
                </pre>
              </div>

              {/* Modular Package Files */}
              <div className="space-y-2.5 border-t border-stone-200 pt-4 dark:border-stone-800">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {isAr ? 'ملفات الحزمة المعيارية (rouh-control-studio/)' : 'Modular SDK Package Files'}
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SDK_PACKAGE_FILES.map((file) => (
                    <a
                      key={file.name}
                      href={file.href}
                      download
                      className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 p-3 transition-colors hover:border-stone-400 hover:bg-white dark:border-stone-800 dark:bg-stone-950 dark:hover:border-stone-700"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-stone-900 dark:text-stone-100">
                          <FileCode2 className="h-3.5 w-3.5 shrink-0 text-stone-500" />
                          <span className="truncate">{file.name}</span>
                        </div>
                        <p className="mt-0.5 truncate text-[10px] text-stone-500 dark:text-stone-400">
                          {isAr ? file.descAr : file.descEn}
                        </p>
                      </div>
                      <Download className="h-3.5 w-3.5 shrink-0 text-stone-500" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
