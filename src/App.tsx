/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Sliders } from 'lucide-react';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { ExportModal } from './components/ExportModal';
import { LandingRenderer } from './components/LandingRenderer';
import { RouhQuickPanel } from './components/RouhQuickPanel';
import { StudioEditor } from './components/StudioEditor';
import { ThemeStore } from './components/ThemeStore';
import { TopBar, WorkspaceTab } from './components/TopBar';
import { UI_COPY } from './data/i18n';
import {
  applyRouh35Theme,
  applyRouh50Palette,
  pickAccessibleText,
  ROUH_50_PALETTES,
} from './data/colorLibraries';
import {
  applyRouhColorTheme,
  applyTypographyPersona,
  switchConfigLanguage,
  THEME_PRESETS,
  toggleConfigLightDark,
} from './data/themes';
import {
  Hero3DMode,
  MotionRevealStyle,
  PageConfig,
  StoreLayoutMode,
  ThemePreset,
  TypographyPersona,
  UiLanguage,
  UiThemeMode,
} from './types/studio';
import {
  fetchPublishedStorefront,
  PublishedStorefrontRecord,
  publishStorefrontToServer,
  trackAnalyticsEvent,
} from './utils/analytics';

declare global {
  interface Window {
    RouhControlStudio?: {
      loadFromDatabase: (jsonOrObj: string | Record<string, unknown>) => void;
      saveToDatabase: () => string;
      getState: () => Record<string, unknown>;
    };
  }
}

const STORAGE_CONFIG_KEY = 'tiraz_studio_active_config_v2';
const STORAGE_PUBLISHED_KEY = 'tiraz_studio_published_v1';
const STORAGE_UI_LANG_KEY = 'store_lang';
const STORAGE_UI_THEME_KEY = 'tiraz_ui_theme';

function mergeWithDefaults(raw: Partial<PageConfig>): PageConfig {
  const base = THEME_PRESETS[0].config;
  return {
    ...base,
    ...raw,
    rouhThemeId: raw.rouhThemeId || base.rouhThemeId || 'default',
    storeLayout: raw.storeLayout || base.storeLayout || 'grid',
    cardRadius: typeof raw.cardRadius === 'number' ? raw.cardRadius : base.cardRadius ?? 14,
    gridGap: typeof raw.gridGap === 'number' ? raw.gridGap : base.gridGap ?? 24,
    motionStyle: raw.motionStyle || base.motionStyle || 'none',
    hero3DMode: raw.hero3DMode || base.hero3DMode || 'auto',
    tilt3D: typeof raw.tilt3D === 'boolean' ? raw.tilt3D : base.tilt3D ?? false,
    shineEffect: typeof raw.shineEffect === 'boolean' ? raw.shineEffect : base.shineEffect ?? false,
    smoothScroll: typeof raw.smoothScroll === 'boolean' ? raw.smoothScroll : base.smoothScroll ?? true,
    marqueeEnabled: typeof raw.marqueeEnabled === 'boolean' ? raw.marqueeEnabled : base.marqueeEnabled ?? false,
    marqueeText: typeof raw.marqueeText === 'string' ? raw.marqueeText : base.marqueeText,
    headingScale: typeof raw.headingScale === 'number' ? raw.headingScale : base.headingScale ?? 100,
    bodyScale: typeof raw.bodyScale === 'number' ? raw.bodyScale : base.bodyScale ?? 100,
    headingWeight: typeof raw.headingWeight === 'number' ? raw.headingWeight : base.headingWeight ?? 700,
    bodyWeight: typeof raw.bodyWeight === 'number' ? raw.bodyWeight : base.bodyWeight ?? 400,
    sectionOrder:
      Array.isArray(raw.sectionOrder) && raw.sectionOrder.length > 0
        ? raw.sectionOrder
        : base.sectionOrder,
    offers: Array.isArray(raw.offers) ? raw.offers : base.offers,
    downloads: Array.isArray(raw.downloads) ? raw.downloads : base.downloads,
    extraMedia: Array.isArray(raw.extraMedia) ? raw.extraMedia : base.extraMedia,
    artistCustomLinks: Array.isArray(raw.artistCustomLinks)
      ? raw.artistCustomLinks
      : base.artistCustomLinks,
    colors: { ...base.colors, ...(raw.colors || {}) },
    heroMedia: { ...base.heroMedia, ...(raw.heroMedia || {}) },
    video: { ...base.video, ...(raw.video || {}) },
    visibility: { ...base.visibility, ...(raw.visibility || {}) },
    commission: base.commission
      ? { ...base.commission, ...(raw.commission || {}) }
      : raw.commission,
    qrCard: base.qrCard ? { ...base.qrCard, ...(raw.qrCard || {}) } : raw.qrCard,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('store');
  const [exportOpen, setExportOpen] = useState(false);

  const [uiLang, setUiLang] = useState<UiLanguage>(() => {
    const saved = localStorage.getItem(STORAGE_UI_LANG_KEY);
    return saved === 'en' ? 'en' : 'ar';
  });

  const [uiTheme, setUiTheme] = useState<UiThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_UI_THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [config, setConfig] = useState<PageConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
      if (saved) {
        return mergeWithDefaults(JSON.parse(saved) as Partial<PageConfig>);
      }
    } catch {
      // ignore storage errors
    }
    return THEME_PRESETS[0].config;
  });

  const [publishedRecord, setPublishedRecord] = useState<PublishedStorefrontRecord | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PUBLISHED_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PublishedStorefrontRecord;
        if (parsed?.config) {
          return { ...parsed, config: mergeWithDefaults(parsed.config) };
        }
      }
    } catch {
      // ignore storage errors
    }
    return null;
  });
  const [previewSource, setPreviewSource] = useState<'draft' | 'published'>('draft');
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedStorefront().then((serverPub) => {
      if (!active || !serverPub?.config) return;
      const normalized: PublishedStorefrontRecord = {
        ...serverPub,
        config: mergeWithDefaults(serverPub.config),
      };
      setPublishedRecord(normalized);
      try {
        localStorage.setItem(STORAGE_PUBLISHED_KEY, JSON.stringify(normalized));
      } catch {
        // ignore storage errors
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const hasUnpublishedChanges = useMemo(() => {
    if (!publishedRecord?.config) return true;
    return JSON.stringify(config) !== JSON.stringify(publishedRecord.config);
  }, [config, publishedRecord]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', uiLang);
    document.documentElement.setAttribute('dir', uiLang === 'ar' ? 'rtl' : 'ltr');
    localStorage.setItem(STORAGE_UI_LANG_KEY, uiLang);
  }, [uiLang]);

  useEffect(() => {
    if (uiTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_UI_THEME_KEY, uiTheme);
  }, [uiTheme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-typography', config.typographyPersona || 'heritage');
    document.documentElement.setAttribute('data-layout', config.storeLayout || 'grid');
    try {
      localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
    } catch {
      // ignore storage quota errors
    }

    const toVendorPayload = () => ({
      theme: config.rouhThemeId || 'aswan-clay',
      typography: config.typographyPersona || 'heritage',
      layout: config.storeLayout || 'grid',
      motion: config.motionStyle || 'none',
      hero3DMode: config.hero3DMode || 'auto',
      tilt3D: config.tilt3D ?? false,
      shineEffect: config.shineEffect ?? false,
      smoothScroll: config.smoothScroll ?? true,
      marqueeEnabled: config.marqueeEnabled ?? false,
      marqueeText: config.marqueeText || '',
      borderRadius: `${config.cardRadius ?? 14}px`,
      gridGap: `${config.gridGap ?? 24}px`,
      headingScale: config.headingScale ?? 100,
      bodyScale: config.bodyScale ?? 100,
      headingWeight: config.headingWeight ?? 700,
      bodyWeight: config.bodyWeight ?? 400,
      arHeadingFont: config.arHeadingFont,
      arBodyFont: config.arBodyFont,
      enHeadingFont: config.enHeadingFont,
      enBodyFont: config.enBodyFont,
      offerDisplayMode: config.offerDisplayMode,
      sectionOrder: config.sectionOrder,
      accentColor: config.colors.accent,
      showArtistStory: config.visibility.artistStory,
      lang: config.language,
    });

    window.RouhControlStudio = {
      getState: toVendorPayload,
      saveToDatabase: () => JSON.stringify(toVendorPayload()),
      loadFromDatabase: (rawInput) => {
        try {
          const parsed =
            typeof rawInput === 'string'
              ? (JSON.parse(rawInput) as Record<string, unknown>)
              : rawInput;
          if (!parsed || typeof parsed !== 'object') return;

          setConfig((prev) => {
            let next = { ...prev };
            const themeKey = (parsed.theme || parsed.rouhThemeId) as string | undefined;
            if (themeKey) {
              if (ROUH_50_PALETTES.some((p) => p.id === themeKey)) {
                next = applyRouh50Palette(next, themeKey);
              } else {
                const as35 = applyRouh35Theme(next, themeKey);
                next =
                  as35 !== next
                    ? as35
                    : applyRouhColorTheme(next, themeKey);
              }
            }
            const typo = (parsed.typography || parsed.typographyPersona) as
              | TypographyPersona
              | undefined;
            if (typo) {
              next = applyTypographyPersona(next, typo);
            }
            const lay = (parsed.layout || parsed.storeLayout) as StoreLayoutMode | undefined;
            if (lay && ['grid', 'masonry', 'editorial', 'bento'].includes(lay)) {
              next = { ...next, storeLayout: lay };
            }
            const motion = (parsed.motion || parsed.motionStyle) as MotionRevealStyle | undefined;
            if (motion && ['none', 'smooth-up', 'slide-sides', 'zoom-in', 'flip-3d'].includes(motion)) {
              next = { ...next, motionStyle: motion };
            }
            const h3d = parsed.hero3DMode as Hero3DMode | undefined;
            if (h3d && ['auto', '3d', 'static'].includes(h3d)) {
              next = { ...next, hero3DMode: h3d };
            }
            if (typeof parsed.tilt3D === 'boolean') {
              next = { ...next, tilt3D: parsed.tilt3D };
            }
            if (typeof parsed.shineEffect === 'boolean') {
              next = { ...next, shineEffect: parsed.shineEffect };
            }
            if (typeof parsed.smoothScroll === 'boolean') {
              next = { ...next, smoothScroll: parsed.smoothScroll };
            }
            if (typeof parsed.marqueeEnabled === 'boolean') {
              next = { ...next, marqueeEnabled: parsed.marqueeEnabled };
            }
            if (typeof parsed.marqueeText === 'string') {
              next = { ...next, marqueeText: parsed.marqueeText };
            }
            const rawRadius = parsed.borderRadius ?? parsed.cardRadius;
            if (typeof rawRadius === 'number') {
              next = { ...next, cardRadius: rawRadius };
            } else if (typeof rawRadius === 'string' && parseInt(rawRadius, 10) >= 0) {
              next = { ...next, cardRadius: parseInt(rawRadius, 10) };
            }
            const rawGap = parsed.gridGap;
            if (typeof rawGap === 'number') {
              next = { ...next, gridGap: rawGap };
            } else if (typeof rawGap === 'string' && parseInt(rawGap, 10) >= 0) {
              next = { ...next, gridGap: parseInt(rawGap, 10) };
            }
            if (typeof parsed.headingScale === 'number') {
              next = { ...next, headingScale: parsed.headingScale };
            }
            if (typeof parsed.bodyScale === 'number') {
              next = { ...next, bodyScale: parsed.bodyScale };
            }
            if (typeof parsed.headingWeight === 'number') {
              next = { ...next, headingWeight: parsed.headingWeight };
            }
            if (typeof parsed.bodyWeight === 'number') {
              next = { ...next, bodyWeight: parsed.bodyWeight };
            }
            if (typeof parsed.arHeadingFont === 'string' && parsed.arHeadingFont.trim()) {
              next = { ...next, arHeadingFont: parsed.arHeadingFont.trim() };
            }
            if (typeof parsed.arBodyFont === 'string' && parsed.arBodyFont.trim()) {
              next = { ...next, arBodyFont: parsed.arBodyFont.trim() };
            }
            if (typeof parsed.enHeadingFont === 'string' && parsed.enHeadingFont.trim()) {
              next = { ...next, enHeadingFont: parsed.enHeadingFont.trim() };
            }
            if (typeof parsed.enBodyFont === 'string' && parsed.enBodyFont.trim()) {
              next = { ...next, enBodyFont: parsed.enBodyFont.trim() };
            }
            if (typeof parsed.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.accentColor)) {
              next = {
                ...next,
                colors: {
                  ...next.colors,
                  accent: parsed.accentColor,
                  accentText: pickAccessibleText(parsed.accentColor, '#FFFFFF', '#111111'),
                },
              };
            }
            if (typeof parsed.showArtistStory === 'boolean') {
              next = {
                ...next,
                visibility: { ...next.visibility, artistStory: parsed.showArtistStory },
              };
            }
            const lang = (parsed.lang || parsed.language) as 'ar' | 'en' | undefined;
            if (lang === 'ar' || lang === 'en') {
              next = switchConfigLanguage(next, lang);
            }
            return next;
          });
        } catch {
          // ignore malformed external JSON
        }
      },
    };
  }, [config]);

  useEffect(() => {
    if (activeTab === 'preview') {
      trackAnalyticsEvent('page_view', config.brandName || config.themeId, config.themeId);
    }
  }, [activeTab, config.brandName, config.themeId]);

  const handleToggleUiLang = () => {
    const nextLang: UiLanguage = uiLang === 'ar' ? 'en' : 'ar';
    setUiLang(nextLang);
    setConfig((prev) => switchConfigLanguage(prev, nextLang));
  };

  const handleToggleUiTheme = () => {
    const nextMode: UiThemeMode = uiTheme === 'light' ? 'dark' : 'light';
    setUiTheme(nextMode);
  };

  const handleCustomizeTheme = (theme: ThemePreset) => {
    let next = JSON.parse(JSON.stringify(theme.config)) as PageConfig;
    next = switchConfigLanguage(next, uiLang);
    setConfig(next);
    setActiveTab('studio');
  };

  const handleResetTheme = () => {
    const matched = THEME_PRESETS.find((t) => t.id === config.themeId) || THEME_PRESETS[0];
    let next = JSON.parse(JSON.stringify(matched.config)) as PageConfig;
    next = switchConfigLanguage(next, uiLang);
    if (uiTheme === 'dark') {
      next = toggleConfigLightDark(next, 'dark');
    }
    const root = document.documentElement;
    root.removeAttribute('data-theme');
    ['--bg-main', '--bg-secondary', '--bg-card', '--accent-secondary', '--accent-primary', '--text-primary', '--text-secondary', '--border-color'].forEach((prop) =>
      root.style.removeProperty(prop)
    );
    setConfig(next);
  };

  const handlePublishLive = async () => {
    setIsPublishing(true);
    try {
      const res = await publishStorefrontToServer({
        brandName: config.brandName || config.themeId,
        themeId: config.themeId,
        config,
      });
      const record: PublishedStorefrontRecord =
        res.ok && res.published
          ? { ...res.published, config: mergeWithDefaults(res.published.config) }
          : {
              brandName: config.brandName || config.themeId,
              themeId: config.themeId,
              config: JSON.parse(JSON.stringify(config)) as PageConfig,
              publishedAt: new Date().toISOString(),
            };
      setPublishedRecord(record);
      try {
        localStorage.setItem(STORAGE_PUBLISHED_KEY, JSON.stringify(record));
      } catch {
        // ignore quota errors
      }
    } finally {
      setIsPublishing(false);
    }
  };

  const handleRevertToPublished = () => {
    if (!publishedRecord?.config) return;
    setConfig(mergeWithDefaults(JSON.parse(JSON.stringify(publishedRecord.config))));
  };

  const previewConfig: PageConfig =
    previewSource === 'published' && publishedRecord?.config
      ? mergeWithDefaults(publishedRecord.config)
      : config;

  const t = UI_COPY[uiLang];

  return (
    <>
      {activeTab === 'preview' ? (
        <div className="overscroll-x-none touch-pan-y relative min-h-screen overflow-x-clip">
          <LandingRenderer config={previewConfig} />

          <RouhQuickPanel
            config={config}
            uiLang={uiLang}
            onChange={(updater) => {
              setPreviewSource('draft');
              setConfig((prev) => updater(prev));
            }}
            onResetTheme={handleResetTheme}
            onOpenExport={() => setExportOpen(true)}
            publishedAt={publishedRecord?.publishedAt || null}
            hasUnpublishedChanges={hasUnpublishedChanges}
            onPublishLive={handlePublishLive}
            onRevertToPublished={handleRevertToPublished}
            isPublishing={isPublishing}
          />

          {/* Floating Return & Draft/Published Switch Bar for Fullscreen Preview */}
          <div className="fixed bottom-5 right-5 z-50 flex flex-wrap items-center gap-2 rounded-xl border border-stone-300 bg-white/95 p-1.5 shadow-xl backdrop-blur-md dark:border-stone-700 dark:bg-stone-900/95">
            {publishedRecord && (
              <div className="flex items-center rounded-lg border border-stone-200 bg-stone-100 p-0.5 dark:border-stone-700 dark:bg-stone-950">
                <button
                  type="button"
                  onClick={() => setPreviewSource('draft')}
                  className={`cursor-pointer rounded-md px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                    previewSource === 'draft'
                      ? 'bg-white text-stone-900 shadow-xs dark:bg-stone-800 dark:text-stone-100'
                      : 'text-stone-500 hover:text-stone-900 dark:text-stone-400'
                  }`}
                >
                  {uiLang === 'ar' ? 'المسودة' : 'Draft'}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewSource('published')}
                  className={`cursor-pointer rounded-md px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                    previewSource === 'published'
                      ? 'bg-emerald-700 text-white shadow-xs dark:bg-emerald-600'
                      : 'text-stone-500 hover:text-stone-900 dark:text-stone-400'
                  }`}
                >
                  {uiLang === 'ar' ? 'المنشور للجمهور' : 'Published Live'}
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('studio')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950"
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>{t.returnStudio}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('store')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>{t.themeLibrary}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="min-h-screen bg-stone-50 text-stone-900 transition-colors duration-200 dark:bg-stone-950 dark:text-stone-100">
          <TopBar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onOpenExport={() => setExportOpen(true)}
            uiLang={uiLang}
            onToggleUiLang={handleToggleUiLang}
            uiTheme={uiTheme}
            onToggleUiTheme={handleToggleUiTheme}
          />

          {activeTab === 'store' && (
            <ThemeStore
              themes={THEME_PRESETS}
              activeThemeId={config.themeId}
              uiLang={uiLang}
              onCustomizeTheme={handleCustomizeTheme}
            />
          )}

          {activeTab === 'suggestions' && (
            <ThemeStore
              themes={THEME_PRESETS}
              activeThemeId={config.themeId}
              onlySuggestions
              uiLang={uiLang}
              onCustomizeTheme={handleCustomizeTheme}
            />
          )}

          {activeTab === 'studio' && (
            <StudioEditor
              config={config}
              uiLang={uiLang}
              onChange={(updater) => setConfig((prev) => updater(prev))}
              onResetTheme={handleResetTheme}
              onOpenFullscreen={() => setActiveTab('preview')}
              publishedAt={publishedRecord?.publishedAt || null}
              hasUnpublishedChanges={hasUnpublishedChanges}
              onPublishLive={handlePublishLive}
              onRevertToPublished={handleRevertToPublished}
              isPublishing={isPublishing}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboard
              config={config}
              uiLang={uiLang}
              onLoadConfigFromServer={(loaded) => {
                setConfig(mergeWithDefaults(loaded));
                setActiveTab('studio');
              }}
            />
          )}
        </div>
      )}

      {exportOpen && (
        <ExportModal
          config={config}
          uiLang={uiLang}
          onClose={() => setExportOpen(false)}
          onImportConfig={(imported) => {
            setConfig(mergeWithDefaults(imported));
            setActiveTab('studio');
          }}
        />
      )}
    </>
  );
}
