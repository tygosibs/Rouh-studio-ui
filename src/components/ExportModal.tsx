import React, { useState } from 'react';
import { Check, Code2, Copy, Download, Upload, X } from 'lucide-react';
import { generateTweakcnCss } from '../data/colorLibraries';
import { PageConfig, UiLanguage } from '../types/studio';
import { generateStandaloneHtml } from '../utils/exportHtml';

interface ExportModalProps {
  config: PageConfig;
  uiLang: UiLanguage;
  onClose: () => void;
  onImportConfig: (nextConfig: PageConfig) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  config,
  uiLang,
  onClose,
  onImportConfig,
}) => {
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedCss, setCopiedCss] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const isAr = uiLang === 'ar';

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

  const handleCopyCss = async () => {
    await navigator.clipboard.writeText(
      generateTweakcnCss(config.colors, config.cardRadius ?? 14)
    );
    setCopiedCss(true);
    window.setTimeout(() => setCopiedCss(false), 2000);
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importText);
      if (!parsed || typeof parsed !== 'object' || !parsed.colors || !parsed.heroTitle) {
        setImportError(
          isAr
            ? 'صيغة الإعدادات غير مكتملة، تأكد من لصق ملف JSON صحيح.'
            : 'Incomplete configuration JSON.'
        );
        return;
      }
      onImportConfig(parsed as PageConfig);
      onClose();
    } catch {
      setImportError(
        isAr ? 'تعذر قراءة الكود، تأكد من صحة تنسيق JSON.' : 'Invalid JSON format.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <Code2 className="h-4 w-4 text-stone-700 dark:text-stone-300" />
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-50">
              {isAr ? 'تصدير ومشاركة الصفحة' : 'Export & Share Landing Page'}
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

        <div className="space-y-6 p-6">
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
                    ? 'نسخ متغيرات CSS (Tweakcn)'
                    : 'Copy CSS Variables'}
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                {isAr ? 'نسخ أو استيراد إعدادات التصميم (JSON)' : 'Copy or Import Design JSON'}
              </h3>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                {copiedJson ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedJson ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ الإعدادات' : 'Copy JSON'}</span>
              </button>
            </div>

            <textarea
              rows={4}
              dir="ltr"
              value={importText}
              onChange={(e) => {
                setImportText(e.target.value);
                setImportError('');
              }}
              placeholder={isAr ? 'ألصق كود JSON هنا لاستعادة تصميم سابق...' : 'Paste JSON config here to restore...'}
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
      </div>
    </div>
  );
};
