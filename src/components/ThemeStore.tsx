import React, { useMemo, useState } from 'react';
import { Anchor, Eye, Layers, Moon, Search, Sliders, Sun, X, Zap } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import { switchConfigLanguage, toggleConfigLightDark } from '../data/themes';
import { MotionNature, ThemeCategory, ThemePreset, UiLanguage } from '../types/studio';
import { LandingRenderer } from './LandingRenderer';
import { ThemeCardPreview } from './ThemeCardPreview';

interface ThemeStoreProps {
  themes: ThemePreset[];
  activeThemeId: string;
  onlySuggestions?: boolean;
  uiLang: UiLanguage;
  onCustomizeTheme: (theme: ThemePreset) => void;
}

export const ThemeStore: React.FC<ThemeStoreProps> = ({
  themes,
  activeThemeId,
  onlySuggestions = false,
  uiLang,
  onCustomizeTheme,
}) => {
  const t = UI_COPY[uiLang];
  const [selectedCategory, setSelectedCategory] = useState<'all' | ThemeCategory>(
    onlySuggestions ? 'contemporary' : 'all'
  );
  const [motionFilter, setMotionFilter] = useState<'all' | MotionNature>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTheme, setPreviewTheme] = useState<ThemePreset | null>(null);
  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>('dark');
  const [previewLang, setPreviewLang] = useState<'ar' | 'en'>(uiLang);

  const categories: { id: 'all' | ThemeCategory; label: string }[] = [
    { id: 'all', label: t.catAll },
    { id: 'creative', label: t.catCreative },
    { id: 'saas', label: t.catSaas },
    { id: 'product', label: t.catProduct },
    { id: 'contemporary', label: t.catContemporary },
  ];

  const categoryLabels: Record<ThemeCategory, string> = {
    creative: t.catCreative,
    saas: t.catSaas,
    product: t.catProduct,
    contemporary: t.catContemporary,
  };

  const filteredThemes = useMemo(() => {
    return themes.filter((item) => {
      if (onlySuggestions && !item.isContemporarySuggestion) return false;
      if (!onlySuggestions && selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (motionFilter !== 'all' && item.motionNature !== motionFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.nameEn.toLowerCase().includes(q) ||
          item.sourceRepo.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.summaryEn.toLowerCase().includes(q) ||
          (item.motionNature === 'kinetic' ? 'متحرك kinetic 3d' : 'ثابت static').includes(q)
        );
      }
      return true;
    });
  }, [themes, onlySuggestions, selectedCategory, motionFilter, searchQuery]);

  const staticGroup = useMemo(
    () => filteredThemes.filter((item) => item.motionNature === 'static'),
    [filteredThemes]
  );

  const kineticGroup = useMemo(
    () => filteredThemes.filter((item) => item.motionNature === 'kinetic'),
    [filteredThemes]
  );

  const openPreview = (theme: ThemePreset) => {
    setPreviewTheme(theme);
    setPreviewMode(theme.config.colors.mode);
    setPreviewLang(uiLang);
  };

  const renderedPreviewConfig = useMemo(() => {
    if (!previewTheme) return null;
    let next = switchConfigLanguage(previewTheme.config, previewLang);
    next = toggleConfigLightDark(next, previewMode);
    return next;
  }, [previewTheme, previewLang, previewMode]);

  const renderThemeCard = (theme: ThemePreset) => {
    const isActive = theme.id === activeThemeId;
    const isKinetic = theme.motionNature === 'kinetic';

    return (
      <article
        key={theme.id}
        className={`group flex flex-col justify-between overflow-hidden rounded-2xl border bg-white transition-all duration-200 hover:shadow-md dark:bg-stone-900 ${
          isActive
            ? 'border-stone-900 ring-1 ring-stone-900 dark:border-stone-100 dark:ring-stone-100'
            : 'border-stone-200 dark:border-stone-800'
        }`}
      >
        <div>
          <ThemeCardPreview theme={theme} />

          <div className="p-5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-2 text-stone-500 dark:text-stone-400">
                <span className="shrink-0">{categoryLabels[theme.category]}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate font-mono text-[11px]" dir="ltr">
                  {theme.sourceRepo}
                </span>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                  isKinetic
                    ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'border-stone-200 bg-stone-100 text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200'
                }`}
              >
                {isKinetic ? (
                  <Zap className="h-3 w-3" />
                ) : (
                  <Anchor className="h-3 w-3" />
                )}
                <span>{isKinetic ? t.kineticBadge : t.staticBadge}</span>
              </span>
            </div>

            <h2
              className="text-lg font-bold text-stone-900 dark:text-stone-50"
              style={{
                fontFamily:
                  uiLang === 'ar' ? "'Cairo', sans-serif" : "'Plus Jakarta Sans', sans-serif",
              }}
            >
              {uiLang === 'ar' ? theme.name : theme.nameEn}
            </h2>

            <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              {uiLang === 'ar' ? theme.summary : theme.summaryEn}
            </p>

            <p className="mt-3 text-xs font-medium text-stone-500 dark:text-stone-400">
              {t.suitableFor}: {uiLang === 'ar' ? theme.recommendedFor : theme.recommendedForEn}
            </p>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex items-center gap-2.5 border-t border-stone-100 px-5 py-3.5 dark:border-stone-800">
          <button
            type="button"
            onClick={() => onCustomizeTheme(theme)}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>{isActive ? t.activeInStudioBtn : t.customizeBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => openPreview(theme)}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t.livePreviewBtn}</span>
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10">
      {/* Editorial Section Intro */}
      <div className="mb-8 flex flex-col justify-between gap-6 border-b border-stone-200 pb-8 dark:border-stone-800 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-semibold text-amber-800 dark:text-amber-400">
            {onlySuggestions ? t.suggestionsKicker : t.storeKicker}
          </p>
          <h1
            className="text-3xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50 lg:text-4xl"
            style={{
              fontFamily: uiLang === 'ar' ? "'Cairo', sans-serif" : "'Playfair Display', serif",
              textWrap: 'balance',
            }}
          >
            {onlySuggestions ? t.suggestionsTitle : t.storeTitle}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-400 lg:text-base">
            {onlySuggestions ? t.suggestionsSubtitle : t.storeSubtitle}
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-80">
          <Search
            className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 ${
              uiLang === 'ar' ? 'right-3.5' : 'left-3.5'
            }`}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className={`w-full rounded-lg border border-stone-200 bg-white py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:focus:border-stone-400 ${
              uiLang === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
          />
        </div>
      </div>

      {/* Category & Motion Nature Filter Controls */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        {!onlySuggestions && (
          <div className="flex w-fit flex-wrap items-center gap-1.5 rounded-xl bg-stone-100 p-1.5 dark:bg-stone-900">
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 ${
                    active
                      ? 'bg-white text-stone-900 shadow-xs dark:bg-stone-800 dark:text-stone-50'
                      : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex w-fit flex-wrap items-center gap-1.5 rounded-xl border border-stone-200 bg-white p-1.5 dark:border-stone-800 dark:bg-stone-900">
          {(
            [
              { id: 'all', label: t.filterAllMotion, icon: null },
              { id: 'static', label: t.filterStatic, icon: Anchor },
              { id: 'kinetic', label: t.filterKinetic, icon: Zap },
            ] as const
          ).map((opt) => {
            const Icon = opt.icon;
            const active = motionFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMotionFilter(opt.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-stone-900 text-white shadow-xs dark:bg-stone-100 dark:text-stone-950'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100'
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grouped Static & Kinetic Themes */}
      {filteredThemes.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center dark:border-stone-800 dark:bg-stone-900">
          <p className="text-sm font-medium text-stone-700 dark:text-stone-300">{t.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setMotionFilter('all');
            }}
            className="mt-4 cursor-pointer rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-white dark:bg-stone-100 dark:text-stone-950"
          >
            {t.showAllBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {staticGroup.length > 0 && (
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-stone-200 pb-3 dark:border-stone-800">
                <div>
                  <div className="flex items-center gap-2">
                    <Anchor className="h-4 w-4 text-stone-700 dark:text-stone-300" />
                    <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
                      {t.staticGroupTitle}
                    </h2>
                    <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-bold tabular-nums text-stone-700 dark:bg-stone-800 dark:text-stone-300">
                      {staticGroup.length}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    {t.staticGroupDesc}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {staticGroup.map(renderThemeCard)}
              </div>
            </section>
          )}

          {kineticGroup.length > 0 && (
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-stone-200 pb-3 dark:border-stone-800">
                <div>
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
                      {t.kineticGroupTitle}
                    </h2>
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold tabular-nums text-amber-900 dark:bg-amber-950/70 dark:text-amber-300">
                      {kineticGroup.length}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    {t.kineticGroupDesc}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {kineticGroup.map(renderThemeCard)}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Live Preview Modal with instant AR/EN & Light/Dark preview switching */}
      {previewTheme && renderedPreviewConfig && (
        <div className="fixed inset-0 z-50 flex flex-col bg-stone-950/85 backdrop-blur-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 bg-stone-950 px-6 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <Layers className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-bold">
                {uiLang === 'ar' ? previewTheme.name : previewTheme.nameEn}
              </span>
              <span className="hidden text-xs text-stone-400 sm:inline">
                · {previewTheme.sourceRepo}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPreviewLang((l) => (l === 'ar' ? 'en' : 'ar'))}
                className="cursor-pointer rounded-lg border border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-800"
              >
                {previewLang === 'ar' ? 'EN' : 'عربي'}
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode((m) => (m === 'light' ? 'dark' : 'light'))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-800"
              >
                {previewMode === 'light' ? (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span>{t.themeDark}</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span>{t.themeLight}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  onCustomizeTheme({ ...previewTheme, config: renderedPreviewConfig });
                  setPreviewTheme(null);
                }}
                className="cursor-pointer whitespace-nowrap rounded-lg bg-white px-4 py-1.5 text-xs font-semibold text-stone-950 hover:bg-stone-200"
              >
                {t.openInStudioBtn}
              </button>
              <button
                type="button"
                onClick={() => setPreviewTheme(null)}
                className="cursor-pointer rounded-lg border border-stone-700 p-2 text-stone-300 hover:bg-stone-800 hover:text-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-stone-900 p-4 md:p-8">
            <div className="mx-auto max-w-[1280px] overflow-hidden rounded-2xl border border-stone-700 shadow-2xl">
              <LandingRenderer config={renderedPreviewConfig} insidePreviewFrame />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
