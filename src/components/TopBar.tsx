import React from 'react';
import { Download, Languages, Moon, Sun } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import { UiLanguage, UiThemeMode } from '../types/studio';

export type WorkspaceTab = 'store' | 'studio' | 'suggestions' | 'analytics' | 'preview';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onOpenExport: () => void;
  uiLang: UiLanguage;
  onToggleUiLang: () => void;
  uiTheme: UiThemeMode;
  onToggleUiTheme: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onOpenExport,
  uiLang,
  onToggleUiLang,
  uiTheme,
  onToggleUiTheme,
}) => {
  const t = UI_COPY[uiLang];

  const navItems: { id: WorkspaceTab; label: string }[] = [
    { id: 'store', label: t.navStore },
    { id: 'studio', label: t.navStudio },
    { id: 'suggestions', label: t.navSuggestions },
    { id: 'analytics', label: t.navAnalytics },
    { id: 'preview', label: t.navPreview },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/95">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('store')}
          className="cursor-pointer whitespace-nowrap shrink-0 text-xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50"
          style={{ fontFamily: uiLang === 'ar' ? "'Cairo', sans-serif" : "'Playfair Display', serif" }}
        >
          {t.brand}
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav aria-label="Primary" className="flex items-center gap-6 overflow-x-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'border-stone-900 text-stone-950 font-semibold dark:border-stone-100 dark:text-stone-50'
                    : 'border-transparent text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Workspace Controls & Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleUiLang}
            title={uiLang === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-stone-200 px-2.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-800 dark:text-stone-200 dark:hover:bg-stone-900"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{t.langToggle}</span>
          </button>

          <button
            type="button"
            onClick={onToggleUiTheme}
            aria-label={uiTheme === 'light' ? t.themeDark : t.themeLight}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-stone-200 p-2 text-stone-700 hover:bg-stone-100 dark:border-stone-800 dark:text-stone-200 dark:hover:bg-stone-900"
          >
            {uiTheme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.exportBtn}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
