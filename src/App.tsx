/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ArrowRight, Sliders } from 'lucide-react';
import { ExportModal } from './components/ExportModal';
import { LandingRenderer } from './components/LandingRenderer';
import { RouhQuickPanel } from './components/RouhQuickPanel';
import { StudioEditor } from './components/StudioEditor';
import { ThemeStore } from './components/ThemeStore';
import { TopBar, WorkspaceTab } from './components/TopBar';
import { UI_COPY } from './data/i18n';
import { switchConfigLanguage, THEME_PRESETS, toggleConfigLightDark } from './data/themes';
import { PageConfig, ThemePreset, UiLanguage, UiThemeMode } from './types/studio';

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
  }, [config]);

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
        <div className="relative min-h-screen">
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
