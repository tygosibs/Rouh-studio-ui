import React, { useMemo, useState } from 'react';
import { Check, Copy, Moon, Search, Shuffle, Sun } from 'lucide-react';
import {
  applyColorPaletteToConfig,
  applyRouh50Palette,
  buildCatppuccinColors,
  buildOpenColorTheme,
  buildRadixColors,
  CATPPUCCIN_ACCENTS,
  CATPPUCCIN_FLAVORS,
  contrastRatio,
  DAISYUI_THEMES,
  generateTweakcnCss,
  NICE_PALETTES_1000,
  OPEN_COLOR_DATA,
  OPEN_COLOR_FAMILIES,
  OpenColorFamily,
  paletteToPageColors,
  pickAccessibleText,
  RADIX_SCALES,
  relativeLuminance,
  ROUH_50_PALETTES,
  TWEAKCN_THEMES,
} from '../data/colorLibraries';
import { applyRouhColorTheme, ROUH_COLOR_THEMES } from '../data/themes';
import { PageConfig, UiLanguage } from '../types/studio';
import { AccentName, FlavorName, flavors } from '@catppuccin/palette';

type ColorLibraryTab =
  | 'rouh'
  | 'rouh50'
  | 'daisyui'
  | 'catppuccin'
  | 'radix'
  | 'tweakcn'
  | 'nice1000'
  | 'opencolor';

interface ColorLibrariesStudioProps {
  config: PageConfig;
  uiLang: UiLanguage;
  onChange: (updater: (prev: PageConfig) => PageConfig) => void;
}

export const ColorLibrariesStudio: React.FC<ColorLibrariesStudioProps> = ({
  config,
  uiLang,
  onChange,
}) => {
  const isAr = uiLang === 'ar';
  const [activeLib, setActiveLib] = useState<ColorLibraryTab>('rouh');

  // Rouh 50 filter state
  const [rouh50Search, setRouh50Search] = useState('');
  const [rouh50ModeFilter, setRouh50ModeFilter] = useState<'all' | 'light' | 'dark'>('all');

  // DaisyUI filter state
  const [daisySearch, setDaisySearch] = useState('');
  const [daisyModeFilter, setDaisyModeFilter] = useState<'all' | 'light' | 'dark'>('all');

  // Catppuccin state
  const [ctpFlavor, setCtpFlavor] = useState<FlavorName>('mocha');
  const [ctpAccent, setCtpAccent] = useState<AccentName>('mauve');

  // Radix UI state
  const [radixMode, setRadixMode] = useState<'light' | 'dark'>(config.colors.mode);

  // Tweakcn state
  const [tweakMode, setTweakMode] = useState<'light' | 'dark'>(config.colors.mode);
  const [copiedCss, setCopiedCss] = useState(false);

  // Nice Color Palettes 1000 state
  const [niceQuery, setNiceQuery] = useState('');
  const [nicePage, setNicePage] = useState(0);
  const [niceMode, setNiceMode] = useState<'light' | 'dark'>(config.colors.mode);
  const [niceAccentSlot, setNiceAccentSlot] = useState(0);

  // Open Color state
  const [ocMode, setOcMode] = useState<'light' | 'dark'>(config.colors.mode);
  const [ocTarget, setOcTarget] = useState<'accent' | 'background' | 'surface'>('accent');
  const [ocSelectedToken, setOcSelectedToken] = useState<string>('oc-teal-6');

  const libraryTabs: { id: ColorLibraryTab; labelAr: string; labelEn: string; count: string }[] = [
    { id: 'rouh', labelAr: 'روح', labelEn: 'Rouh', count: '13' },
    { id: 'rouh50', labelAr: '50 باليت', labelEn: '50 Palettes', count: '50' },
    { id: 'daisyui', labelAr: 'DaisyUI', labelEn: 'DaisyUI', count: '35' },
    { id: 'catppuccin', labelAr: 'Catppuccin', labelEn: 'Catppuccin', count: '56' },
    { id: 'radix', labelAr: 'Radix UI', labelEn: 'Radix UI', count: '30×2' },
    { id: 'tweakcn', labelAr: 'Tweakcn', labelEn: 'Tweakcn', count: '16×2' },
    { id: 'nice1000', labelAr: 'Nice 1000', labelEn: 'Nice 1000', count: '1000' },
    { id: 'opencolor', labelAr: 'Open Color', labelEn: 'Open Color', count: '130' },
  ];

  const filteredRouh50 = useMemo(() => {
    const q = rouh50Search.trim().toLowerCase();
    return ROUH_50_PALETTES.filter((p) => {
      const isDark = relativeLuminance(p.colors[0]) < 0.25;
      if (rouh50ModeFilter === 'light' && isDark) return false;
      if (rouh50ModeFilter === 'dark' && !isDark) return false;
      if (!q) return true;
      return p.id.includes(q) || p.name.toLowerCase().includes(q);
    });
  }, [rouh50Search, rouh50ModeFilter]);

  const filteredDaisyThemes = useMemo(() => {
    const q = daisySearch.trim().toLowerCase();
    return DAISYUI_THEMES.filter((t) => {
      if (daisyModeFilter !== 'all' && t.colors.mode !== daisyModeFilter) return false;
      if (!q) return true;
      return (
        t.slug.includes(q) ||
        t.nameEn.toLowerCase().includes(q) ||
        t.nameAr.toLowerCase().includes(q)
      );
    });
  }, [daisySearch, daisyModeFilter]);

  const niceFiltered = useMemo(() => {
    const q = niceQuery.trim().replace('#', '').toLowerCase();
    const mapped = NICE_PALETTES_1000.map((colors, idx) => ({ idx, colors }));
    if (!q) return mapped;
    return mapped.filter(
      ({ idx, colors }) =>
        String(idx + 1).includes(q) ||
        colors.some((hex) => hex.toLowerCase().includes(q))
    );
  }, [niceQuery]);

  const NICE_PAGE_SIZE = 24;
  const niceTotalPages = Math.max(1, Math.ceil(niceFiltered.length / NICE_PAGE_SIZE));
  const safeNicePage = Math.min(nicePage, niceTotalPages - 1);
  const niceSlice = niceFiltered.slice(
    safeNicePage * NICE_PAGE_SIZE,
    (safeNicePage + 1) * NICE_PAGE_SIZE
  );

  const currentContrast = contrastRatio(config.colors.background, config.colors.text);

  const handleCopyTweakcnCss = () => {
    const css = generateTweakcnCss(config.colors, config.cardRadius ?? 14);
    navigator.clipboard?.writeText(css);
    setCopiedCss(true);
    window.setTimeout(() => setCopiedCss(false), 1800);
  };

  return (
    <div className="space-y-4 border-t border-stone-200 pt-4 dark:border-stone-800">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
            {isAr
              ? 'موسوعة الألوان العالمية والمصرية (٨ مكتبات)'
              : 'Global & Egyptian Color Encyclopedias (8 Libraries)'}
          </h3>
          <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
            {isAr
              ? 'روح 13 + 50 باليت + DaisyUI + Nice 1000 + Catppuccin + Radix + Tweakcn + Open Color'
              : 'Rouh 13 + 50 Palettes + DaisyUI + Nice 1000 + Catppuccin + Radix + Tweakcn + Open Color'}
          </p>
        </div>
        <div
          className="shrink-0 rounded-md border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] font-semibold tabular-nums text-stone-700 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300"
          title={isAr ? 'نسبة تباين النص الحالي مع الخلفية' : 'Current WCAG text contrast ratio'}
        >
          {currentContrast.toFixed(1)}:1 {currentContrast >= 4.5 ? 'AA' : 'Low'}
        </div>
      </div>

      {/* Library Switcher Grid */}
      <div className="grid grid-cols-4 gap-1.5">
        {libraryTabs.map((tab) => {
          const active = activeLib === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveLib(tab.id)}
              className={`flex cursor-pointer flex-col items-start rounded-lg border px-2 py-1.5 text-start transition-colors ${
                active
                  ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                  : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-300 dark:hover:bg-stone-800'
              }`}
            >
              <span className="truncate text-[10px] font-bold">
                {isAr ? tab.labelAr : tab.labelEn}
              </span>
              <span className={`text-[9px] tabular-nums ${active ? 'opacity-80' : 'text-stone-400'}`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 1B. ROUH 50 CURATED PALETTES (p01 - p50) */}
      {activeLib === 'rouh50' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={rouh50Search}
                onChange={(e) => setRouh50Search(e.target.value)}
                placeholder={isAr ? 'ابحث (Terracotta, Matcha, p13...)' : 'Search 50 palettes (Terracotta, p13...)'}
                className="w-full rounded-lg border border-stone-200 bg-white py-1.5 pe-2.5 ps-8 text-xs text-stone-900 focus:border-stone-900 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
              />
            </div>
            <div className="flex rounded-lg border border-stone-200 p-0.5 dark:border-stone-700">
              {(['all', 'light', 'dark'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setRouh50ModeFilter(m)}
                  className={`cursor-pointer rounded-md px-2 py-1 text-[10px] font-semibold ${
                    rouh50ModeFilter === m
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
                      : 'text-stone-600 dark:text-stone-300'
                  }`}
                >
                  {m === 'all' ? (isAr ? 'الكل' : 'All') : m === 'light' ? (isAr ? 'نهار' : 'Light') : isAr ? 'ليل' : 'Dark'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid max-h-[340px] grid-cols-1 gap-1.5 overflow-y-auto pe-1">
            {filteredRouh50.map((pal) => {
              const active = config.rouhThemeId === pal.id;
              return (
                <button
                  key={pal.id}
                  type="button"
                  onClick={() => onChange((prev) => applyRouh50Palette(prev, pal.id))}
                  className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs transition-colors ${
                    active
                      ? 'border-stone-900 bg-stone-100 font-bold text-stone-950 dark:border-stone-100 dark:bg-stone-800 dark:text-stone-50'
                      : 'border-stone-200 text-stone-800 hover:bg-stone-50 dark:border-stone-800 dark:text-stone-200 dark:hover:bg-stone-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase text-stone-400">
                      {pal.id}
                    </span>
                    <span>{pal.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {pal.colors.map((hex, i) => (
                      <span
                        key={i}
                        className="h-4 w-4 rounded-sm border border-black/15"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 1. ROUH 13 EGYPTIAN & GLOBAL LUXURY */}
      {activeLib === 'rouh' && (
        <div className="space-y-3">
          <div>
            <span className="block text-[11px] font-bold text-amber-800 dark:text-amber-400">
              {isAr ? 'الهويات المصرية الأصيلة (٧)' : 'Egyptian Heritage Identities (7)'}
            </span>
            <div className="mt-1.5 grid grid-cols-1 gap-1.5">
              {ROUH_COLOR_THEMES.filter((p) => p.group === 'egyptian').map((pal) => {
                const active = config.rouhThemeId === pal.id;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => onChange((prev) => applyRouhColorTheme(prev, pal.id))}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-stone-900 bg-stone-100 font-bold text-stone-950 dark:border-stone-100 dark:bg-stone-800 dark:text-stone-50'
                        : 'border-stone-200 text-stone-800 hover:bg-stone-50 dark:border-stone-800 dark:text-stone-200 dark:hover:bg-stone-800'
                    }`}
                  >
                    <span>{isAr ? pal.nameAr : pal.nameEn}</span>
                    <div className="flex items-center gap-1">
                      <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: pal.colors.background }} />
                      <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: pal.colors.surface }} />
                      <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: pal.colors.accent }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-bold text-stone-600 dark:text-stone-400">
              {isAr ? 'المعارض العالمية الفاخرة (٦)' : 'Global Luxury Galleries (6)'}
            </span>
            <div className="mt-1.5 grid grid-cols-1 gap-1.5">
              {ROUH_COLOR_THEMES.filter((p) => p.group === 'global').map((pal) => {
                const active = config.rouhThemeId === pal.id;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => onChange((prev) => applyRouhColorTheme(prev, pal.id))}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-stone-900 bg-stone-100 font-bold text-stone-950 dark:border-stone-100 dark:bg-stone-800 dark:text-stone-50'
                        : 'border-stone-200 text-stone-800 hover:bg-stone-50 dark:border-stone-800 dark:text-stone-200 dark:hover:bg-stone-800'
                    }`}
                  >
                    <span>{isAr ? pal.nameAr : pal.nameEn}</span>
                    <div className="flex items-center gap-1">
                      <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: pal.colors.background }} />
                      <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: pal.colors.surface }} />
                      <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: pal.colors.accent }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. DAISYUI 35 THEMES */}
      {activeLib === 'daisyui' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={daisySearch}
                onChange={(e) => setDaisySearch(e.target.value)}
                placeholder={isAr ? 'ابحث (Luxury, Retro, Aqua...)' : 'Search 35 DaisyUI themes...'}
                className="w-full rounded-lg border border-stone-200 bg-white py-1.5 pe-2.5 ps-8 text-xs text-stone-900 focus:border-stone-900 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
              />
            </div>
            <div className="flex rounded-lg border border-stone-200 p-0.5 dark:border-stone-700">
              {(['all', 'light', 'dark'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDaisyModeFilter(m)}
                  className={`cursor-pointer rounded-md px-2 py-1 text-[10px] font-semibold ${
                    daisyModeFilter === m
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
                      : 'text-stone-600 dark:text-stone-300'
                  }`}
                >
                  {m === 'all' ? (isAr ? 'الكل' : 'All') : m === 'light' ? (isAr ? 'نهار' : 'Light') : isAr ? 'ليل' : 'Dark'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid max-h-[340px] grid-cols-1 gap-1.5 overflow-y-auto pe-1">
            {filteredDaisyThemes.map((theme) => {
              const active = config.rouhThemeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => applyColorPaletteToConfig(prev, theme.id, theme.colors))
                  }
                  className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs transition-colors ${
                    active
                      ? 'border-stone-900 bg-stone-100 font-bold text-stone-950 dark:border-stone-100 dark:bg-stone-800 dark:text-stone-50'
                      : 'border-stone-200 text-stone-800 hover:bg-stone-50 dark:border-stone-800 dark:text-stone-200 dark:hover:bg-stone-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase text-stone-400">
                      {theme.colors.mode}
                    </span>
                    <span>{isAr ? theme.nameAr : theme.nameEn}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: theme.colors.background }} />
                    <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: theme.colors.surface }} />
                    <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: theme.colors.accent }} />
                    <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: theme.colors.text }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. CATPPUCCIN (4 FLAVORS x 14 ACCENTS) */}
      {activeLib === 'catppuccin' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            {CATPPUCCIN_FLAVORS.map((fl) => {
              const selected = ctpFlavor === fl.id;
              const flObj = flavors[fl.id];
              return (
                <button
                  key={fl.id}
                  type="button"
                  onClick={() => {
                    setCtpFlavor(fl.id);
                    const nextColors = buildCatppuccinColors(fl.id, ctpAccent);
                    onChange((prev) =>
                      applyColorPaletteToConfig(prev, `catppuccin-${fl.id}-${ctpAccent}`, nextColors)
                    );
                  }}
                  className={`flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-xs font-semibold ${
                    selected
                      ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                      : 'border-stone-200 text-stone-800 hover:bg-stone-50 dark:border-stone-800 dark:text-stone-200 dark:hover:bg-stone-800'
                  }`}
                >
                  <span>{isAr ? fl.nameAr : fl.nameEn}</span>
                  <span
                    className="h-4 w-4 rounded-sm border border-white/20"
                    style={{ backgroundColor: flObj.colors.base.hex }}
                  />
                </button>
              );
            })}
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-stone-600 dark:text-stone-400">
              {isAr ? 'اختر لون التمييز من درجات Catppuccin (١٤ لون):' : 'Pick Catppuccin Accent (14):'}
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {CATPPUCCIN_ACCENTS.map((acc) => {
                const hex = flavors[ctpFlavor].colors[acc.id].hex;
                const active = config.rouhThemeId === `catppuccin-${ctpFlavor}-${acc.id}`;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      setCtpAccent(acc.id);
                      const nextColors = buildCatppuccinColors(ctpFlavor, acc.id);
                      onChange((prev) =>
                        applyColorPaletteToConfig(prev, `catppuccin-${ctpFlavor}-${acc.id}`, nextColors)
                      );
                    }}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs ${
                      active
                        ? 'border-stone-900 bg-stone-100 font-bold text-stone-950 dark:border-stone-100 dark:bg-stone-800 dark:text-stone-50'
                        : 'border-stone-200 text-stone-700 hover:bg-stone-50 dark:border-stone-800 dark:text-stone-300 dark:hover:bg-stone-800'
                    }`}
                  >
                    <span>{isAr ? acc.nameAr : acc.nameEn}</span>
                    <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: hex }} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. RADIX UI COLORS (30 ACCESSIBLE SCALES) */}
      {activeLib === 'radix' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-stone-50 p-2 text-xs dark:border-stone-800 dark:bg-stone-950">
            <span className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
              {isAr ? 'تباين WCAG مضمون (٣٠ سلم)' : 'Guaranteed WCAG Contrast (30 Scales)'}
            </span>
            <div className="flex gap-1">
              {(['light', 'dark'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setRadixMode(m)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                    radixMode === m
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {m === 'light' ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
                  <span>{m === 'light' ? (isAr ? 'فاتح' : 'Light') : isAr ? 'داكن' : 'Dark'}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid max-h-[340px] grid-cols-2 gap-1.5 overflow-y-auto pe-1">
            {RADIX_SCALES.map((scale) => {
              const previewColors = buildRadixColors(scale.id, radixMode);
              const themeId = `radix-${radixMode}-${scale.id}`;
              const active = config.rouhThemeId === themeId;
              return (
                <button
                  key={scale.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => applyColorPaletteToConfig(prev, themeId, previewColors))
                  }
                  className={`flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-xs ${
                    active
                      ? 'border-stone-900 bg-stone-100 font-bold text-stone-950 dark:border-stone-100 dark:bg-stone-800 dark:text-stone-50'
                      : 'border-stone-200 text-stone-800 hover:bg-stone-50 dark:border-stone-800 dark:text-stone-200 dark:hover:bg-stone-800'
                  }`}
                >
                  <span className="truncate">{isAr ? scale.nameAr : scale.nameEn}</span>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="h-3.5 w-3.5 rounded-sm border border-black/15" style={{ backgroundColor: previewColors.background }} />
                    <span className="h-3.5 w-3.5 rounded-sm border border-black/15" style={{ backgroundColor: previewColors.accent }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. TWEAKCN (SHADCN UI THEME PRESETS + CSS EXPORT) */}
      {activeLib === 'tweakcn' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex rounded-lg border border-stone-200 p-0.5 dark:border-stone-700">
              {(['light', 'dark'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTweakMode(m)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                    tweakMode === m
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {m === 'light' ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
                  <span>{m === 'light' ? 'Light' : 'Dark'}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopyTweakcnCss}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-[11px] font-semibold text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200"
            >
              {copiedCss ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
              <span>{copiedCss ? (isAr ? 'تم نسخ CSS' : 'Copied CSS') : isAr ? 'نسخ Shadcn CSS' : 'Copy CSS Vars'}</span>
            </button>
          </div>

          <div className="grid max-h-[340px] grid-cols-1 gap-1.5 overflow-y-auto pe-1">
            {TWEAKCN_THEMES.map((item) => {
              const palette = tweakMode === 'dark' ? item.dark : item.light;
              const themeId = `tweakcn-${tweakMode}-${item.id}`;
              const active = config.rouhThemeId === themeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => applyColorPaletteToConfig(prev, themeId, palette))
                  }
                  className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                    active
                      ? 'border-stone-900 bg-stone-100 font-bold text-stone-950 dark:border-stone-100 dark:bg-stone-800 dark:text-stone-50'
                      : 'border-stone-200 text-stone-800 hover:bg-stone-50 dark:border-stone-800 dark:text-stone-200 dark:hover:bg-stone-800'
                  }`}
                >
                  <span>{isAr ? item.nameAr : item.nameEn}</span>
                  <div className="flex items-center gap-1">
                    <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: palette.background }} />
                    <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: palette.surface }} />
                    <span className="h-4 w-4 rounded-sm border border-black/15" style={{ backgroundColor: palette.accent }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. NICE COLOR PALETTES (1000 COLOURlovers JSON Palettes) */}
      {activeLib === 'nice1000' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={niceQuery}
                onChange={(e) => {
                  setNiceQuery(e.target.value);
                  setNicePage(0);
                }}
                placeholder={isAr ? 'رقم الباليت (1-1000) أو كود HEX...' : 'Index (1-1000) or HEX...'}
                className="w-full rounded-lg border border-stone-200 bg-white py-1.5 pe-2.5 ps-8 text-xs text-stone-900 focus:border-stone-900 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                const randIdx = Math.floor(Math.random() * NICE_PALETTES_1000.length);
                const cols = NICE_PALETTES_1000[randIdx];
                const mapped = paletteToPageColors(cols, niceMode, niceAccentSlot);
                onChange((prev) => applyColorPaletteToConfig(prev, `nice-${randIdx + 1}`, mapped));
              }}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{isAr ? 'عشوائي' : 'Random'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1">
              {(['light', 'dark'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setNiceMode(m)}
                  className={`cursor-pointer rounded-md border px-2 py-1 font-semibold ${
                    niceMode === m
                      ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                      : 'border-stone-200 text-stone-600 dark:border-stone-700 dark:text-stone-300'
                  }`}
                >
                  {m === 'light' ? (isAr ? 'تطبيق نهاري' : 'Apply Light') : isAr ? 'تطبيق ليلي' : 'Apply Dark'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <span className="text-stone-500">{isAr ? 'لون الزر:' : 'Accent slot:'}</span>
              {[0, 1, 2, 3, 4].map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setNiceAccentSlot(slot)}
                  className={`h-6 w-6 cursor-pointer rounded-md border text-[10px] font-bold tabular-nums ${
                    niceAccentSlot === slot
                      ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                      : 'border-stone-200 text-stone-600 dark:border-stone-700 dark:text-stone-300'
                  }`}
                >
                  {slot + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="grid max-h-[300px] grid-cols-2 gap-2 overflow-y-auto pe-1">
            {niceSlice.map(({ idx, colors }) => {
              const id = `nice-${idx + 1}`;
              const active = config.rouhThemeId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    const mapped = paletteToPageColors(colors, niceMode, niceAccentSlot);
                    onChange((prev) => applyColorPaletteToConfig(prev, id, mapped));
                  }}
                  className={`cursor-pointer rounded-lg border p-2 text-start transition-colors ${
                    active
                      ? 'border-stone-900 bg-stone-100 dark:border-stone-100 dark:bg-stone-800'
                      : 'border-stone-200 hover:bg-stone-50 dark:border-stone-800 dark:hover:bg-stone-800'
                  }`}
                >
                  <div className="flex h-6 w-full overflow-hidden rounded border border-black/10">
                    {colors.map((hex, cIdx) => (
                      <span
                        key={cIdx}
                        className="h-full flex-1"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-stone-500 dark:text-stone-400">
                    <span className="font-mono font-semibold">#{idx + 1}</span>
                    <span className="font-mono">{colors[niceAccentSlot]}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-400">
            <button
              type="button"
              disabled={safeNicePage === 0}
              onClick={() => setNicePage((p) => Math.max(0, p - 1))}
              className="cursor-pointer rounded-md border border-stone-200 px-2.5 py-1 disabled:opacity-40 dark:border-stone-700"
            >
              {isAr ? 'السابق' : 'Prev'}
            </button>
            <span className="tabular-nums text-[11px]">
              {safeNicePage + 1} / {niceTotalPages} ({niceFiltered.length})
            </span>
            <button
              type="button"
              disabled={safeNicePage >= niceTotalPages - 1}
              onClick={() => setNicePage((p) => Math.min(niceTotalPages - 1, p + 1))}
              className="cursor-pointer rounded-md border border-stone-200 px-2.5 py-1 disabled:opacity-40 dark:border-stone-700"
            >
              {isAr ? 'التالي' : 'Next'}
            </button>
          </div>
        </div>
      )}

      {/* 7. OPEN COLOR (130 Standard UI Shades) */}
      {activeLib === 'opencolor' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex rounded-lg border border-stone-200 p-0.5 dark:border-stone-700">
              {(['light', 'dark'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setOcMode(m)}
                  className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold ${
                    ocMode === m
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
                      : 'text-stone-600 dark:text-stone-300'
                  }`}
                >
                  {m === 'light' ? (isAr ? 'قالب نهاري' : 'Light Theme') : isAr ? 'قالب ليلي' : 'Dark Theme'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 text-[10px]">
              <span className="text-stone-500">{isAr ? 'تطبيق الدرجة على:' : 'Click swatch →'}</span>
              {(
                [
                  { id: 'accent', label: isAr ? 'الزر' : 'Accent' },
                  { id: 'background', label: isAr ? 'الخلفية' : 'BG' },
                  { id: 'surface', label: isAr ? 'البطاقة' : 'Card' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setOcTarget(t.id)}
                  className={`cursor-pointer rounded-md border px-2 py-1 font-semibold ${
                    ocTarget === t.id
                      ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                      : 'border-stone-200 text-stone-600 dark:border-stone-700 dark:text-stone-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[340px] space-y-2 overflow-y-auto pe-1">
            {OPEN_COLOR_FAMILIES.map((fam) => {
              const shades = OPEN_COLOR_DATA[fam.id];
              return (
                <div
                  key={fam.id}
                  className="rounded-lg border border-stone-200 p-2 dark:border-stone-800"
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        const themeColors = buildOpenColorTheme(fam.id as OpenColorFamily, ocMode, 7);
                        onChange((prev) =>
                          applyColorPaletteToConfig(prev, `oc-${ocMode}-${fam.id}`, themeColors)
                        );
                      }}
                      className="cursor-pointer text-[11px] font-bold text-stone-800 hover:underline dark:text-stone-200"
                    >
                      {isAr ? fam.nameAr : fam.nameEn} (oc-{fam.id})
                    </button>
                    <span className="text-[10px] text-stone-400">0–9</span>
                  </div>
                  <div className="grid grid-cols-10 gap-1">
                    {shades.map((hex, shadeIdx) => {
                      const token = `oc-${fam.id}-${shadeIdx}`;
                      return (
                        <button
                          key={token}
                          type="button"
                          title={`--${token}: ${hex}`}
                          onClick={() => {
                            setOcSelectedToken(`${token}: ${hex}`);
                            onChange((prev) => {
                              const nextColors = { ...prev.colors, [ocTarget]: hex };
                              if (ocTarget === 'accent') {
                                nextColors.accentText = pickAccessibleText(hex, '#FFFFFF', '#111111');
                              }
                              return {
                                ...prev,
                                rouhThemeId: token,
                                colors: nextColors,
                              };
                            });
                          }}
                          className="h-6 w-full cursor-pointer rounded-sm border border-black/10 transition-transform hover:scale-110"
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between rounded-md bg-stone-50 px-2.5 py-1.5 font-mono text-[10px] text-stone-600 dark:bg-stone-950 dark:text-stone-400">
            <span>--{ocSelectedToken}</span>
            <span>Open Color 130 Shades</span>
          </div>
        </div>
      )}
    </div>
  );
};
