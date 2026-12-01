import React, { useMemo, useState } from 'react';
import {
  Anchor,
  Check,
  Code2,
  Copy,
  Database,
  Download,
  FileDown,
  Globe,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  Paintbrush,
  Palette,
  PanelLeft,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Upload,
  User,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import { TYPOGRAPHY_PERSONAS } from '../data/i18n';
import {
  applyRouh35Theme,
  applyRouh50Palette,
  pickAccessibleText,
  ROUH_35_FULL_THEMES,
  ROUH_50_PALETTES,
} from '../data/colorLibraries';
import {
  applyTypographyPersona,
  FULL_SIDEBAR_ITEMS_AR,
  FULL_SIDEBAR_ITEMS_EN,
  FULL_TOPNAV_LINKS_AR,
  FULL_TOPNAV_LINKS_EN,
  getThemeMotionNature,
  STORE_LAYOUT_MODES,
  switchConfigLanguage,
} from '../data/themes';
import {
  Hero3DMode,
  MotionRevealStyle,
  OfferDisplayMode,
  PageConfig,
  SidebarMode,
  StoreLayoutMode,
  TypographyPersona,
  UiLanguage,
} from '../types/studio';
import { saveStoreConfigToDb, uploadFileToServer } from '../utils/analytics';

type DrawerTab = 'layouts' | 'themes' | 'typography' | 'motion' | 'tuning';

interface RouhQuickPanelProps {
  config: PageConfig;
  uiLang: UiLanguage;
  onChange: (updater: (prev: PageConfig) => PageConfig) => void;
  onResetTheme: () => void;
  onOpenExport: () => void;
  publishedAt?: string | null;
  hasUnpublishedChanges?: boolean;
  onPublishLive?: () => Promise<void> | void;
  onRevertToPublished?: () => void;
  isPublishing?: boolean;
}

const CORE_FIVE_PERSONAS: TypographyPersona[] = [
  'heritage',
  'luxury',
  'modern',
  'handmade',
  'artistic',
];

function LayoutWireframe({ mode, active }: { mode: StoreLayoutMode; active: boolean }) {
  const blockCls = active
    ? 'bg-stone-900/20 border-stone-900/30 dark:bg-white/25 dark:border-white/30'
    : 'bg-stone-200/80 border-stone-300/80 dark:bg-stone-800 dark:border-stone-700';
  const accentCls = active
    ? 'bg-amber-600/80 dark:bg-amber-400/80'
    : 'bg-stone-400/70 dark:bg-stone-600';

  if (mode === 'grid') {
    return (
      <div className="grid h-14 w-full grid-cols-2 gap-1.5 rounded-lg bg-stone-50 p-2 dark:bg-stone-950">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`flex flex-col justify-between rounded border p-1 ${blockCls}`}>
            <div className={`h-2 w-full rounded-xs ${accentCls}`} />
            <div className="h-1 w-2/3 rounded-xs bg-current opacity-20" />
          </div>
        ))}
      </div>
    );
  }

  if (mode === 'masonry') {
    return (
      <div className="grid h-14 w-full grid-cols-3 gap-1.5 rounded-lg bg-stone-50 p-2 dark:bg-stone-950">
        <div className="flex flex-col gap-1">
          <div className={`h-6 rounded border ${blockCls}`} />
          <div className={`h-3 rounded border ${blockCls}`} />
        </div>
        <div className="flex flex-col gap-1">
          <div className={`h-3.5 rounded border ${blockCls}`} />
          <div className={`h-5.5 rounded border ${blockCls}`} />
        </div>
        <div className="flex flex-col gap-1">
          <div className={`h-7 rounded border ${blockCls}`} />
          <div className={`h-2 rounded ${accentCls}`} />
        </div>
      </div>
    );
  }

  if (mode === 'editorial') {
    return (
      <div className="flex h-14 w-full flex-col justify-between gap-1.5 rounded-lg bg-stone-50 p-2 dark:bg-stone-950">
        <div className="grid grid-cols-12 items-center gap-1.5">
          <div className={`col-span-7 h-4 rounded border ${blockCls}`} />
          <div className="col-span-5 space-y-1">
            <div className={`h-1.5 w-full rounded-xs ${accentCls}`} />
            <div className="h-1 w-4/5 rounded-xs bg-current opacity-25" />
          </div>
        </div>
        <div className="grid grid-cols-12 items-center gap-1.5">
          <div className="col-span-5 space-y-1">
            <div className={`h-1.5 w-full rounded-xs ${accentCls}`} />
            <div className="h-1 w-3/4 rounded-xs bg-current opacity-25" />
          </div>
          <div className={`col-span-7 h-4 rounded border ${blockCls}`} />
        </div>
      </div>
    );
  }

  // bento
  return (
    <div className="grid h-14 w-full grid-cols-4 grid-rows-2 gap-1.5 rounded-lg bg-stone-50 p-2 dark:bg-stone-950">
      <div className={`col-span-2 row-span-2 flex items-end rounded border p-1 ${blockCls}`}>
        <div className={`h-1.5 w-3/4 rounded-xs ${accentCls}`} />
      </div>
      <div className={`col-span-2 row-span-1 rounded border ${blockCls}`} />
      <div className={`col-span-2 row-span-1 rounded border ${blockCls}`} />
    </div>
  );
}

export const RouhQuickPanel: React.FC<RouhQuickPanelProps> = ({
  config,
  uiLang,
  onChange,
  onResetTheme,
  onOpenExport,
  publishedAt,
  hasUnpublishedChanges = false,
  onPublishLive,
  onRevertToPublished,
  isPublishing = false,
}) => {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DrawerTab>('layouts');
  const [paletteQuery, setPaletteQuery] = useState('');
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [savingDb, setSavingDb] = useState(false);
  const [uploadingQuickIdx, setUploadingQuickIdx] = useState<number | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const isAr = uiLang === 'ar';
  const themeNature = getThemeMotionNature(config.themeId);
  const isKineticTheme = themeNature === 'kinetic';

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleQuickImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'banner' | 'avatar'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadFileToServer(file);
      onChange((prev) =>
        target === 'banner'
          ? { ...prev, bannerImageUrl: uploaded.url }
          : { ...prev, artistAvatarUrl: uploaded.url }
      );
      triggerToast(isAr ? 'تم رفع الصورة بنجاح' : 'Image uploaded');
    } catch {
      triggerToast(isAr ? 'تعذر رفع الصورة' : 'Failed to upload image');
    } finally {
      e.target.value = '';
    }
  };

  const handleQuickFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    idx: number
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingQuickIdx(idx);
    try {
      const uploaded = await uploadFileToServer(file);
      onChange((prev) => {
        const next = [...prev.downloads];
        if (next[idx]) {
          const baseName = uploaded.fileName.replace(/\.[^.]+$/, '');
          next[idx] = {
            ...next[idx],
            fileUrl: uploaded.url,
            fileSize: uploaded.fileSize,
            fileName: uploaded.fileName,
            fileExt: uploaded.fileExt,
            title: next[idx].title || baseName || uploaded.fileName,
          };
        }
        return { ...prev, downloads: next };
      });
      triggerToast(isAr ? `تم رفع الملف (${uploaded.fileExt})` : `Uploaded (${uploaded.fileExt})`);
    } catch (err) {
      triggerToast(
        err instanceof Error ? err.message : isAr ? 'تعذر رفع الملف' : 'File upload failed'
      );
    } finally {
      setUploadingQuickIdx(null);
      e.target.value = '';
    }
  };

  const filteredPalettes = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    if (!q) return ROUH_50_PALETTES;
    return ROUH_50_PALETTES.filter(
      (p) => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)
    );
  }, [paletteQuery]);

  const fivePersonas = useMemo(
    () => TYPOGRAPHY_PERSONAS.filter((p) => CORE_FIVE_PERSONAS.includes(p.id)),
    []
  );

  const studioSettingsJson = useMemo(() => {
    const payload = {
      studio: 'Rouh Control Studio',
      themeId: config.themeId,
      motionNature: themeNature,
      rouhThemeId: config.rouhThemeId,
      storeLayout: config.storeLayout,
      language: config.language,
      direction: config.direction,
      typography: {
        persona: config.typographyPersona,
        arHeadingFont: config.arHeadingFont,
        arBodyFont: config.arBodyFont,
        enHeadingFont: config.enHeadingFont,
        enBodyFont: config.enBodyFont,
      },
      motion: {
        motionStyle: config.motionStyle || 'none',
        tilt3D: Boolean(config.tilt3D),
        shineEffect: Boolean(config.shineEffect),
        smoothScroll: config.smoothScroll !== false,
        marqueeEnabled: Boolean(config.marqueeEnabled),
        marqueeText: config.marqueeText || '',
      },
      fineTuning: {
        cardRadiusPx: config.cardRadius ?? 14,
        gridGapPx: config.gridGap ?? 24,
        headingScalePct: config.headingScale ?? 100,
        bodyScalePct: config.bodyScale ?? 100,
        offerDisplayMode: config.offerDisplayMode,
        sectionOrder: config.sectionOrder,
        showArtistStoryAboveProducts: config.visibility.artistStory,
      },
      colors: config.colors,
      fullConfig: config,
    };
    return JSON.stringify(payload, null, 2);
  }, [config, themeNature]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(studioSettingsJson);
      setCopiedJson(true);
      triggerToast(isAr ? 'تم نسخ إعدادات JSON بنجاح' : 'Settings JSON copied to clipboard');
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      triggerToast(isAr ? 'انسخ الكود يدوياً من المربع' : 'Copy JSON manually from preview');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([studioSettingsJson], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rouh-studio-${config.rouhThemeId || 'custom'}.json`;
    link.click();
    URL.revokeObjectURL(url);
    triggerToast(isAr ? 'تم تنزيل ملف الإعدادات JSON' : 'Downloaded settings JSON file');
  };

  const handleReset = () => {
    onResetTheme();
    triggerToast(
      isAr ? 'تمت استعادة الإعدادات الافتراضية بنجاح' : 'Default theme settings restored'
    );
  };

  const handleSaveToServerDb = async () => {
    setSavingDb(true);
    const saved = await saveStoreConfigToDb({
      brandName: config.brandName,
      themeId: config.themeId,
      config,
    });
    setSavingDb(false);
    if (saved) {
      triggerToast(
        isAr ? 'تم حفظ الإعدادات في قاعدة بيانات السيرفر بنجاح' : 'Saved configuration to Server DB'
      );
    } else {
      triggerToast(
        isAr ? 'تعذر الحفظ في قاعدة البيانات حالياً' : 'Could not save to Server DB'
      );
    }
  };

  const tabs: { id: DrawerTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'layouts',
      label: isAr ? 'التخطيط' : 'Layouts',
      icon: <LayoutGrid className="h-3.5 w-3.5" />,
    },
    {
      id: 'themes',
      label: isAr ? 'الألوان' : 'Themes',
      icon: <Palette className="h-3.5 w-3.5" />,
    },
    {
      id: 'typography',
      label: isAr ? 'الخطوط' : 'Type',
      icon: <Type className="h-3.5 w-3.5" />,
    },
    {
      id: 'motion',
      label: isAr ? 'الحركات' : 'Motion',
      icon: <Zap className="h-3.5 w-3.5" />,
    },
    {
      id: 'tuning',
      label: isAr ? 'التفاصيل' : 'Tuning',
      icon: <SlidersHorizontal className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <>
      {/* Floating Side Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-label={isAr ? 'فتح استوديو روح التحكم' : 'Open Rouh Control Studio'}
        className={`rouh-studio-trigger fixed top-20 left-5 z-50 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-stone-200/90 bg-white/95 px-4 py-2.5 text-xs font-bold text-stone-900 shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl dark:border-stone-700 dark:bg-stone-900/95 dark:text-stone-100 ${
          open ? 'pointer-events-none scale-95 opacity-0' : 'opacity-100'
        }`}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950">
          <Paintbrush className="h-3.5 w-3.5" />
        </span>
        <span>{isAr ? 'استوديو روح التحكم' : 'Rouh Control Studio'}</span>
      </button>

      {/* Backdrop Scrim */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-[55] bg-black/25 backdrop-blur-[1px] transition-opacity duration-300 ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden="true"
      />

      {/* Scoped Floating Customizer Drawer (400px) */}
      <aside
        dir={uiLang === 'ar' ? 'rtl' : 'ltr'}
        aria-label={isAr ? 'استوديو روح التحكم' : 'Rouh Control Studio'}
        className={`rouh-studio-drawer overscroll-contain touch-pan-y fixed inset-y-3 left-3 z-[60] flex w-[400px] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-stone-900 shadow-2xl transition-all duration-300 ease-out dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100 ${
          open ? 'translate-x-0 opacity-100' : '-translate-x-[440px] opacity-0 pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50/80 px-4 py-3.5 dark:border-stone-800 dark:bg-stone-900/70">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm dark:bg-stone-100 dark:text-stone-950">
              <Paintbrush className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold leading-tight text-stone-900 dark:text-stone-50">
                {isAr ? 'استوديو روح التحكم' : 'Rouh Control Studio'}
              </h2>
              <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                {isAr ? 'تخصيص فوري لهوية المتجر' : 'Live storefront identity customizer'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={isAr ? 'إغلاق الاستوديو' : 'Close drawer'}
            className="cursor-pointer rounded-lg p-1.5 text-stone-500 transition-colors hover:bg-stone-200/70 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 5 Icon Tabs */}
        <div className="grid grid-cols-5 gap-1 border-b border-stone-200 bg-stone-100/70 p-1.5 dark:border-stone-800 dark:bg-stone-900/50">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-all ${
                  active
                    ? 'bg-white text-stone-950 shadow-sm dark:bg-stone-800 dark:text-stone-50'
                    : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="studio-scroll flex-1 overflow-y-auto p-4 text-xs">
          {/* TAB 1: LAYOUTS */}
          {activeTab === 'layouts' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  {isAr ? 'التخطيط والهيكل البصري للمتجر' : 'Storefront Gallery Structure'}
                </h3>
                <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                  {isAr
                    ? 'اختر نظام عرض القطع الفنية مع معاينة حية وفورية.'
                    : 'Choose how artworks and products are arranged live.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {STORE_LAYOUT_MODES.map((lay) => {
                  const active = (config.storeLayout || 'grid') === lay.id;
                  return (
                    <button
                      key={lay.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          storeLayout: lay.id as StoreLayoutMode,
                        }))
                      }
                      className={`group flex cursor-pointer flex-col overflow-hidden rounded-xl border p-2 text-start transition-all ${
                        active
                          ? 'border-stone-900 bg-stone-900 text-white shadow-md dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                          : 'border-stone-200 bg-white text-stone-800 hover:border-stone-400 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:border-stone-700'
                      }`}
                    >
                      <LayoutWireframe mode={lay.id} active={active} />
                      <div className="mt-2 px-0.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold leading-snug">
                            {isAr ? lay.nameAr : lay.nameEn}
                          </span>
                          {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                        </div>
                        <p
                          className={`mt-0.5 text-[10px] leading-snug ${
                            active ? 'opacity-80' : 'text-stone-500 dark:text-stone-400'
                          }`}
                        >
                          {isAr ? lay.descAr : lay.descEn}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Sidebar & Top Navbar Directory Controls */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
                    <PanelLeft className="h-3.5 w-3.5" />
                    <span>
                      {isAr ? 'القائمة الجانبية والعلوية (دليل الصفحات)' : 'Sidebar & Top Directory'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'fixed', label: isAr ? 'ثابتة ظاهرة' : 'Fixed Rail' },
                      { id: 'collapsible', label: isAr ? 'منسدلة بالضغط' : 'Collapsible' },
                      { id: 'hidden', label: isAr ? 'مخفية' : 'Hidden' },
                    ] as { id: SidebarMode; label: string }[]
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, sidebarMode: m.id }))}
                      className={`cursor-pointer rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${
                        config.sidebarMode === m.id
                          ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                          : 'border-stone-200 bg-white text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {(['right', 'left'] as const).map((side) => (
                    <button
                      key={side}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, sidebarSide: side }))}
                      className={`cursor-pointer rounded-lg border py-1.5 text-[11px] font-semibold ${
                        config.sidebarSide === side
                          ? 'border-stone-900 bg-stone-100 text-stone-950 dark:border-stone-300 dark:bg-stone-800 dark:text-stone-100'
                          : 'border-stone-200 bg-white text-stone-600 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400'
                      }`}
                    >
                      {side === 'right'
                        ? isAr
                          ? 'القائمة يميناً'
                          : 'Right Rail'
                        : isAr
                        ? 'القائمة يساراً'
                        : 'Left Rail'}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onChange((prev) => ({
                      ...prev,
                      sidebarMode: prev.sidebarMode === 'hidden' ? 'fixed' : prev.sidebarMode,
                      visibility: { ...prev.visibility, topNav: true },
                      topNavLinks:
                        prev.language === 'ar'
                          ? FULL_TOPNAV_LINKS_AR.map((l) => ({ ...l }))
                          : FULL_TOPNAV_LINKS_EN.map((l) => ({ ...l })),
                      sidebarItems:
                        prev.language === 'ar'
                          ? FULL_SIDEBAR_ITEMS_AR.map((s) => ({ ...s }))
                          : FULL_SIDEBAR_ITEMS_EN.map((s) => ({ ...s })),
                    }));
                    triggerToast(
                      isAr
                        ? 'تمت تعبئة القائمة العلوية والجانبية بكل الأقسام'
                        : 'Populated full Top Nav & Sidebar directory'
                    );
                  }}
                  className="w-full cursor-pointer rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-[11px] font-bold text-stone-800 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
                >
                  {isAr
                    ? 'تعبئة القائمة الجانبية والعلوية بكل أقسام المتجر'
                    : 'Auto-Fill Full Storefront Directory'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: THEMES & PALETTES */}
          {activeTab === 'themes' && (
            <div className="space-y-5">
              {/* Upper Section: 35 Integrated Themes (Capsule Buttons) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    {isAr ? 'السمات المتكاملة (٣٥ سمة)' : '35 Full Themes'}
                  </h3>
                  <span className="font-mono text-[10px] text-stone-500 dark:text-stone-400">
                    {config.rouhThemeId || 'default'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {ROUH_35_FULL_THEMES.map((theme) => {
                    const active =
                      config.rouhThemeId === theme.slug || config.rouhThemeId === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() =>
                          onChange((prev) => applyRouh35Theme(prev, theme.slug))
                        }
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                          active
                            ? 'border-stone-900 bg-stone-900 text-white shadow-sm dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                            : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-400 hover:bg-white dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-700'
                        }`}
                      >
                        <span className="flex items-center -space-x-1 rtl:space-x-reverse">
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: theme.colors.background }}
                          />
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: theme.colors.accent }}
                          />
                        </span>
                        <span>{theme.slug}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Lower Section: 50 Curated Palettes Swatch Grid */}
              <div className="space-y-2.5 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    {isAr ? 'موسوعة الـ ٥٠ باليت ألوان' : '50 Global Color Palettes'}
                  </h3>
                  <span className="text-[10px] text-stone-500 dark:text-stone-400">
                    {filteredPalettes.length} / 50
                  </span>
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-stone-400 rtl:right-2.5 rtl:left-auto" />
                  <input
                    type="text"
                    value={paletteQuery}
                    onChange={(e) => setPaletteQuery(e.target.value)}
                    placeholder={isAr ? 'ابحث باسم الباليت أو p01...' : 'Search palette name or p01...'}
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 py-1.5 pr-3 pl-8 text-[11px] text-stone-900 outline-none focus:border-stone-500 rtl:pr-8 rtl:pl-3 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100"
                  />
                </div>

                <div className="studio-scroll grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-0.5">
                  {filteredPalettes.map((pal) => {
                    const active = config.rouhThemeId === pal.id;
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => onChange((prev) => applyRouh50Palette(prev, pal.id))}
                        className={`group cursor-pointer overflow-hidden rounded-xl border text-start transition-all ${
                          active
                            ? 'border-stone-900 ring-1 ring-stone-900 dark:border-stone-100 dark:ring-stone-100'
                            : 'border-stone-200 hover:border-stone-400 dark:border-stone-800 dark:hover:border-stone-600'
                        }`}
                      >
                        <div className="flex h-7 w-full">
                          {pal.colors.map((c, idx) => (
                            <span
                              key={idx}
                              className="h-full flex-1"
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                        <div className="flex items-center justify-between gap-1 bg-white px-2 py-1.5 dark:bg-stone-900">
                          <span className="truncate text-[10px] font-semibold text-stone-800 dark:text-stone-200">
                            {pal.name}
                          </span>
                          {active && (
                            <Check className="h-3 w-3 shrink-0 text-stone-900 dark:text-stone-100" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Free Accent Color Picker */}
              <div className="space-y-2 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="rouh-accent-picker"
                    className="text-xs font-bold text-stone-900 dark:text-stone-100"
                  >
                    {isAr ? 'تخصيص حر للون الأزرار الأساسي' : 'Custom Primary Accent Color'}
                  </label>
                  <span className="font-mono text-[11px] uppercase text-stone-500 dark:text-stone-400">
                    {config.colors.accent}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-stone-200 bg-stone-50 p-2 dark:border-stone-800 dark:bg-stone-900">
                  <input
                    id="rouh-accent-picker"
                    type="color"
                    value={config.colors.accent}
                    onChange={(e) => {
                      const nextAccent = e.target.value;
                      onChange((prev) => ({
                        ...prev,
                        colors: {
                          ...prev.colors,
                          accent: nextAccent,
                          accentText: pickAccessibleText(nextAccent, '#FFFFFF', '#111111'),
                        },
                      }));
                    }}
                    className="h-8 w-12 shrink-0 cursor-pointer rounded-md border border-stone-300 bg-transparent p-0.5 dark:border-stone-700"
                  />
                  <span className="text-[11px] text-stone-600 dark:text-stone-400">
                    {isAr
                      ? 'يتحدث لون الزر ونص الزر تلقائياً لأفضل تباين.'
                      : 'Updates accent & button text contrast automatically.'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TYPOGRAPHY & LANGUAGE */}
          {activeTab === 'typography' && (
            <div className="space-y-5">
              {/* Instant Store Language Switch */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
                  <Globe className="h-3.5 w-3.5" />
                  <span>{isAr ? 'اتجاه ولغة المتجر الفورية' : 'Storefront Language & Direction'}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-stone-200 bg-stone-100 p-1 dark:border-stone-800 dark:bg-stone-900">
                  {(
                    [
                      { id: 'ar', label: 'العربية (RTL)' },
                      { id: 'en', label: 'English (LTR)' },
                    ] as const
                  ).map((langOpt) => {
                    const active = config.language === langOpt.id;
                    return (
                      <button
                        key={langOpt.id}
                        type="button"
                        onClick={() =>
                          onChange((prev) => switchConfigLanguage(prev, langOpt.id))
                        }
                        className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition-all ${
                          active
                            ? 'bg-white text-stone-950 shadow-sm dark:bg-stone-800 dark:text-stone-50'
                            : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
                        }`}
                      >
                        {langOpt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5 Typography Personas */}
              <div className="space-y-2.5 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div>
                  <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    {isAr ? 'شخصيات الخطوط (٥ أنماط متكاملة)' : '5 Bilingual Typography Personas'}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                    {isAr
                      ? 'تراثي، فاخر، عصري، يدوي حر، وفني جريء.'
                      : 'Heritage, Luxury, Modern, Handmade, and Bold Artistic.'}
                  </p>
                </div>

                <div className="space-y-2">
                  {fivePersonas.map((persona) => {
                    const active = config.typographyPersona === persona.id;
                    return (
                      <button
                        key={persona.id}
                        type="button"
                        onClick={() =>
                          onChange((prev) => applyTypographyPersona(prev, persona.id))
                        }
                        className={`w-full cursor-pointer rounded-xl border p-3 text-start transition-all ${
                          active
                            ? 'border-stone-900 bg-stone-900 text-white shadow-md dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                            : 'border-stone-200 bg-white text-stone-900 hover:border-stone-400 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:hover:border-stone-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">
                            {isAr ? persona.nameAr : persona.nameEn}
                          </span>
                          <span
                            className={`text-[10px] ${
                              active ? 'opacity-75' : 'text-stone-500 dark:text-stone-400'
                            }`}
                          >
                            {persona.arHeading} + {persona.enHeading}
                          </span>
                        </div>
                        <p
                          className={`mt-0.5 text-[10px] ${
                            active ? 'opacity-80' : 'text-stone-500 dark:text-stone-400'
                          }`}
                        >
                          {isAr ? persona.useCaseAr : persona.useCaseEn}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-current/15 pt-1.5">
                          <span
                            className="text-sm font-bold"
                            style={{ fontFamily: `'${persona.arHeading}', serif` }}
                          >
                            {persona.sampleAr}
                          </span>
                          <span
                            dir="ltr"
                            className="text-xs font-semibold opacity-90"
                            style={{ fontFamily: `'${persona.enHeading}', serif` }}
                          >
                            {persona.sampleEn}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: MOTION & UNIVERSAL 3D ENGINE */}
          {activeTab === 'motion' && (
            <div className="space-y-4">
              {/* Universal Motion & 3D Freedom Card */}
              <div className="space-y-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-900">
                <div className="flex items-center justify-between gap-2 font-bold text-stone-900 dark:text-stone-100">
                  <div className="flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    <span className="text-[11px]">
                      {isAr ? 'حركة 3D وتثبيت بحرية على كل السمات' : 'Full 3D & Static Freedom'}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-stone-500">
                    {isKineticTheme ? (isAr ? 'أصل متحرك' : 'Native 3D') : (isAr ? 'أصل ثابت' : 'Native Static')}
                  </span>
                </div>
                <p className="text-[10px] leading-relaxed text-stone-600 dark:text-stone-400">
                  {isAr
                    ? 'حوّل أي واجهة ثابتة لمتحركة ثلاثية الأبعاد، أو ثبّت أي واجهة متحركة بضغطة واحدة.'
                    : 'Switch any theme freely between interactive 3D motion and crisp static layout.'}
                </p>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        hero3DMode: '3d',
                        motionStyle: 'flip-3d',
                        tilt3D: true,
                        shineEffect: true,
                        smoothScroll: true,
                      }))
                    }
                    className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[10px] font-bold ${
                      config.hero3DMode === '3d' && config.tilt3D
                        ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                        : 'border-stone-200 bg-white text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200'
                    }`}
                  >
                    <Zap className="h-3 w-3" />
                    <span>{isAr ? 'تفعيل 3D كامل' : 'All 3D On'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        hero3DMode: 'static',
                        motionStyle: 'none',
                        tilt3D: false,
                        shineEffect: false,
                      }))
                    }
                    className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[10px] font-bold ${
                      config.hero3DMode === 'static' && config.motionStyle === 'none' && !config.tilt3D
                        ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                        : 'border-stone-200 bg-white text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200'
                    }`}
                  >
                    <Anchor className="h-3 w-3" />
                    <span>{isAr ? 'تثبيت كامل' : 'Freeze Static'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1 pt-1">
                  {(
                    [
                      { id: 'auto', label: isAr ? 'تلقائي' : 'Auto' },
                      { id: '3d', label: isAr ? '3D للكل' : 'Force 3D' },
                      { id: 'static', label: isAr ? 'ثابت' : 'Static' },
                    ] as { id: Hero3DMode; label: string }[]
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, hero3DMode: m.id }))}
                      className={`cursor-pointer rounded-md border py-1 text-[10px] font-semibold ${
                        (config.hero3DMode || 'auto') === m.id
                          ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                          : 'border-stone-200 bg-white text-stone-600 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scroll Reveal Style Selector */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  {isAr ? 'حركة ظهور العناصر مع التمرير (AOS / GSAP)' : 'Scroll Reveal Animation'}
                </h3>
                <div className="space-y-1.5">
                  {(
                    [
                      {
                        id: 'none',
                        titleAr: 'ثابت بدون حركة تمرير',
                        titleEn: 'Static (No Scroll Reveal)',
                        descAr: 'عرض فوري هادئ بدون انتقالات أثناء النزول.',
                        descEn: 'Instant calm display without scroll transitions.',
                      },
                      {
                        id: 'smooth-up',
                        titleAr: 'انزلاق ناعم للأعلى (Smooth Fade Up)',
                        titleEn: 'Smooth Fade Up',
                        descAr: 'دخول متدرج وأنيق للبطاقات للأعلى.',
                        descEn: 'Gentle upward glide as cards enter view.',
                      },
                      {
                        id: 'slide-sides',
                        titleAr: 'انزلاق جانبي متبادل (Side Slide)',
                        titleEn: 'Alternating Side Slide',
                        descAr: 'دخول متناوب من اليمين واليسار.',
                        descEn: 'Alternating left and right entrance.',
                      },
                      {
                        id: 'zoom-in',
                        titleAr: 'تقريب عدسي سينمائي (Camera Zoom)',
                        titleEn: 'Camera Zoom Reveal',
                        descAr: 'تكبير ناعم يبرز تفاصيل القطع الفنية.',
                        descEn: 'Subtle lens zoom spotlighting artworks.',
                      },
                      {
                        id: 'flip-3d',
                        titleAr: 'انقلاب ثلاثي الأبعاد (3D Flip)',
                        titleEn: '3D Perspective Flip',
                        descAr: 'دخول بعمق 3D منظور لجميع السمات.',
                        descEn: 'Perspective 3D tilt entrance on any theme.',
                      },
                    ] as {
                      id: MotionRevealStyle;
                      titleAr: string;
                      titleEn: string;
                      descAr: string;
                      descEn: string;
                    }[]
                  ).map((opt) => {
                    const active = (config.motionStyle || 'none') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({ ...prev, motionStyle: opt.id }))
                        }
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border p-2.5 text-start transition-all ${
                          active
                            ? 'border-stone-900 bg-stone-900 text-white shadow-sm dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                            : 'border-stone-200 bg-white text-stone-800 hover:border-stone-400 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold">
                            {isAr ? opt.titleAr : opt.titleEn}
                          </div>
                          <p
                            className={`mt-0.5 text-[10px] ${
                              active ? 'opacity-80' : 'text-stone-500 dark:text-stone-400'
                            }`}
                          >
                            {isAr ? opt.descAr : opt.descEn}
                          </p>
                        </div>
                        {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Micro-Effects Switches */}
              <div className="space-y-2.5 border-t border-stone-200 pt-4 dark:border-stone-800">
                <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  {isAr ? 'تفاعلات البطاقات والتمرير' : 'Card & Scroll Micro-Interactions'}
                </h3>

                {/* 3D Tilt Switch */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-900/60">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-stone-900 dark:text-stone-100">
                      {isAr ? 'ميلان 3D مع حركة الماوس' : '3D Card Mouse Tilt'}
                    </div>
                    <p className="mt-0.5 text-[10px] text-stone-500 dark:text-stone-400">
                      {isAr
                        ? 'إمالة البطاقات بتتبع ناعم لمؤشر الماوس على أي سمة.'
                        : 'Subtle perspective tilt following the cursor on any theme.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(config.tilt3D)}
                    onClick={() =>
                      onChange((prev) => ({ ...prev, tilt3D: !prev.tilt3D }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      config.tilt3D
                        ? 'bg-stone-900 dark:bg-stone-100'
                        : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform dark:bg-stone-950 ${
                        config.tilt3D
                          ? uiLang === 'ar'
                            ? '-translate-x-6'
                            : 'translate-x-6'
                          : uiLang === 'ar'
                          ? '-translate-x-1'
                          : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Shine & Zoom Switch */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-900/60">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-stone-900 dark:text-stone-100">
                      {isAr ? 'بريق الضوء وتكبير الصورة (Shine & Zoom)' : 'Luxury Light Shine & Zoom'}
                    </div>
                    <p className="mt-0.5 text-[10px] text-stone-500 dark:text-stone-400">
                      {isAr
                        ? 'لمعة ضوئية انسيابية فوق صور المعروضات عند التمرير.'
                        : 'Diagonal light sheen & zoom on card hover.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(config.shineEffect)}
                    onClick={() =>
                      onChange((prev) => ({ ...prev, shineEffect: !prev.shineEffect }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      config.shineEffect
                        ? 'bg-stone-900 dark:bg-stone-100'
                        : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform dark:bg-stone-950 ${
                        config.shineEffect
                          ? uiLang === 'ar'
                            ? '-translate-x-6'
                            : 'translate-x-6'
                          : uiLang === 'ar'
                          ? '-translate-x-1'
                          : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Smooth Scroll Switch */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-900/60">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-stone-900 dark:text-stone-100">
                      <Waves className="h-3.5 w-3.5" />
                      <span>{isAr ? 'التمرير الحريري (Smooth Scroll)' : 'Smooth Silk Scroll'}</span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-stone-500 dark:text-stone-400">
                      {isAr
                        ? 'انتقال ناعم عند التنقل بين أقسام المتجر.'
                        : 'Silky smooth scrolling between page anchors.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.smoothScroll !== false}
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        smoothScroll: prev.smoothScroll === false,
                      }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      config.smoothScroll !== false
                        ? 'bg-stone-900 dark:bg-stone-100'
                        : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform dark:bg-stone-950 ${
                        config.smoothScroll !== false
                          ? uiLang === 'ar'
                            ? '-translate-x-6'
                            : 'translate-x-6'
                          : uiLang === 'ar'
                          ? '-translate-x-1'
                          : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Infinite Top Marquee Section */}
              <div className="space-y-2.5 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                      {isAr ? 'الشريط المتحرك اللانهائي (Marquee)' : 'Infinite Running Top Marquee'}
                    </div>
                    <p className="mt-0.5 text-[10px] text-stone-500 dark:text-stone-400">
                      {isAr
                        ? 'شريط إعلاني مستمر أعلى المتجر (يتوقف عند تمرير الماوس).'
                        : 'Continuous ticker bar above header (pauses on hover).'}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(config.marqueeEnabled)}
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        marqueeEnabled: !prev.marqueeEnabled,
                      }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      config.marqueeEnabled
                        ? 'bg-stone-900 dark:bg-stone-100'
                        : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform dark:bg-stone-950 ${
                        config.marqueeEnabled
                          ? uiLang === 'ar'
                            ? '-translate-x-6'
                            : 'translate-x-6'
                          : uiLang === 'ar'
                          ? '-translate-x-1'
                          : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {config.marqueeEnabled && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={config.marqueeText || ''}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, marqueeText: e.target.value }))
                      }
                      placeholder={
                        isAr
                          ? 'اكتب نص الشريط المتحرك...'
                          : 'Type marquee announcement text...'
                      }
                      className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-stone-900 outline-none focus:border-stone-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        isAr
                          ? '✨ قطع فنية يدوية فاخرة · شحن مؤمّن لجميع المحافظات'
                          : '✨ Handcrafted Studio Pieces · Insured Shipping',
                        isAr
                          ? '🎁 خصم 15% على الطلب الأول · كود: ROUH15'
                          : '🎁 15% Off Your First Order · Code: ROUH15',
                      ].map((sample, sIdx) => (
                        <button
                          key={sIdx}
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({ ...prev, marqueeText: sample }))
                          }
                          className="cursor-pointer rounded-md border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] text-stone-600 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300"
                        >
                          {sample}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: FINE-TUNING */}
          {activeTab === 'tuning' && (
            <div className="space-y-5">
              {/* Slider 1: Border Radius */}
              <div className="space-y-2 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 dark:border-stone-800 dark:bg-stone-900/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    {isAr ? 'استدارة حواف البطاقات' : 'Card Border Radius'}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-stone-800 shadow-xs tabular-nums dark:bg-stone-800 dark:text-stone-100">
                    {config.cardRadius ?? 14}px
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={24}
                  step={1}
                  value={Math.min(24, Math.max(0, config.cardRadius ?? 14))}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, cardRadius: Number(e.target.value) }))
                  }
                  className="w-full cursor-pointer accent-stone-900 dark:accent-stone-100"
                />
                <div className="flex justify-between text-[10px] text-stone-500 dark:text-stone-400">
                  <span>{isAr ? '0px حاد' : '0px Sharp'}</span>
                  <span>{isAr ? '24px دائري ناعم' : '24px Soft'}</span>
                </div>
              </div>

              {/* Slider 2: Grid Gap */}
              <div className="space-y-2 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 dark:border-stone-800 dark:bg-stone-900/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    {isAr ? 'المسافات بين المنتجات (Grid Gap)' : 'Product Grid Gap'}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-stone-800 shadow-xs tabular-nums dark:bg-stone-800 dark:text-stone-100">
                    {config.gridGap ?? 24}px
                  </span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={40}
                  step={2}
                  value={Math.min(40, Math.max(8, config.gridGap ?? 24))}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, gridGap: Number(e.target.value) }))
                  }
                  className="w-full cursor-pointer accent-stone-900 dark:accent-stone-100"
                />
                <div className="flex justify-between text-[10px] text-stone-500 dark:text-stone-400">
                  <span>{isAr ? '8px متقارب' : '8px Compact'}</span>
                  <span>{isAr ? '40px واسع' : '40px Airy'}</span>
                </div>
              </div>

              {/* Slider 3 & 4: Fluid Heading & Body Font Scales */}
              <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 dark:border-stone-800 dark:bg-stone-900/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    {isAr ? 'حجم الخط المتجاوب مع الشاشات' : 'Fluid Typography Scale'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, headingScale: 100, bodyScale: 100 }))
                    }
                    className="cursor-pointer text-[10px] font-semibold text-stone-500 underline hover:text-stone-900 dark:text-stone-400"
                  >
                    100%
                  </button>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                    <span>{isAr ? 'العناوين' : 'Headings'}</span>
                    <span className="tabular-nums">{config.headingScale ?? 100}%</span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={140}
                    step={5}
                    value={config.headingScale ?? 100}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, headingScale: Number(e.target.value) }))
                    }
                    className="mt-1 w-full cursor-pointer accent-stone-900 dark:accent-stone-100"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                    <span>{isAr ? 'النصوص والفقرات' : 'Body Text'}</span>
                    <span className="tabular-nums">{config.bodyScale ?? 100}%</span>
                  </div>
                  <input
                    type="range"
                    min={85}
                    max={125}
                    step={5}
                    value={config.bodyScale ?? 100}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, bodyScale: Number(e.target.value) }))
                    }
                    className="mt-1 w-full cursor-pointer accent-stone-900 dark:accent-stone-100"
                  />
                </div>
              </div>

              {/* Quick Promo Offer Placement */}
              <div className="space-y-2 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 dark:border-stone-800 dark:bg-stone-900/60">
                <span className="block text-xs font-bold text-stone-900 dark:text-stone-100">
                  {isAr ? 'موضع العروض الترويجية التفاعلية' : 'Promo Offers Placement'}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'inline-section', label: isAr ? 'داخل الصفحة' : 'Inline' },
                      { id: 'popup-onload', label: isAr ? 'نافذة عند الفتح' : 'Popup' },
                      { id: 'top-carousel', label: isAr ? 'شريط علوي' : 'Top Bar' },
                      { id: 'bottom-carousel', label: isAr ? 'شريط سفلي' : 'Bottom Bar' },
                    ] as { id: OfferDisplayMode; label: string }[]
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({ ...prev, offerDisplayMode: mode.id }))
                      }
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        config.offerDisplayMode === mode.id
                          ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                          : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Storefront Banner Toggle & Settings */}
              <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 dark:border-stone-800 dark:bg-stone-900/60">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>{isAr ? 'البانر الترحيبي الاختياري' : 'Optional Store Banner'}</span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-stone-500 dark:text-stone-400">
                      {isAr
                        ? 'شريط بصري أعلى الصفحة لعرض رسالة أو صورة ترحيبية.'
                        : 'Optional banner strip above the hero section.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.visibility.profileBanner}
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        visibility: {
                          ...prev.visibility,
                          profileBanner: !prev.visibility.profileBanner,
                        },
                      }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      config.visibility.profileBanner
                        ? 'bg-stone-900 dark:bg-stone-100'
                        : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform dark:bg-stone-950 ${
                        config.visibility.profileBanner
                          ? uiLang === 'ar'
                            ? '-translate-x-6'
                            : 'translate-x-6'
                          : uiLang === 'ar'
                          ? '-translate-x-1'
                          : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {config.visibility.profileBanner && (
                  <div className="space-y-2 border-t border-stone-200 pt-3 dark:border-stone-800">
                    <input
                      type="text"
                      value={config.bannerTitle || ''}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, bannerTitle: e.target.value }))
                      }
                      placeholder={isAr ? 'عنوان البانر' : 'Banner headline'}
                      className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-900 outline-none focus:border-stone-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                    />
                    <input
                      type="text"
                      value={config.bannerSubtitle || ''}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, bannerSubtitle: e.target.value }))
                      }
                      placeholder={isAr ? 'وصف البانر' : 'Banner subtitle'}
                      className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] text-stone-800 outline-none focus:border-stone-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200"
                    />
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        dir="ltr"
                        value={
                          (config.bannerImageUrl || '').startsWith('data:')
                            ? 'uploaded://banner'
                            : config.bannerImageUrl || ''
                        }
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, bannerImageUrl: e.target.value }))
                        }
                        placeholder="https://.../banner.jpg"
                        className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] text-stone-900 outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-[10px] font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
                        <Upload className="h-3 w-3" />
                        <span>{isAr ? 'رفع' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleQuickImageUpload(e, 'banner')}
                          className="hidden"
                        />
                      </label>
                      {config.bannerImageUrl && (
                        <button
                          type="button"
                          onClick={() => onChange((prev) => ({ ...prev, bannerImageUrl: '' }))}
                          className="cursor-pointer rounded-lg border border-stone-200 p-1.5 text-stone-500 hover:text-red-600 dark:border-stone-700"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Toggle Switch: Artist Profile, Avatar, Bio & Custom Links */}
              <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 dark:border-stone-800 dark:bg-stone-900/60">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
                      <User className="h-3.5 w-3.5" />
                      <span>
                        {isAr
                          ? 'بطاقة الفنان، الصورة والروابط'
                          : 'Artist Bio, Avatar & Links'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-stone-500 dark:text-stone-400">
                      {isAr
                        ? 'إضافة اختيارية لصورتك الشخصية، نبذتك، وروابطك المخصصة.'
                        : 'Optional personal photo, story bio, and custom links.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.visibility.artistStory}
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        visibility: {
                          ...prev.visibility,
                          artistStory: !prev.visibility.artistStory,
                        },
                      }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      config.visibility.artistStory
                        ? 'bg-stone-900 dark:bg-stone-100'
                        : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform dark:bg-stone-950 ${
                        config.visibility.artistStory
                          ? uiLang === 'ar'
                            ? '-translate-x-6'
                            : 'translate-x-6'
                          : uiLang === 'ar'
                          ? '-translate-x-1'
                          : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {config.visibility.artistStory && (
                  <div className="space-y-2 border-t border-stone-200 pt-3 dark:border-stone-800">
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={config.artistDisplayName || ''}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, artistDisplayName: e.target.value }))
                        }
                        placeholder={isAr ? 'اسم الفنان' : 'Artist Name'}
                        className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-900 outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                      />
                      <input
                        type="text"
                        value={config.artistRole || ''}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, artistRole: e.target.value }))
                        }
                        placeholder={isAr ? 'التخصص' : 'Craft / Role'}
                        className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] text-stone-900 outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        dir="ltr"
                        value={
                          (config.artistAvatarUrl || '').startsWith('data:')
                            ? 'uploaded://avatar'
                            : config.artistAvatarUrl || ''
                        }
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, artistAvatarUrl: e.target.value }))
                        }
                        placeholder={isAr ? 'رابط الصورة الشخصية (اختياري)' : 'Avatar URL (optional)'}
                        className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] text-stone-900 outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-[10px] font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
                        <Upload className="h-3 w-3" />
                        <span>{isAr ? 'صورة' : 'Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleQuickImageUpload(e, 'avatar')}
                          className="hidden"
                        />
                      </label>
                      {config.artistAvatarUrl && (
                        <button
                          type="button"
                          onClick={() => onChange((prev) => ({ ...prev, artistAvatarUrl: '' }))}
                          className="cursor-pointer rounded-lg border border-stone-200 p-1.5 text-stone-500 hover:text-red-600 dark:border-stone-700"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      value={config.artistStoryTitle}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, artistStoryTitle: e.target.value }))
                      }
                      placeholder={isAr ? 'عنوان قصة الفنان' : 'Artist story title'}
                      className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-900 outline-none focus:border-stone-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                    />
                    <textarea
                      rows={3}
                      value={config.artistStoryText}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, artistStoryText: e.target.value }))
                      }
                      placeholder={isAr ? 'نص قصة الفنان والحرفة...' : 'Artist story text...'}
                      className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] text-stone-800 outline-none focus:border-stone-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200"
                    />

                    {/* Custom Links inside Drawer */}
                    <div className="space-y-1.5 border-t border-stone-200 pt-2 dark:border-stone-800">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-700 dark:text-stone-300">
                          <Link2 className="h-3 w-3" />
                          <span>{isAr ? 'الروابط المخصصة' : 'Custom Links'}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              artistCustomLinks: [
                                ...(prev.artistCustomLinks || []),
                                {
                                  id: `alink-${Date.now()}`,
                                  label: isAr ? 'رابط جديد' : 'New Link',
                                  url: 'https://',
                                  badge: '',
                                  enabled: true,
                                },
                              ],
                            }))
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-200 bg-white px-2 py-0.5 text-[10px] font-semibold dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                        >
                          <Plus className="h-2.5 w-2.5" />
                          <span>{isAr ? 'إضافة' : 'Add'}</span>
                        </button>
                      </div>

                      {(config.artistCustomLinks || []).map((alink, aIdx) => (
                        <div
                          key={alink.id}
                          className="space-y-1 rounded-lg border border-stone-200 bg-white p-2 dark:border-stone-800 dark:bg-stone-950"
                        >
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={alink.label}
                              onChange={(e) =>
                                onChange((prev) => {
                                  const next = [...(prev.artistCustomLinks || [])];
                                  next[aIdx] = { ...next[aIdx], label: e.target.value };
                                  return { ...prev, artistCustomLinks: next };
                                })
                              }
                              placeholder={isAr ? 'الاسم' : 'Label'}
                              className="min-w-0 flex-1 rounded border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] dark:border-stone-800 dark:bg-stone-900"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                onChange((prev) => ({
                                  ...prev,
                                  artistCustomLinks: (prev.artistCustomLinks || []).filter(
                                    (x) => x.id !== alink.id
                                  ),
                                }))
                              }
                              className="cursor-pointer p-1 text-stone-400 hover:text-red-600"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                          <input
                            type="text"
                            dir="ltr"
                            value={alink.url}
                            onChange={(e) =>
                              onChange((prev) => {
                                const next = [...(prev.artistCustomLinks || [])];
                                next[aIdx] = { ...next[aIdx], url: e.target.value };
                                return { ...prev, artistCustomLinks: next };
                              })
                            }
                            placeholder="https://..."
                            className="w-full rounded border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] dark:border-stone-800 dark:bg-stone-900"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Universal File Uploads (Any File Type) */}
              <div className="space-y-2.5 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 dark:border-stone-800 dark:bg-stone-900/60">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
                    <FileDown className="h-3.5 w-3.5" />
                    <span>{isAr ? 'رفع ملفات للتحميل (أي صيغة)' : 'Downloadable Files (Any Type)'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        visibility: { ...prev.visibility, downloadsSection: true },
                        downloads: [
                          ...prev.downloads,
                          {
                            id: `file-${Date.now()}`,
                            title: isAr ? 'ملف جديد للتحميل' : 'New File',
                            description: isAr ? 'وصف مختصر يظهر للزوار' : 'Notes next to file',
                            fileUrl: 'sample://catalog',
                            fileSize: '420 KB',
                            fileName: 'catalog.pdf',
                            fileExt: 'PDF',
                            buttonLabel: isAr ? 'تحميل الملف' : 'Download',
                            published: true,
                          },
                        ],
                      }))
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-200 bg-white px-2 py-1 text-[10px] font-semibold dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                  >
                    <Plus className="h-3 w-3" />
                    <span>{isAr ? 'إضافة ملف' : 'Add'}</span>
                  </button>
                </div>

                {config.downloads.map((doc, dIdx) => (
                  <div
                    key={doc.id}
                    className="space-y-1.5 rounded-lg border border-stone-200 bg-white p-2.5 dark:border-stone-800 dark:bg-stone-950"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-stone-700 dark:bg-stone-800 dark:text-stone-300">
                        {doc.fileExt || 'FILE'} · {doc.fileSize}
                      </span>
                      <div className="flex items-center gap-1">
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] font-semibold hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900">
                          <Upload className="h-2.5 w-2.5" />
                          <span>
                            {uploadingQuickIdx === dIdx
                              ? '...'
                              : isAr
                              ? 'رفع أي ملف'
                              : 'Upload'}
                          </span>
                          <input
                            type="file"
                            onChange={(e) => handleQuickFileUpload(e, dIdx)}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              downloads: prev.downloads.filter((x) => x.id !== doc.id),
                            }))
                          }
                          className="cursor-pointer p-1 text-stone-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={doc.title}
                      onChange={(e) =>
                        onChange((prev) => {
                          const next = [...prev.downloads];
                          next[dIdx] = { ...next[dIdx], title: e.target.value };
                          return { ...prev, downloads: next };
                        })
                      }
                      placeholder={isAr ? 'عنوان الملف' : 'File title'}
                      className="w-full rounded border border-stone-200 bg-stone-50 px-2 py-1 text-[11px] font-semibold dark:border-stone-800 dark:bg-stone-900"
                    />
                    <input
                      type="text"
                      value={doc.description}
                      onChange={(e) =>
                        onChange((prev) => {
                          const next = [...prev.downloads];
                          next[dIdx] = { ...next[dIdx], description: e.target.value };
                          return { ...prev, downloads: next };
                        })
                      }
                      placeholder={isAr ? 'اكتب أي كلام بجانب الملف...' : 'Write notes beside file...'}
                      className="w-full rounded border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] dark:border-stone-800 dark:bg-stone-900"
                    />
                    <input
                      type="text"
                      value={doc.buttonLabel || ''}
                      onChange={(e) =>
                        onChange((prev) => {
                          const next = [...prev.downloads];
                          next[dIdx] = { ...next[dIdx], buttonLabel: e.target.value };
                          return { ...prev, downloads: next };
                        })
                      }
                      placeholder={isAr ? 'نص زر التحميل (اختياري)' : 'Button label (optional)'}
                      className="w-full rounded border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] dark:border-stone-800 dark:bg-stone-900"
                    />
                  </div>
                ))}
              </div>

              {/* Commission Request & QR Studio Card Quick Switches */}
              <div className="space-y-2.5 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 dark:border-stone-800 dark:bg-stone-900/60">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{isAr ? 'قسم طلب تفصيل / عمل خاص' : 'Custom Commission Builder'}</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(config.visibility.commissionSection)}
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        visibility: {
                          ...prev.visibility,
                          commissionSection: !prev.visibility.commissionSection,
                        },
                      }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      config.visibility.commissionSection
                        ? 'bg-stone-900 dark:bg-stone-100'
                        : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform dark:bg-stone-950 ${
                        config.visibility.commissionSection
                          ? uiLang === 'ar'
                            ? '-translate-x-6'
                            : 'translate-x-6'
                          : uiLang === 'ar'
                          ? '-translate-x-1'
                          : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {config.visibility.commissionSection && config.commission && (
                  <input
                    type="text"
                    value={config.commission.sectionTitle}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        commission: {
                          ...(prev.commission || {
                            sectionTitle: '',
                            sectionSubtitle: '',
                            materials: [],
                            dimensions: [],
                            budgetRanges: [],
                            deliveryNote: '',
                            submitLabel: '',
                          }),
                          sectionTitle: e.target.value,
                        },
                      }))
                    }
                    placeholder={isAr ? 'عنوان قسم الطلب الخاص' : 'Commission section title'}
                    className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-900 outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                  />
                )}

                <div className="flex items-center justify-between gap-2 border-t border-stone-200 pt-2.5 dark:border-stone-800">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
                    <QrCode className="h-3.5 w-3.5" />
                    <span>{isAr ? 'بطاقة QR للطباعة والتغليف' : 'Print-to-Digital QR Card'}</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(config.visibility.qrSection)}
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        visibility: {
                          ...prev.visibility,
                          qrSection: !prev.visibility.qrSection,
                        },
                      }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      config.visibility.qrSection
                        ? 'bg-stone-900 dark:bg-stone-100'
                        : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform dark:bg-stone-950 ${
                        config.visibility.qrSection
                          ? uiLang === 'ar'
                            ? '-translate-x-6'
                            : 'translate-x-6'
                          : uiLang === 'ar'
                          ? '-translate-x-1'
                          : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {config.visibility.qrSection && config.qrCard && (
                  <input
                    type="text"
                    dir="ltr"
                    value={config.qrCard.targetUrl}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        qrCard: {
                          ...(prev.qrCard || {
                            sectionTitle: '',
                            cardHeadline: '',
                            cardSubtitle: '',
                            targetUrl: '',
                            careNote: '',
                            printTagLabel: '',
                          }),
                          targetUrl: e.target.value,
                        },
                      }))
                    }
                    placeholder="https://your-store.com"
                    className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 font-mono text-[10px] text-stone-900 outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Toast Notification Banner */}
        {toastMsg && (
          <div className="mx-3 mb-2 flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-3 py-2 text-[11px] font-semibold text-white shadow-lg dark:bg-stone-100 dark:text-stone-950">
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Sticky Footer */}
        <div className="space-y-2 border-t border-stone-200 bg-stone-50/95 p-3 dark:border-stone-800 dark:bg-stone-900/95">
          {onPublishLive && (
            <div className="flex items-center gap-2">
              {publishedAt && hasUnpublishedChanges && onRevertToPublished && (
                <button
                  type="button"
                  onClick={() => {
                    onRevertToPublished();
                    triggerToast(isAr ? 'تم التراجع إلى آخر نسخة منشورة' : 'Reverted to published version');
                  }}
                  className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-[11px] font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  <span>{isAr ? 'تراجع للمنشور' : 'Revert'}</span>
                </button>
              )}
              <button
                type="button"
                disabled={isPublishing}
                onClick={async () => {
                  await onPublishLive();
                  triggerToast(isAr ? 'تم نشر المتجر للجمهور بنجاح!' : 'Published live to storefront!');
                }}
                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors disabled:opacity-60 ${
                  hasUnpublishedChanges
                    ? 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                    : 'bg-stone-200 text-stone-800 hover:bg-stone-300 dark:bg-stone-800 dark:text-stone-200'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>
                  {isPublishing
                    ? isAr
                      ? 'جارٍ النشر...'
                      : 'Publishing...'
                    : hasUnpublishedChanges
                    ? isAr
                      ? 'نشر التعديلات للجمهور'
                      : 'Publish Draft Live'
                    : isAr
                    ? 'منشور ومُحدّث'
                    : 'Live & Synced'}
                </span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isAr ? 'إعادة الضبط' : 'Reset'}</span>
            </button>

            <button
              type="button"
              onClick={() => setJsonModalOpen(true)}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>{isAr ? 'توليد وحفظ الإعدادات (JSON)' : 'Generate & Save JSON'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Export / Save Settings JSON Modal */}
      {jsonModalOpen && (
        <div
          dir={uiLang === 'ar' ? 'rtl' : 'ltr'}
          className="rouh-studio-drawer fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setJsonModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-stone-900 shadow-2xl dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100"
          >
            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5 dark:border-stone-800">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {isAr ? 'كود إعدادات الهوية (JSON)' : 'Storefront Identity JSON'}
                </h3>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                  {isAr
                    ? 'جاهز للنسخ أو الحفظ في قاعدة بيانات متجرك.'
                    : 'Ready to copy or persist to your storefront database.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setJsonModalOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4">
              <pre
                dir="ltr"
                className="studio-scroll max-h-[48vh] overflow-auto rounded-xl border border-stone-200 bg-stone-950 p-3.5 font-mono text-[11px] leading-relaxed text-emerald-300 dark:border-stone-800"
              >
                {studioSettingsJson}
              </pre>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 bg-stone-50 px-5 py-3.5 dark:border-stone-800 dark:bg-stone-900">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveToServerDb}
                  disabled={savingDb}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  <Database className="h-3.5 w-3.5" />
                  <span>
                    {savingDb
                      ? isAr
                        ? 'جاري الحفظ...'
                        : 'Saving...'
                      : isAr
                      ? 'حفظ في السيرفر (DB)'
                      : 'Save to Server DB'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950"
                >
                  {copiedJson ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedJson ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ JSON' : 'Copy JSON')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{isAr ? 'تحميل .json' : 'Download .json'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setJsonModalOpen(false);
                  onOpenExport();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-200/60 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
              >
                <span>{isAr ? 'تصدير كود HTML كامل ←' : 'Full HTML Export →'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
