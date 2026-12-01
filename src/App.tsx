/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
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
  MotionRevealStyle,
  PageConfig,
  StoreLayoutMode,
  ThemePreset,
  TypographyPersona,
  UiLanguage,
  UiThemeMode,
} from './types/studio';
import { trackAnalyticsEvent } from './utils/analytics';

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
    tilt3D: typeof raw.tilt3D === 'boolean' ? raw.tilt3D : base.tilt3D ?? false,
    shineEffect: typeof raw.shineEffect === 'boolean' ? raw.shineEffect : base.shineEffect ?? false,
    smoothScroll: typeof raw.smoothScroll === 'boolean' ? raw.smoothScroll : base.smoothScroll ?? true,
    marqueeEnabled: typeof raw.marqueeEnabled === 'boolean' ? raw.marqueeEnabled : base.marqueeEnabled ?? false,
    marqueeText: typeof raw.marqueeText === 'string' ? raw.marqueeText : base.marqueeText,
    headingScale: typeof raw.headingScale === 'number' ? raw.headingScale : base.headingScale ?? 100,
    bodyScale: typeof raw.bodyScale === 'number' ? raw.bodyScale : base.bodyScale ?? 100,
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
      tilt3D: config.tilt3D ?? false,
      shineEffect: config.shineEffect ?? false,
      smoothScroll: config.smoothScroll ?? true,
      marqueeEnabled: config.marqueeEnabled ?? false,
      marqueeText: config.marqueeText || '',
      borderRadius: `${config.cardRadius ?? 14}px`,
      gridGap: `${config.gridGap ?? 24}px`,
      headingScale: config.headingScale ?? 100,
      bodyScale: config.bodyScale ?? 100,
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

  const t = UI_COPY[uiLang];

  return (
    <>
      {activeTab === 'preview' ? (
        <div className="overscroll-x-none touch-pan-y relative min-h-screen overflow-x-clip">
          <LandingRenderer config={config} />

          <RouhQuickPanel
            config={config}
            uiLang={uiLang}
            onChange={(updater) => setConfig((prev) => updater(prev))}
            onResetTheme={handleResetTheme}
            onOpenExport={() => setExportOpen(true)}
          />

          {/* Subtle Floating Return Bar for Fullscreen Preview */}
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-stone-300 bg-white/95 p-1.5 shadow-xl backdrop-blur-md dark:border-stone-700 dark:bg-stone-900/95">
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
