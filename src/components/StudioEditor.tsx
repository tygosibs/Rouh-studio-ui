import React, { useState } from 'react';
import {
  Anchor,
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  FileDown,
  Film,
  Gift,
  GripVertical,
  Image as ImageIcon,
  Languages,
  Layout,
  Link2,
  Maximize2,
  Monitor,
  Moon,
  Palette,
  Plus,
  QrCode,
  RotateCcw,
  Share2,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Trash2,
  Undo2,
  Upload,
  User,
  Waves,
  Zap,
} from 'lucide-react';
import { ALL_AR_FONTS, ALL_EN_FONTS, TYPOGRAPHY_PERSONAS } from '../data/i18n';
import {
  applyTypographyPersona,
  FULL_SIDEBAR_ITEMS_AR,
  FULL_SIDEBAR_ITEMS_EN,
  FULL_TOPNAV_LINKS_AR,
  FULL_TOPNAV_LINKS_EN,
  GENERATED_IMAGES,
  getThemeMotionNature,
  SAMPLE_VIDEO_PRESETS,
  SIDEBAR_STYLES,
  STORE_LAYOUT_MODES,
  switchConfigLanguage,
  toggleConfigLightDark,
  TOP_NAV_STYLES,
} from '../data/themes';
import { uploadFileToServer } from '../utils/analytics';
import { ColorLibrariesStudio } from './ColorLibrariesStudio';
import {
  Hero3DMode,
  ImagePlacement,
  MotionRevealStyle,
  OfferDisplayMode,
  OfferMotionStyle,
  PageColors,
  PageConfig,
  PageSectionKey,
  SidebarIconName,
  SidebarMode,
  SidebarVisualStyle,
  SocialDisplayStyle,
  SocialPlatform,
  StoreLayoutMode,
  TopNavStyle,
  UiLanguage,
  VideoAspectOverride,
  VideoTriggerMode,
  ViewportSize,
} from '../types/studio';
import { parseSmartVideoUrl } from '../utils/videoParser';
import { LandingRenderer } from './LandingRenderer';

type StudioSection = 'brand' | 'media' | 'video' | 'offers' | 'colors' | 'motion' | 'sections' | 'social';

interface StudioEditorProps {
  config: PageConfig;
  uiLang: UiLanguage;
  onChange: (updater: (prev: PageConfig) => PageConfig) => void;
  onResetTheme: () => void;
  onOpenFullscreen: () => void;
  publishedAt?: string | null;
  hasUnpublishedChanges?: boolean;
  onPublishLive?: () => Promise<void> | void;
  onRevertToPublished?: () => void;
  isPublishing?: boolean;
}

function moveItem<T>(arr: T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

function reorderList<T>(arr: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= arr.length ||
    toIndex >= arr.length
  ) {
    return arr;
  }
  const copy = [...arr];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

const SECTION_VISIBILITY_MAP: Record<PageSectionKey, keyof PageConfig['visibility']> = {
  offers: 'offersSection',
  video: 'videoSection',
  features: 'featuresSection',
  gallery: 'gallerySection',
  commission: 'commissionSection',
  downloads: 'downloadsSection',
  qr: 'qrSection',
  pricing: 'pricingSection',
  testimonials: 'testimonialsSection',
};

export const StudioEditor: React.FC<StudioEditorProps> = ({
  config,
  uiLang,
  onChange,
  onResetTheme,
  onOpenFullscreen,
  publishedAt,
  hasUnpublishedChanges = false,
  onPublishLive,
  onRevertToPublished,
  isPublishing = false,
}) => {
  const isAr = uiLang === 'ar';
  const [activeSection, setActiveSection] = useState<StudioSection>('brand');
  const [viewport, setViewport] = useState<ViewportSize>('desktop');
  const [savedNotice, setSavedNotice] = useState(false);
  const [dragState, setDragState] = useState<{ listKey: string; index: number } | null>(null);
  const [uploadingFileIdx, setUploadingFileIdx] = useState<number | null>(null);
  const [fileUploadNotice, setFileUploadNotice] = useState<string | null>(null);
  const themeNature = getThemeMotionNature(config.themeId);
  const isKineticTheme = themeNature === 'kinetic';

  const sectionLabels: Record<PageSectionKey, string> = {
    offers: isAr ? 'العروض الترويجية التفاعلية' : 'Interactive Promo Offers',
    video: isAr ? 'مشغّل الفيديو الذكي' : 'Smart Video Showcase',
    features: isAr ? 'قسم المميزات والقدرات' : 'Features Grid',
    gallery: isAr ? 'معرض الأعمال والمنتجات' : 'Gallery & Products',
    commission: isAr ? 'بناء طلبات التنفيذ الخاصة' : 'Custom Commission Builder',
    downloads: isAr ? 'مركز الملفات والتحميلات' : 'Downloadable Files & Docs',
    qr: isAr ? 'كارت QR للتغليف والمعارض' : 'Print-to-Digital QR Card',
    pricing: isAr ? 'باقات الأسعار والاشتراك' : 'Pricing Plans',
    testimonials: isAr ? 'آراء العملاء والتوصيات' : 'Testimonials',
  };

  const studioTabs: {
    id: StudioSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'brand', label: isAr ? 'القوائم والهوية' : 'Nav & Brand', icon: Layout },
    { id: 'media', label: isAr ? 'الصور والطبقات' : 'Media & Extra', icon: ImageIcon },
    { id: 'video', label: isAr ? 'الفيديو الذكي' : 'Smart Video', icon: Film },
    { id: 'offers', label: isAr ? 'العروض التفاعلية' : 'Promo Offers', icon: Gift },
    { id: 'colors', label: isAr ? 'الألوان والأحجام' : 'Colors & Type', icon: Palette },
    { id: 'motion', label: isAr ? 'الحركات و3D' : 'Motion & 3D', icon: Zap },
    { id: 'sections', label: isAr ? 'الأقسام والـ QR' : 'Order, QR & Spec', icon: Eye },
    { id: 'social', label: isAr ? 'التواصل' : 'Social & WA', icon: Share2 },
  ];

  const renderPublishPill = (published: boolean, onToggle: () => void) => (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors ${
        published
          ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
          : 'bg-stone-200 text-stone-700 hover:bg-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          published ? 'bg-white' : 'bg-stone-500 dark:bg-stone-400'
        }`}
      />
      <span>
        {published
          ? isAr
            ? 'معلن للجمهور'
            : 'Public'
          : isAr
          ? 'غير معلن'
          : 'Hidden'}
      </span>
    </button>
  );

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target:
      | 'hero'
      | 'logo'
      | 'poster'
      | 'banner'
      | 'avatar'
      | { extraIdx: number }
      | { galleryIdx: number }
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      onChange((prev) => {
        if (target === 'logo') return { ...prev, logoUrl: result };
        if (target === 'banner') return { ...prev, bannerImageUrl: result };
        if (target === 'avatar') return { ...prev, artistAvatarUrl: result };
        if (target === 'poster') return { ...prev, video: { ...prev.video, posterUrl: result } };
        if (target === 'hero') return { ...prev, heroMedia: { ...prev.heroMedia, imageUrl: result } };
        if ('extraIdx' in target) {
          const next = [...prev.extraMedia];
          if (next[target.extraIdx]) {
            next[target.extraIdx] = { ...next[target.extraIdx], url: result, type: 'image' };
          }
          return { ...prev, extraMedia: next };
        }
        const nextGallery = [...prev.gallery];
        if (nextGallery[target.galleryIdx]) {
          nextGallery[target.galleryIdx] = { ...nextGallery[target.galleryIdx], imageUrl: result };
        }
        return { ...prev, gallery: nextGallery };
      });
    };
    reader.readAsDataURL(file);
  };

  const handleUniversalFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    downloadIdx: number
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFileIdx(downloadIdx);
    setFileUploadNotice(null);
    try {
      const uploaded = await uploadFileToServer(file);
      onChange((prev) => {
        const next = [...prev.downloads];
        if (next[downloadIdx]) {
          const baseName = uploaded.fileName.replace(/\.[^.]+$/, '');
          next[downloadIdx] = {
            ...next[downloadIdx],
            fileUrl: uploaded.url,
            fileSize: uploaded.fileSize,
            fileName: uploaded.fileName,
            fileExt: uploaded.fileExt,
            title: next[downloadIdx].title || baseName || uploaded.fileName,
          };
        }
        return { ...prev, downloads: next };
      });
    } catch (err) {
      setFileUploadNotice(
        err instanceof Error
          ? err.message
          : isAr
          ? 'تعذر رفع الملف (الحد الأقصى 25 ميجابايت)'
          : 'Failed to upload file (max 25 MB)'
      );
    } finally {
      setUploadingFileIdx(null);
      e.target.value = '';
    }
  };

  const parsedVideo = parseSmartVideoUrl(
    config.video.rawUrl,
    config.video.aspectOverride,
    config.video.triggerMode,
    config.video.hidePlatformChrome
  );

  const viewportWidthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
      ? 'max-w-[768px]'
      : 'max-w-full';

  const triggerManualSave = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const inputBase =
    'rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-stone-900 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:focus:border-stone-400';

  return (
    <div className="overscroll-x-none flex h-[calc(100vh-61px)] flex-col overflow-hidden bg-stone-100 dark:bg-stone-950 lg:flex-row">
      {/* Studio Control Sidebar (Inspector) */}
      <aside className="flex w-full shrink-0 flex-col border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900 lg:h-full lg:w-[450px] lg:border-b-0 lg:border-e">
        {/* Inspector Section Switcher */}
        <div className="grid grid-cols-4 gap-1 border-b border-stone-200 bg-stone-50 p-2 dark:border-stone-800 dark:bg-stone-950">
          {studioTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'bg-stone-900 text-white shadow-xs dark:bg-stone-100 dark:text-stone-950'
                    : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Inspector Form Area */}
        <div className="studio-scroll flex-1 space-y-6 overflow-y-auto p-5 text-sm">
          {/* 1. BRAND, TOP NAV & SIDEBAR STUDIO */}
          {activeSection === 'brand' && (
            <div className="space-y-6">
              {/* Brand & Logo */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {isAr ? 'الهوية والشعار (Logo)' : 'Brand Identity & Logo'}
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {isAr ? 'اسم العلامة التجارية' : 'Brand Name'}
                  </label>
                  <input
                    type="text"
                    value={config.brandName}
                    onChange={(e) => onChange((prev) => ({ ...prev, brandName: e.target.value }))}
                    className={`mt-1 w-full ${inputBase}`}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-700 dark:text-stone-300">
                    {isAr ? 'إظهار الاسم بجانب اللوجو' : 'Show text beside logo'}
                  </span>
                  <input
                    type="checkbox"
                    checked={config.showBrandText}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, showBrandText: e.target.checked }))
                    }
                    className="h-4 w-4 accent-stone-900 dark:accent-stone-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {isAr ? 'صورة اللوجو (رابط أو رفع)' : 'Logo Image (URL or Upload)'}
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={config.logoUrl}
                      onChange={(e) => onChange((prev) => ({ ...prev, logoUrl: e.target.value }))}
                      placeholder="https://.../logo.png"
                      className={`min-w-0 flex-1 ${inputBase}`}
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{isAr ? 'رفع' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'logo')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                {config.logoUrl && (
                  <div>
                    <div className="flex justify-between text-xs text-stone-700 dark:text-stone-300">
                      <span>{isAr ? 'ارتفاع اللوجو' : 'Logo Height'}</span>
                      <span className="tabular-nums">{config.logoSize}px</span>
                    </div>
                    <input
                      type="range"
                      min={24}
                      max={64}
                      value={config.logoSize}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, logoSize: Number(e.target.value) }))
                      }
                      className="mt-1 w-full accent-stone-900 dark:accent-stone-100"
                    />
                  </div>
                )}
              </div>

              {/* TOP NAVIGATION BAR STUDIO */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                    {isAr ? 'القائمة العلوية (Top Navbar)' : 'Top Navigation Bar'}
                  </h3>
                  <label className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-300">
                    <input
                      type="checkbox"
                      checked={config.visibility.topNav}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          visibility: { ...prev.visibility, topNav: e.target.checked },
                        }))
                      }
                      className="h-4 w-4 accent-stone-900"
                    />
                    <span>{isAr ? 'مفعلة' : 'Visible'}</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {isAr ? 'نمط تصميم القائمة العلوية' : 'Top Bar Layout Style'}
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {TOP_NAV_STYLES.map((style) => (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            topNavStyle: style.id as TopNavStyle,
                          }))
                        }
                        className={`cursor-pointer rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                          config.topNavStyle === style.id
                            ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                            : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                        }`}
                      >
                        {isAr ? style.nameAr : style.nameEn}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 px-3 py-2 text-xs dark:border-stone-800">
                    <span className="text-stone-700 dark:text-stone-300">
                      {isAr ? 'تثبيت عند التمرير' : 'Sticky Header'}
                    </span>
                    <input
                      type="checkbox"
                      checked={config.topNavSticky}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, topNavSticky: e.target.checked }))
                      }
                      className="h-4 w-4 accent-stone-900"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 px-3 py-2 text-xs dark:border-stone-800">
                    <span className="text-stone-700 dark:text-stone-300">
                      {isAr ? 'إظهار الزر' : 'Show CTA'}
                    </span>
                    <input
                      type="checkbox"
                      checked={config.visibility.topNavCta}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          visibility: { ...prev.visibility, topNavCta: e.target.checked },
                        }))
                      }
                      className="h-4 w-4 accent-stone-900"
                    />
                  </label>
                </div>

                {config.visibility.topNavCta && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={config.topNavCtaLabel}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, topNavCtaLabel: e.target.value }))
                      }
                      placeholder={isAr ? 'نص زر الهيدر' : 'CTA label'}
                      className={inputBase}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={config.topNavCtaHref}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, topNavCtaHref: e.target.value }))
                      }
                      placeholder="#pricing"
                      className={inputBase}
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {isAr ? 'روابط القائمة العلوية' : 'Top Nav Links'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          topNavLinks:
                            prev.language === 'ar'
                              ? FULL_TOPNAV_LINKS_AR.map((l) => ({ ...l }))
                              : FULL_TOPNAV_LINKS_EN.map((l) => ({ ...l })),
                        }))
                      }
                      className="cursor-pointer rounded-md border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
                    >
                      {isAr ? 'تعبئة كل الأقسام' : 'Fill All Sections'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          topNavLinks: [
                            ...prev.topNavLinks,
                            {
                              id: `nav-${Date.now()}`,
                              label: isAr ? 'رابط جديد' : 'New Link',
                              href: '#hero',
                            },
                          ],
                        }))
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200"
                    >
                      <Plus className="h-3 w-3" />
                      <span>{isAr ? 'إضافة رابط' : 'Add Link'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {config.topNavLinks.map((link, idx) => (
                    <div key={link.id} className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            topNavLinks: moveItem(prev.topNavLinks, idx, -1),
                          }))
                        }
                        className="cursor-pointer rounded p-1 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            topNavLinks: moveItem(prev.topNavLinks, idx, 1),
                          }))
                        }
                        className="cursor-pointer rounded p-1 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <input
                        type="text"
                        value={link.label}
                        onChange={(e) =>
                          onChange((prev) => {
                            const updated = [...prev.topNavLinks];
                            updated[idx] = { ...updated[idx], label: e.target.value };
                            return { ...prev, topNavLinks: updated };
                          })
                        }
                        className={`w-1/2 ${inputBase}`}
                        placeholder={isAr ? 'الاسم' : 'Label'}
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={link.href}
                        onChange={(e) =>
                          onChange((prev) => {
                            const updated = [...prev.topNavLinks];
                            updated[idx] = { ...updated[idx], href: e.target.value };
                            return { ...prev, topNavLinks: updated };
                          })
                        }
                        className={`w-1/2 ${inputBase}`}
                        placeholder="#section"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            topNavLinks: prev.topNavLinks.filter((l) => l.id !== link.id),
                          }))
                        }
                        className="cursor-pointer rounded-md p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* SIDEBAR MENU STUDIO */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {isAr ? 'القائمة الجانبية (Sidebar Menu)' : 'Sidebar Navigation'}
                </h3>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'fixed', label: isAr ? 'ثابتة ظاهرة' : 'Fixed Rail' },
                      { id: 'collapsible', label: isAr ? 'منسدلة بالضغط' : 'Collapsible' },
                      { id: 'hidden', label: isAr ? 'مخفية' : 'Hidden' },
                    ] as { id: SidebarMode; label: string }[]
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, sidebarMode: mode.id }))}
                      className={`cursor-pointer rounded-lg border py-2 text-[11px] font-semibold ${
                        config.sidebarMode === mode.id
                          ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                          : 'border-stone-200 bg-white text-stone-700 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                {config.sidebarMode !== 'hidden' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                        {isAr ? 'تصميم القائمة الجانبية' : 'Sidebar Visual Style'}
                      </label>
                      <div className="mt-2 grid grid-cols-2 gap-1.5">
                        {SIDEBAR_STYLES.map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() =>
                              onChange((prev) => ({
                                ...prev,
                                sidebarStyle: st.id as SidebarVisualStyle,
                              }))
                            }
                            className={`cursor-pointer rounded-lg border px-2.5 py-2 text-[11px] font-semibold ${
                              config.sidebarStyle === st.id
                                ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                                : 'border-stone-200 bg-white text-stone-700 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                            }`}
                          >
                            {isAr ? st.nameAr : st.nameEn}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {(['right', 'left'] as const).map((side) => (
                        <button
                          key={side}
                          type="button"
                          onClick={() => onChange((prev) => ({ ...prev, sidebarSide: side }))}
                          className={`flex-1 cursor-pointer rounded-lg border py-1.5 text-xs font-semibold ${
                            config.sidebarSide === side
                              ? 'border-stone-900 bg-stone-100 text-stone-900 dark:border-stone-300 dark:bg-stone-800 dark:text-stone-100'
                              : 'border-stone-200 text-stone-600 dark:border-stone-700 dark:text-stone-400'
                          }`}
                        >
                          {side === 'right'
                            ? isAr
                              ? 'جهة اليمين'
                              : 'Right Side'
                            : isAr
                            ? 'جهة اليسار'
                            : 'Left Side'}
                        </button>
                      ))}
                    </div>

                    {config.sidebarStyle !== 'compact-icons' && (
                      <div>
                        <div className="flex justify-between text-xs text-stone-700 dark:text-stone-300">
                          <span>{isAr ? 'عرض القائمة الجانبية' : 'Sidebar Width'}</span>
                          <span className="tabular-nums">{config.sidebarWidth}px</span>
                        </div>
                        <input
                          type="range"
                          min={220}
                          max={320}
                          value={config.sidebarWidth}
                          onChange={(e) =>
                            onChange((prev) => ({
                              ...prev,
                              sidebarWidth: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full accent-stone-900 dark:accent-stone-100"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 px-3 py-2 text-xs dark:border-stone-800">
                        <span className="text-stone-700 dark:text-stone-300">
                          {isAr ? 'بحث داخل القائمة' : 'Sidebar Search'}
                        </span>
                        <input
                          type="checkbox"
                          checked={config.visibility.sidebarSearch}
                          onChange={(e) =>
                            onChange((prev) => ({
                              ...prev,
                              visibility: {
                                ...prev.visibility,
                                sidebarSearch: e.target.checked,
                              },
                            }))
                          }
                          className="h-4 w-4 accent-stone-900"
                        />
                      </label>
                      <label className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 px-3 py-2 text-xs dark:border-stone-800">
                        <span className="text-stone-700 dark:text-stone-300">
                          {isAr ? 'بطاقة الإجراء السفلية' : 'Sidebar Footer CTA'}
                        </span>
                        <input
                          type="checkbox"
                          checked={config.visibility.sidebarFooterCard}
                          onChange={(e) =>
                            onChange((prev) => ({
                              ...prev,
                              visibility: {
                                ...prev.visibility,
                                sidebarFooterCard: e.target.checked,
                              },
                            }))
                          }
                          className="h-4 w-4 accent-stone-900"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={config.sidebarTitle}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, sidebarTitle: e.target.value }))
                        }
                        placeholder={isAr ? 'عنوان القائمة' : 'Sidebar title'}
                        className={inputBase}
                      />
                      <input
                        type="text"
                        value={config.sidebarCtaLabel}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, sidebarCtaLabel: e.target.value }))
                        }
                        placeholder={isAr ? 'نص زر البطاقة' : 'Footer CTA'}
                        className={inputBase}
                      />
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                          {isAr ? 'عناصر القائمة الجانبية (الدليل)' : 'Sidebar Directory Items'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onChange((prev) => ({
                                ...prev,
                                sidebarItems:
                                  prev.language === 'ar'
                                    ? FULL_SIDEBAR_ITEMS_AR.map((s) => ({ ...s }))
                                    : FULL_SIDEBAR_ITEMS_EN.map((s) => ({ ...s })),
                              }))
                            }
                            className="cursor-pointer rounded-md border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
                          >
                            {isAr ? 'تعبئة كل الأقسام' : 'Fill Directory'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChange((prev) => ({
                                ...prev,
                                sidebarItems: [
                                  ...prev.sidebarItems,
                                  {
                                    id: `side-${Date.now()}`,
                                    label: isAr ? 'عنصر جديد' : 'New Item',
                                    href: '#hero',
                                    caption: isAr ? 'وصف مختصر' : 'Short caption',
                                    icon: 'star',
                                  },
                                ],
                              }))
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-[11px] font-semibold dark:border-stone-700 dark:text-stone-200"
                          >
                            <Plus className="h-3 w-3" />
                            <span>{isAr ? 'إضافة عنصر' : 'Add Item'}</span>
                          </button>
                        </div>
                      </div>

                      {config.sidebarItems.map((item, idx) => (
                        <div
                          key={item.id}
                          className="space-y-1.5 rounded-xl border border-stone-200 bg-stone-50 p-2.5 dark:border-stone-800 dark:bg-stone-950"
                        >
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onChange((prev) => ({
                                  ...prev,
                                  sidebarItems: moveItem(prev.sidebarItems, idx, -1),
                                }))
                              }
                              className="cursor-pointer p-1 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onChange((prev) => ({
                                  ...prev,
                                  sidebarItems: moveItem(prev.sidebarItems, idx, 1),
                                }))
                              }
                              className="cursor-pointer p-1 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <select
                              value={item.icon || 'home'}
                              onChange={(e) =>
                                onChange((prev) => {
                                  const next = [...prev.sidebarItems];
                                  next[idx] = {
                                    ...next[idx],
                                    icon: e.target.value as SidebarIconName,
                                  };
                                  return { ...prev, sidebarItems: next };
                                })
                              }
                              className="rounded-md border border-stone-200 bg-white px-1.5 py-1 text-[11px] dark:border-stone-700 dark:bg-stone-900"
                            >
                              <option value="home">Home</option>
                              <option value="film">Film</option>
                              <option value="layers">Layers</option>
                              <option value="grid">Grid</option>
                              <option value="tag">Tag</option>
                              <option value="message">Chat</option>
                              <option value="star">Star</option>
                              <option value="briefcase">Work</option>
                              <option value="file">File</option>
                              <option value="gift">Gift</option>
                              <option value="link">Link</option>
                              <option value="user">User</option>
                              <option value="qr">QR Code</option>
                              <option value="sparkles">Custom</option>
                            </select>
                            <input
                              type="text"
                              value={item.label}
                              onChange={(e) =>
                                onChange((prev) => {
                                  const next = [...prev.sidebarItems];
                                  next[idx] = { ...next[idx], label: e.target.value };
                                  return { ...prev, sidebarItems: next };
                                })
                              }
                              className={`min-w-0 flex-1 ${inputBase}`}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                onChange((prev) => ({
                                  ...prev,
                                  sidebarItems: prev.sidebarItems.filter(
                                    (s) => s.id !== item.id
                                  ),
                                }))
                              }
                              className="cursor-pointer p-1 text-stone-400 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <input
                              type="text"
                              value={item.caption || ''}
                              onChange={(e) =>
                                onChange((prev) => {
                                  const next = [...prev.sidebarItems];
                                  next[idx] = { ...next[idx], caption: e.target.value };
                                  return { ...prev, sidebarItems: next };
                                })
                              }
                              placeholder={isAr ? 'وصف فرعي' : 'Caption'}
                              className={inputBase}
                            />
                            <input
                              type="text"
                              dir="ltr"
                              value={item.href}
                              onChange={(e) =>
                                onChange((prev) => {
                                  const next = [...prev.sidebarItems];
                                  next[idx] = { ...next[idx], href: e.target.value };
                                  return { ...prev, sidebarItems: next };
                                })
                              }
                              placeholder="#section"
                              className={inputBase}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* 2. MEDIA & LAYERING */}
          {activeSection === 'media' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {isAr ? 'موضع الصورة بالنسبة للنص' : 'Hero Image Layering'}
                </h3>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  {isAr
                    ? 'اختر وضع الصورة خلف الكلام بشفافية، أمام الكلام كطبقة بارزة، أو بجانبه.'
                    : 'Place media behind text with opacity/scrim, in front as a floating stage, or split.'}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'behind', label: isAr ? 'خلف الكلام (بشفافية)' : 'Behind Text' },
                      { id: 'foreground', label: isAr ? 'أمام الكلام (طبقة عائمة)' : 'Foreground Stage' },
                      { id: 'split', label: isAr ? 'بجانب الكلام (مقسم)' : 'Split Beside Text' },
                      { id: 'hidden', label: isAr ? 'إخفاء الصورة' : 'Hidden' },
                    ] as { id: ImagePlacement; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          heroMedia: { ...prev.heroMedia, placement: opt.id },
                        }))
                      }
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        config.heroMedia.placement === opt.id
                          ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                          : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  {isAr ? 'رابط الصورة أو رفع ملف من جهازك' : 'Image URL or File Upload'}
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={config.heroMedia.imageUrl}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        heroMedia: { ...prev.heroMedia, imageUrl: e.target.value },
                      }))
                    }
                    placeholder="https://..."
                    className={`min-w-0 flex-1 ${inputBase}`}
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{isAr ? 'رفع' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'hero')}
                      className="hidden"
                    />
                  </label>
                </div>

                <p className="mt-3 text-[11px] font-medium text-stone-500 dark:text-stone-400">
                  {isAr ? 'أو اختر من صور الاستوديو الجاهزة:' : 'Or pick from Studio Gallery:'}
                </p>
                <div className="mt-2 grid grid-cols-5 gap-2">
                  {Object.entries(GENERATED_IMAGES).map(([key, url]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          heroMedia: { ...prev.heroMedia, imageUrl: url },
                        }))
                      }
                      className={`aspect-square cursor-pointer overflow-hidden rounded-lg border-2 ${
                        config.heroMedia.imageUrl === url
                          ? 'border-stone-900 dark:border-stone-100'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt={key} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <span>{isAr ? 'شفافية الصورة' : 'Image Opacity'}</span>
                    <span className="tabular-nums">{config.heroMedia.opacity}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={config.heroMedia.opacity}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        heroMedia: { ...prev.heroMedia, opacity: Number(e.target.value) },
                      }))
                    }
                    className="mt-1.5 w-full accent-stone-900 dark:accent-stone-100"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <span>{isAr ? 'طبقة التعتيم فوق الخلفية' : 'Contrast Scrim'}</span>
                    <span className="tabular-nums">{config.heroMedia.scrimOpacity}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={90}
                    value={config.heroMedia.scrimOpacity}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        heroMedia: { ...prev.heroMedia, scrimOpacity: Number(e.target.value) },
                      }))
                    }
                    className="mt-1.5 w-full accent-stone-900 dark:accent-stone-100"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <span>{isAr ? 'ضبابية الخلفية (Blur)' : 'Background Blur'}</span>
                    <span className="tabular-nums">{config.heroMedia.blurAmount}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={config.heroMedia.blurAmount}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        heroMedia: { ...prev.heroMedia, blurAmount: Number(e.target.value) },
                      }))
                    }
                    className="mt-1.5 w-full accent-stone-900 dark:accent-stone-100"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <span>{isAr ? 'استدارة حواف الإطار' : 'Corner Radius'}</span>
                    <span className="tabular-nums">{config.heroMedia.borderRadius}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={32}
                    value={config.heroMedia.borderRadius}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        heroMedia: { ...prev.heroMedia, borderRadius: Number(e.target.value) },
                      }))
                    }
                    className="mt-1.5 w-full accent-stone-900 dark:accent-stone-100"
                  />
                </div>
              </div>

              {/* Extra Inline Images & Videos (Direct Links Inside Page) */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                      {isAr ? 'روابط صور وفيديوهات إضافية بالصفحة' : 'Extra Inline Images & Videos'}
                    </h3>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400">
                      {isAr
                        ? 'تظهر مباشرة داخل المعرض ويمكن سحبها وترتيبها.'
                        : 'Displayed directly inside the page with drag-and-drop order.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          extraMedia: [
                            ...prev.extraMedia,
                            {
                              id: `em-${Date.now()}`,
                              title: isAr ? 'صورة إضافية' : 'Extra Image',
                              type: 'image',
                              url: GENERATED_IMAGES.craftAtelier,
                              published: true,
                            },
                          ],
                        }))
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-200 px-2 py-1 text-[11px] font-semibold dark:border-stone-700 dark:text-stone-200"
                    >
                      <Plus className="h-3 w-3" />
                      <span>{isAr ? 'صورة' : 'Image'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          extraMedia: [
                            ...prev.extraMedia,
                            {
                              id: `em-${Date.now()}`,
                              title: isAr ? 'فيديو مدمج إضافي' : 'Extra Inline Video',
                              type: 'video',
                              url: SAMPLE_VIDEO_PRESETS[0].url,
                              published: true,
                            },
                          ],
                        }))
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-200 px-2 py-1 text-[11px] font-semibold dark:border-stone-700 dark:text-stone-200"
                    >
                      <Plus className="h-3 w-3" />
                      <span>{isAr ? 'فيديو' : 'Video'}</span>
                    </button>
                  </div>
                </div>

                {config.extraMedia.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-stone-200 p-3 text-center text-[11px] text-stone-500 dark:border-stone-800 dark:text-stone-400">
                    {isAr
                      ? 'لا توجد روابط صور أو فيديوهات إضافية بعد.'
                      : 'No extra inline images or videos added yet.'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {config.extraMedia.map((em, idx) => (
                      <div
                        key={em.id}
                        draggable
                        onDragStart={() => setDragState({ listKey: 'extraMedia', index: idx })}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragState?.listKey === 'extraMedia') {
                            onChange((prev) => ({
                              ...prev,
                              extraMedia: reorderList(prev.extraMedia, dragState.index, idx),
                            }));
                            setDragState(null);
                          }
                        }}
                        className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            <GripVertical className="h-3.5 w-3.5 cursor-grab text-stone-400" />
                            <button
                              type="button"
                              onClick={() =>
                                onChange((prev) => ({
                                  ...prev,
                                  extraMedia: moveItem(prev.extraMedia, idx, -1),
                                }))
                              }
                              className="cursor-pointer p-0.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onChange((prev) => ({
                                  ...prev,
                                  extraMedia: moveItem(prev.extraMedia, idx, 1),
                                }))
                              }
                              className="cursor-pointer p-0.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            <select
                              value={em.type}
                              onChange={(e) =>
                                onChange((prev) => {
                                  const next = [...prev.extraMedia];
                                  next[idx] = {
                                    ...next[idx],
                                    type: e.target.value as 'image' | 'video',
                                  };
                                  return { ...prev, extraMedia: next };
                                })
                              }
                              className="rounded border border-stone-200 bg-white px-1.5 py-0.5 text-[11px] dark:border-stone-700 dark:bg-stone-900"
                            >
                              <option value="image">{isAr ? 'صورة' : 'Image'}</option>
                              <option value="video">{isAr ? 'فيديو' : 'Video'}</option>
                            </select>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {renderPublishPill(em.published, () =>
                              onChange((prev) => {
                                const next = [...prev.extraMedia];
                                next[idx] = { ...next[idx], published: !next[idx].published };
                                return { ...prev, extraMedia: next };
                              })
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                onChange((prev) => ({
                                  ...prev,
                                  extraMedia: prev.extraMedia.filter((x) => x.id !== em.id),
                                }))
                              }
                              className="cursor-pointer p-1 text-stone-400 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <input
                          type="text"
                          value={em.title}
                          onChange={(e) =>
                            onChange((prev) => {
                              const next = [...prev.extraMedia];
                              next[idx] = { ...next[idx], title: e.target.value };
                              return { ...prev, extraMedia: next };
                            })
                          }
                          placeholder={isAr ? 'عنوان الوسيط' : 'Media Title'}
                          className={`w-full ${inputBase}`}
                        />

                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            dir="ltr"
                            value={em.url}
                            onChange={(e) =>
                              onChange((prev) => {
                                const next = [...prev.extraMedia];
                                next[idx] = { ...next[idx], url: e.target.value };
                                return { ...prev, extraMedia: next };
                              })
                            }
                            placeholder={
                              em.type === 'video'
                                ? 'https://youtube.com/... or tiktok.com/...'
                                : 'https://.../image.jpg'
                            }
                            className={`min-w-0 flex-1 ${inputBase}`}
                          />
                          {em.type === 'image' && (
                            <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
                              <Upload className="h-3 w-3" />
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleFileUpload(e, { extraIdx: idx })}
                                className="hidden"
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. SMART VIDEO PLAYER */}
          {activeSection === 'video' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                    {isAr ? 'مشغّل الفيديو الذكي المدمج' : 'Smart Embedded Video'}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {isAr
                      ? 'يعرض الفيديو داخل صفحتك بدون إظهار الرابط أو تحويل الزائر لموقع آخر.'
                      : 'Plays inline inside your page without exposing external links.'}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={config.video.enabled}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      video: { ...prev.video, enabled: e.target.checked },
                    }))
                  }
                  className="h-4 w-4 accent-stone-900 dark:accent-stone-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  {isAr
                    ? 'رابط الفيديو (يوتيوب / ستوري / تيك توك / فيسبوك / ريلز / MP4)'
                    : 'Video URL (YouTube / Shorts / TikTok / Facebook / Reels / MP4)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={config.video.rawUrl}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      video: { ...prev.video, rawUrl: e.target.value },
                    }))
                  }
                  placeholder="https://www.youtube.com/shorts/..."
                  className={`mt-1.5 w-full ${inputBase}`}
                />
                <div className="mt-2 flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                  <span>{parsedVideo.platformLabel}</span>
                  <span className="tabular-nums">{parsedVideo.effectiveAspect}</span>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  {isAr ? 'جرّب نماذج جاهزة:' : 'Quick Test Samples:'}
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SAMPLE_VIDEO_PRESETS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          video: { ...prev.video, rawUrl: sample.url, enabled: true },
                        }))
                      }
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                        config.video.rawUrl === sample.url
                          ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                          : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                      }`}
                    >
                      {isAr ? sample.labelAr : sample.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  {isAr ? 'نسبة العرض والارتفاع' : 'Aspect Ratio Adaptation'}
                </label>
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'auto', label: isAr ? 'تلقائي' : 'Auto' },
                      { id: '16:9', label: '16:9' },
                      { id: '9:16', label: '9:16' },
                      { id: '1:1', label: '1:1' },
                    ] as { id: VideoAspectOverride; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          video: { ...prev.video, aspectOverride: opt.id },
                        }))
                      }
                      className={`cursor-pointer rounded-lg border py-2 text-[11px] font-semibold ${
                        config.video.aspectOverride === opt.id
                          ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                          : 'border-stone-200 bg-white text-stone-700 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  {isAr ? 'أسلوب التشغيل' : 'Playback Trigger'}
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'click', label: isAr ? 'عند الضغط على التشغيل' : 'Play on Click' },
                      { id: 'autoplay', label: isAr ? 'تشغيل مباشر' : 'Autoplay Inline' },
                    ] as { id: VideoTriggerMode; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          video: { ...prev.video, triggerMode: opt.id },
                        }))
                      }
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-semibold ${
                        config.video.triggerMode === opt.id
                          ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                          : 'border-stone-200 bg-white text-stone-700 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
                <input
                  type="checkbox"
                  checked={config.video.hidePlatformChrome}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      video: { ...prev.video, hidePlatformChrome: e.target.checked },
                    }))
                  }
                  className="mt-0.5 h-4 w-4 accent-stone-900"
                />
                <div>
                  <span className="block text-xs font-bold text-stone-900 dark:text-stone-100">
                    {isAr
                      ? 'عزل الفيديو المنفرد وإخفاء أسهم التيك توك الجانبية'
                      : 'Isolate Single Video (Hide TikTok Side Arrows)'}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-stone-500 dark:text-stone-400">
                    {isAr
                      ? 'يمنع ظهور أسهم التنقل للفيديو السابق أو التالي ويكتفي بعرض الفيديو المحدد فقط.'
                      : 'Prevents prev/next feed carousel arrows on TikTok embeds.'}
                  </span>
                </div>
              </label>
            </div>
          )}

          {/* 4. INTERACTIVE PROMO OFFERS */}
          {activeSection === 'offers' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                    {isAr ? 'العروض الترويجية التفاعلية' : 'Interactive Promo Offers'}
                  </h3>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    {isAr
                      ? 'عروض انضمام وهدايا تتفاعل مع الزائر كنافذة ترحيبية أو شريط متحرك.'
                      : 'Interactive claimable offers with modal, top/bottom carousel, or inline modes.'}
                  </p>
                </div>
                {renderPublishPill(config.visibility.offersSection, () =>
                  onChange((prev) => ({
                    ...prev,
                    visibility: {
                      ...prev.visibility,
                      offersSection: !prev.visibility.offersSection,
                    },
                  }))
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  {isAr ? 'عنوان قسم العروض' : 'Offers Section Title'}
                </label>
                <input
                  type="text"
                  value={config.offersSectionTitle}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, offersSectionTitle: e.target.value }))
                  }
                  className={`mt-1 w-full ${inputBase}`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  {isAr ? 'مكان وطريقة عرض العروض' : 'Offer Display Placement'}
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: 'inline-section',
                        label: isAr ? 'قسم تفاعلي داخل الصفحة' : 'Inline Carousel Section',
                      },
                      {
                        id: 'popup-onload',
                        label: isAr ? 'نافذة ترحيبية عند الفتح' : 'Popup On Load',
                      },
                      {
                        id: 'top-carousel',
                        label: isAr ? 'شريط علوي بأسهم يمين/يسار' : 'Top Carousel Bar',
                      },
                      {
                        id: 'bottom-carousel',
                        label: isAr ? 'شريط سفلي بأسهم يمين/يسار' : 'Bottom Carousel Bar',
                      },
                    ] as { id: OfferDisplayMode; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({ ...prev, offerDisplayMode: opt.id }))
                      }
                      className={`cursor-pointer rounded-lg border px-2.5 py-2 text-start text-[11px] font-semibold transition-colors ${
                        config.offerDisplayMode === opt.id
                          ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                          : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {isAr ? 'حركة الانتقال بين العروض' : 'Offer Transition Motion'}
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'slide-rtl', label: isAr ? 'انزلاق يمين ⇄ يسار' : 'Slide RTL' },
                        { id: 'slide-ltr', label: isAr ? 'انزلاق يسار ⇄ يمين' : 'Slide LTR' },
                        { id: 'fade', label: isAr ? 'تلاشي ناعم (Fade)' : 'Smooth Fade' },
                        {
                          id: 'spotlight-pulse',
                          label: isAr ? 'نبض وإضاءة (Spotlight)' : 'Spotlight Pulse',
                        },
                      ] as { id: OfferMotionStyle; label: string }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onChange((prev) => ({ ...prev, offerMotion: m.id }))}
                        className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                          config.offerMotion === m.id
                            ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                            : 'border-stone-200 bg-white text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {isAr ? 'تقليب تلقائي للعروض' : 'Auto-rotate offers'}
                  </span>
                  <input
                    type="checkbox"
                    checked={config.offerAutoPlay}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, offerAutoPlay: e.target.checked }))
                    }
                    className="h-4 w-4 accent-stone-900"
                  />
                </div>

                {config.offerAutoPlay && (
                  <div>
                    <div className="flex justify-between text-[11px] text-stone-600 dark:text-stone-400">
                      <span>{isAr ? 'سرعة التبديل' : 'Rotation Interval'}</span>
                      <span className="tabular-nums">{config.offerIntervalSec}s</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={12}
                      value={config.offerIntervalSec}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          offerIntervalSec: Number(e.target.value),
                        }))
                      }
                      className="mt-1 w-full accent-stone-900 dark:accent-stone-100"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-stone-800 dark:text-stone-200">
                    {isAr ? 'قائمة العروض (اسحب للترتيب)' : 'Offers List (Drag to Reorder)'}
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        offers: [
                          ...prev.offers,
                          {
                            id: `offer-${Date.now()}`,
                            badge: isAr ? 'عرض جديد' : 'NEW OFFER',
                            headline: isAr
                              ? 'انضم الآن واكسب هدية ترحيبية فورية'
                              : 'Join Now & Unlock an Instant Gift',
                            description: isAr
                              ? 'سجل بياناتك لتفعيل الكوبون والخصم المباشر.'
                              : 'Register to claim your exclusive voucher.',
                            rewardHighlight: isAr ? 'خصم ١٥٪' : '15% OFF',
                            ctaLabel: isAr ? 'انضم الآن واكسب العرض' : 'Join Now & Claim',
                            ctaActionType: 'modal',
                            ctaHref: '#gallery',
                            couponCode: 'ROUH15',
                            published: true,
                          },
                        ],
                      }))
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-[11px] font-semibold dark:border-stone-700 dark:text-stone-200"
                  >
                    <Plus className="h-3 w-3" />
                    <span>{isAr ? 'إضافة عرض' : 'Add Offer'}</span>
                  </button>
                </div>

                {config.offers.map((offer, idx) => (
                  <div
                    key={offer.id}
                    draggable
                    onDragStart={() => setDragState({ listKey: 'offers', index: idx })}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragState?.listKey === 'offers') {
                        onChange((prev) => ({
                          ...prev,
                          offers: reorderList(prev.offers, dragState.index, idx),
                        }));
                        setDragState(null);
                      }
                    }}
                    className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <GripVertical className="h-3.5 w-3.5 cursor-grab text-stone-400" />
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              offers: moveItem(prev.offers, idx, -1),
                            }))
                          }
                          className="cursor-pointer p-0.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              offers: moveItem(prev.offers, idx, 1),
                            }))
                          }
                          className="cursor-pointer p-0.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {renderPublishPill(offer.published, () =>
                          onChange((prev) => {
                            const next = [...prev.offers];
                            next[idx] = { ...next[idx], published: !next[idx].published };
                            return { ...prev, offers: next };
                          })
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              offers: prev.offers.filter((o) => o.id !== offer.id),
                            }))
                          }
                          className="cursor-pointer p-1 text-stone-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={offer.badge}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.offers];
                            next[idx] = { ...next[idx], badge: e.target.value };
                            return { ...prev, offers: next };
                          })
                        }
                        placeholder={isAr ? 'الشارة' : 'Badge'}
                        className={inputBase}
                      />
                      <input
                        type="text"
                        value={offer.rewardHighlight}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.offers];
                            next[idx] = { ...next[idx], rewardHighlight: e.target.value };
                            return { ...prev, offers: next };
                          })
                        }
                        placeholder={isAr ? 'قيمة المكسب' : 'Reward'}
                        className={inputBase}
                      />
                    </div>

                    <input
                      type="text"
                      value={offer.headline}
                      onChange={(e) =>
                        onChange((prev) => {
                          const next = [...prev.offers];
                          next[idx] = { ...next[idx], headline: e.target.value };
                          return { ...prev, offers: next };
                        })
                      }
                      placeholder={isAr ? 'عنوان العرض الرئيسي' : 'Offer Headline'}
                      className={`w-full ${inputBase}`}
                    />

                    <textarea
                      rows={2}
                      value={offer.description}
                      onChange={(e) =>
                        onChange((prev) => {
                          const next = [...prev.offers];
                          next[idx] = { ...next[idx], description: e.target.value };
                          return { ...prev, offers: next };
                        })
                      }
                      placeholder={isAr ? 'تفاصيل العرض' : 'Offer Description'}
                      className={`w-full ${inputBase}`}
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={offer.ctaLabel}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.offers];
                            next[idx] = { ...next[idx], ctaLabel: e.target.value };
                            return { ...prev, offers: next };
                          })
                        }
                        placeholder={isAr ? 'نص الزر' : 'CTA Label'}
                        className={inputBase}
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={offer.couponCode}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.offers];
                            next[idx] = { ...next[idx], couponCode: e.target.value };
                            return { ...prev, offers: next };
                          })
                        }
                        placeholder="COUPON"
                        className={inputBase}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={offer.ctaActionType}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.offers];
                            next[idx] = {
                              ...next[idx],
                              ctaActionType: e.target.value as 'modal' | 'whatsapp' | 'scroll',
                            };
                            return { ...prev, offers: next };
                          })
                        }
                        className={inputBase}
                      >
                        <option value="modal">
                          {isAr ? 'فتح نموذج الانضمام التفاعلي' : 'Interactive Claim Modal'}
                        </option>
                        <option value="whatsapp">
                          {isAr ? 'توجيه مباشر للواتساب' : 'Direct WhatsApp'}
                        </option>
                        <option value="scroll">
                          {isAr ? 'انتقال لقسم بالصفحة' : 'Scroll to Section'}
                        </option>
                      </select>

                      <input
                        type="text"
                        dir="ltr"
                        value={offer.ctaHref}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.offers];
                            next[idx] = { ...next[idx], ctaHref: e.target.value };
                            return { ...prev, offers: next };
                          })
                        }
                        placeholder="#gallery"
                        className={inputBase}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. COLORS & BILINGUAL TYPOGRAPHY SYSTEM */}
          {activeSection === 'colors' && (
            <div className="space-y-6">
              {/* Quick Page Language & Light/Dark Mode */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) =>
                      switchConfigLanguage(prev, prev.language === 'ar' ? 'en' : 'ar')
                    )
                  }
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-stone-200 bg-stone-50 py-2.5 text-xs font-semibold text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                >
                  <Languages className="h-3.5 w-3.5" />
                  <span>
                    {config.language === 'ar' ? 'لغة الصفحة: عربي (RTL)' : 'Page: English (LTR)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) =>
                      toggleConfigLightDark(
                        prev,
                        prev.colors.mode === 'light' ? 'dark' : 'light'
                      )
                    )
                  }
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-stone-200 bg-stone-50 py-2.5 text-xs font-semibold text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                >
                  {config.colors.mode === 'light' ? (
                    <>
                      <Sun className="h-3.5 w-3.5" />
                      <span>{isAr ? 'النمط: نهاري' : 'Mode: Light'}</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" />
                      <span>{isAr ? 'النمط: ليلي' : 'Mode: Dark'}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Fluid Responsive Font Scale Sliders */}
              <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-3.5 dark:border-stone-800 dark:bg-stone-950">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    {isAr
                      ? 'أحجام الخطوط المتجاوبة (تناسب كل الشاشات)'
                      : 'Fluid Responsive Font Sizes'}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, headingScale: 100, bodyScale: 100 }))
                    }
                    className="cursor-pointer text-[10px] font-semibold text-stone-500 underline hover:text-stone-900 dark:text-stone-400"
                  >
                    {isAr ? 'إعادة 100%' : 'Reset 100%'}
                  </button>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <span>{isAr ? 'حجم العناوين الرئيسية والفرعية' : 'Headings Scale'}</span>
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
                    className="mt-1 w-full accent-stone-900 dark:accent-stone-100"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <span>{isAr ? 'حجم النصوص والفقرات' : 'Body Copy Scale'}</span>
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
                    className="mt-1 w-full accent-stone-900 dark:accent-stone-100"
                  />
                </div>
              </div>

              {/* Bilingual Typography Personas (The 5+3 Encylopedia) */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                    {isAr
                      ? 'موسوعة شخصيات الخطوط العربية والإنجليزية'
                      : 'Bilingual Typography Personas'}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                    {isAr
                      ? 'اختر شخصية الخط المناسبة لمتجرك، وتتبدل تلقائياً بين العربي والإنجليزي.'
                      : 'Each persona pairs Arabic & English heading/body fonts automatically.'}
                  </p>
                </div>

                <div className="space-y-2">
                  {TYPOGRAPHY_PERSONAS.map((persona) => {
                    const active = config.typographyPersona === persona.id;
                    return (
                      <button
                        key={persona.id}
                        type="button"
                        onClick={() =>
                          onChange((prev) => applyTypographyPersona(prev, persona.id))
                        }
                        className={`w-full cursor-pointer rounded-xl border p-3 text-start transition-colors ${
                          active
                            ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                            : 'border-stone-200 bg-white text-stone-900 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100 dark:hover:bg-stone-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">
                            {isAr ? persona.nameAr : persona.nameEn}
                          </span>
                          <span
                            className={`text-[10px] ${
                              active ? 'opacity-80' : 'text-stone-500 dark:text-stone-400'
                            }`}
                          >
                            {persona.arHeading} + {persona.enHeading}
                          </span>
                        </div>
                        <p
                          className={`mt-1 text-[11px] ${
                            active ? 'opacity-80' : 'text-stone-500 dark:text-stone-400'
                          }`}
                        >
                          {isAr ? persona.useCaseAr : persona.useCaseEn}
                        </p>
                        <div
                          className="mt-2 flex items-center justify-between border-t border-current/15 pt-1.5 text-xs"
                        >
                          <span style={{ fontFamily: `'${persona.arHeading}', serif` }}>
                            {persona.sampleAr}
                          </span>
                          <span dir="ltr" style={{ fontFamily: `'${persona.enHeading}', serif` }}>
                            {persona.sampleEn}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Granular Font Overrides */}
              <div className="space-y-2.5 border-t border-stone-200 pt-4 dark:border-stone-800">
                <h4 className="text-xs font-bold text-stone-800 dark:text-stone-200">
                  {isAr ? 'تخصيص دقيق لكل خط على حدة' : 'Custom Per-Slot Font Overrides'}
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 dark:text-stone-400">
                      {isAr ? 'خط العناوين العربية' : 'Arabic Heading Font'}
                    </label>
                    <select
                      value={config.arHeadingFont}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, arHeadingFont: e.target.value }))
                      }
                      className={`mt-1 w-full ${inputBase}`}
                    >
                      {ALL_AR_FONTS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 dark:text-stone-400">
                      {isAr ? 'خط النصوص العربية' : 'Arabic Body Font'}
                    </label>
                    <select
                      value={config.arBodyFont}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, arBodyFont: e.target.value }))
                      }
                      className={`mt-1 w-full ${inputBase}`}
                    >
                      {ALL_AR_FONTS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 dark:text-stone-400">
                      {isAr ? 'خط العناوين الإنجليزية' : 'English Heading Font'}
                    </label>
                    <select
                      value={config.enHeadingFont}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, enHeadingFont: e.target.value }))
                      }
                      className={`mt-1 w-full ${inputBase}`}
                    >
                      {ALL_EN_FONTS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 dark:text-stone-400">
                      {isAr ? 'خط النصوص الإنجليزية' : 'English Body Font'}
                    </label>
                    <select
                      value={config.enBodyFont}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, enBodyFont: e.target.value }))
                      }
                      className={`mt-1 w-full ${inputBase}`}
                    >
                      {ALL_EN_FONTS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* 7 Color Encyclopedias: Rouh + DaisyUI + Catppuccin + Radix + Tweakcn + Nice 1000 + Open Color */}
              <ColorLibrariesStudio config={config} uiLang={uiLang} onChange={onChange} />

              {/* Infinite Custom Color Pickers */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {isAr ? 'تخصيص لانهائي للألوان' : 'Infinite Custom Colors'}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      { key: 'background', label: isAr ? 'الخلفية' : 'Background' },
                      { key: 'surface', label: isAr ? 'البطاقات' : 'Surface' },
                      { key: 'text', label: isAr ? 'النص الأساسي' : 'Text' },
                      { key: 'mutedText', label: isAr ? 'النص الثانوي' : 'Muted Text' },
                      { key: 'accent', label: isAr ? 'اللون المميز' : 'Accent' },
                      { key: 'accentText', label: isAr ? 'نص الزر' : 'Accent Text' },
                      { key: 'border', label: isAr ? 'الحدود' : 'Borders' },
                    ] as { key: keyof PageColors; label: string }[]
                  ).map((item) => (
                    <label
                      key={item.key}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 px-2.5 py-2 text-xs dark:border-stone-800"
                    >
                      <span className="text-stone-700 dark:text-stone-300">{item.label}</span>
                      <input
                        type="color"
                        value={String(config.colors[item.key])}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            colors: { ...prev.colors, [item.key]: e.target.value },
                          }))
                        }
                        className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. MOTION ENGINE, UNIVERSAL 3D & MARQUEE */}
          {activeSection === 'motion' && (
            <div className="space-y-5">
              {/* Universal Motion & 3D Freedom Banner + 1-Click Switchers */}
              <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-3.5 dark:border-stone-800 dark:bg-stone-950">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-stone-900 dark:text-stone-50">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    <span>
                      {isAr
                        ? 'تحكم حر كامل: حوّل أي سمة لمتحركة 3D أو ثبتها تماماً'
                        : 'Universal Freedom: Make Any Theme 3D Animated or Static'}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-stone-500 dark:text-stone-400">
                    {isKineticTheme ? (isAr ? 'أصل متحرك' : 'Native 3D') : (isAr ? 'أصل ثابت' : 'Native Static')}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-stone-600 dark:text-stone-400">
                  {isAr
                    ? 'لم يعد هناك سمة مقفولة: يمكنك تحويل أي واجهة ثابتة إلى متحركة ثلاثية الأبعاد، أو تثبيت أي واجهة متحركة لتصبح هادئة وثابتة بضغطة واحدة.'
                    : 'No lock-ins: turn any static layout into interactive 3D motion, or freeze any kinetic layout into a crisp static display.'}
                </p>

                <div className="grid grid-cols-2 gap-2">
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
                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] font-bold transition-colors ${
                      config.hero3DMode === '3d' && config.tilt3D
                        ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                        : 'border-stone-300 bg-white text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100'
                    }`}
                  >
                    <Zap className="h-3.5 w-3.5" />
                    <span>{isAr ? 'تحويل لمتحرك 3D كامل' : 'Full 3D Animated'}</span>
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
                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] font-bold transition-colors ${
                      config.hero3DMode === 'static' && config.motionStyle === 'none' && !config.tilt3D
                        ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                        : 'border-stone-300 bg-white text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100'
                    }`}
                  >
                    <Anchor className="h-3.5 w-3.5" />
                    <span>{isAr ? 'تثبيت كامل (وضع هادئ)' : 'Freeze Static Mode'}</span>
                  </button>
                </div>

                {/* Hero 3D Parallax Override */}
                <div className="space-y-1.5 border-t border-stone-200 pt-2.5 dark:border-stone-800">
                  <span className="block text-[11px] font-bold text-stone-700 dark:text-stone-300">
                    {isAr ? 'وضع العمق ثلاثي الأبعاد للواجهة (Hero 3D)' : 'Hero Interactive 3D Depth'}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'auto', label: isAr ? 'حسب القالب' : 'Theme Auto' },
                        { id: '3d', label: isAr ? 'مفعل 3D للجميع' : 'Force 3D On' },
                        { id: 'static', label: isAr ? 'ثابت بدون 3D' : 'Force Static' },
                      ] as { id: Hero3DMode; label: string }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onChange((prev) => ({ ...prev, hero3DMode: m.id }))}
                        className={`cursor-pointer rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${
                          (config.hero3DMode || 'auto') === m.id
                            ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                            : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Scroll Reveal Style Selector */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {isAr ? 'حركات ظهور العناصر أثناء التمرير (AOS / GSAP)' : 'Scroll Reveal Mode'}
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {(
                    [
                      {
                        id: 'none',
                        titleAr: 'ثابت بدون حركة تمرير',
                        titleEn: 'Static (No Reveal)',
                        descAr: 'عرض مباشر وهادئ لكل الأقسام.',
                        descEn: 'Instant calm visibility.',
                      },
                      {
                        id: 'smooth-up',
                        titleAr: 'انزلاق ناعم للأعلى (Smooth Fade Up)',
                        titleEn: 'Smooth Fade Up',
                        descAr: 'ترتفع البطاقات والأقسام بسلاسة أثناء النزول.',
                        descEn: 'Smooth vertical float as elements enter viewport.',
                      },
                      {
                        id: 'slide-sides',
                        titleAr: 'دخول متبادل من الجانبين (Side Slide)',
                        titleEn: 'Alternating Side Slide',
                        descAr: 'تحرك متناوب من اليمين واليسار.',
                        descEn: 'Alternating horizontal glide.',
                      },
                      {
                        id: 'zoom-in',
                        titleAr: 'تقريب سينمائي للعدسة (Camera Zoom)',
                        titleEn: 'Camera Zoom Reveal',
                        descAr: 'تكبير ناعم يسلط الضوء على تفاصيل القطع.',
                        descEn: 'Subtle camera zoom into place.',
                      },
                      {
                        id: 'flip-3d',
                        titleAr: 'انقلاب منظور 3D (3D Flip)',
                        titleEn: '3D Perspective Flip',
                        descAr: 'عمق ثلاثي الأبعاد متاح على جميع السمات الثابتة والمتحركة.',
                        descEn: '3D perspective depth available across every theme.',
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
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-3 text-start transition-colors ${
                          active
                            ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                            : 'border-stone-200 bg-white text-stone-800 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-200'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-bold">
                            {isAr ? opt.titleAr : opt.titleEn}
                          </div>
                          <p
                            className={`mt-0.5 text-[11px] ${
                              active ? 'opacity-80' : 'text-stone-500 dark:text-stone-400'
                            }`}
                          >
                            {isAr ? opt.descAr : opt.descEn}
                          </p>
                        </div>
                        {active && <Check className="h-4 w-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Hover 3D Tilt, Shine & Smooth Scroll */}
              <div className="space-y-2.5 border-t border-stone-200 pt-4 dark:border-stone-800">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {isAr ? 'تفاعلات الماوس والتمرير' : 'Hover & Scroll Effects'}
                </h3>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
                  <div>
                    <span className="block text-xs font-bold text-stone-900 dark:text-stone-100">
                      {isAr ? 'ميلان 3D مع حركة الماوس (Tilt)' : '3D Card Mouse Tilt'}
                    </span>
                    <span className="text-[11px] text-stone-500 dark:text-stone-400">
                      {isAr
                        ? 'إمالة البطاقات بتتبع ناعم لحركة المؤشر على كل القوالب.'
                        : 'Interactive perspective tilt following mouse position across all themes.'}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(config.tilt3D)}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, tilt3D: e.target.checked }))
                    }
                    className="h-4 w-4 accent-stone-900"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
                  <div>
                    <span className="block text-xs font-bold text-stone-900 dark:text-stone-100">
                      {isAr ? 'لمعة ضوئية وتكبير الصور عند التحويم' : 'Luxury Image Zoom & Light Shine'}
                    </span>
                    <span className="text-[11px] text-stone-500 dark:text-stone-400">
                      {isAr
                        ? 'مرور شعاع ضوئي ناعم مع تكبير هادئ للصورة.'
                        : 'Subtle diagonal light sweep and image zoom on hover.'}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(config.shineEffect)}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, shineEffect: e.target.checked }))
                    }
                    className="h-4 w-4 accent-stone-900"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
                      <Waves className="h-3.5 w-3.5" />
                      <span>{isAr ? 'التمرير الحريري الناعم (Smooth Scroll)' : 'Smooth Silk Scroll'}</span>
                    </div>
                    <span className="text-[11px] text-stone-500 dark:text-stone-400">
                      {isAr
                        ? 'تمرير انسيابي عند الانتقال بين أقسام الصفحة.'
                        : 'Smooth scrolling when navigating anchors.'}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.smoothScroll !== false}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, smoothScroll: e.target.checked }))
                    }
                    className="h-4 w-4 accent-stone-900"
                  />
                </label>
              </div>

              {/* Infinite Running Top Marquee */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <span className="block text-sm font-bold text-stone-900 dark:text-stone-50">
                      {isAr ? 'شريط الأخبار المتحرك اللانهائي (Marquee)' : 'Infinite Top Marquee Bar'}
                    </span>
                    <span className="text-[11px] text-stone-500 dark:text-stone-400">
                      {isAr
                        ? 'شريط متحرك مستمر أعلى المتجر يعرض التنبيهات والعروض.'
                        : 'Continuous scrolling announcement strip above navbar.'}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(config.marqueeEnabled)}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, marqueeEnabled: e.target.checked }))
                    }
                    className="h-4 w-4 accent-stone-900"
                  />
                </label>

                {config.marqueeEnabled && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                      {isAr ? 'نص الشريط المتحرك' : 'Marquee Message'}
                    </label>
                    <input
                      type="text"
                      value={config.marqueeText || ''}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, marqueeText: e.target.value }))
                      }
                      placeholder={
                        isAr ? '✨ شحن مجاني للطلبات فوق ١٥٠٠ ج.م...' : '✨ Free insured shipping...'
                      }
                      className={`w-full ${inputBase}`}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. VISIBILITY, LAYOUTS & CONTENT */}
          {activeSection === 'sections' && (
            <div className="space-y-6">
              {/* 4 Store Gallery Layouts & Card Radius */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {isAr ? 'هيكل عرض المعرض والمنتجات (٤ تخطيطات)' : 'Store & Gallery Layout'}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {STORE_LAYOUT_MODES.map((lay) => {
                    const active = config.storeLayout === lay.id;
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
                        className={`cursor-pointer rounded-xl border p-2.5 text-start transition-colors ${
                          active
                            ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                            : 'border-stone-200 bg-white text-stone-800 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-200'
                        }`}
                      >
                        <span className="block text-xs font-bold">
                          {isAr ? lay.nameAr : lay.nameEn}
                        </span>
                        <span
                          className={`mt-0.5 block text-[10px] ${
                            active ? 'opacity-80' : 'text-stone-500 dark:text-stone-400'
                          }`}
                        >
                          {isAr ? lay.descAr : lay.descEn}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <span>{isAr ? 'استدارة حواف البطاقات' : 'Card Border Radius'}</span>
                    <span className="tabular-nums">{config.cardRadius ?? 14}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    value={config.cardRadius ?? 14}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, cardRadius: Number(e.target.value) }))
                    }
                    className="mt-1.5 w-full accent-stone-900 dark:accent-stone-100"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <span>{isAr ? 'المسافة بين المنتجات (Grid Gap)' : 'Product Grid Gap'}</span>
                    <span className="tabular-nums">{config.gridGap ?? 24}px</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={40}
                    value={config.gridGap ?? 24}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, gridGap: Number(e.target.value) }))
                    }
                    className="mt-1.5 w-full accent-stone-900 dark:accent-stone-100"
                  />
                </div>
              </div>

              {/* DRAG & DROP PAGE SECTION ORDER + GREEN/GRAY PUBLIC TOGGLES */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                    {isAr
                      ? 'ترتيب أقسام الصفحة بالسحب والإفلات + حالة الإعلان'
                      : 'Drag & Drop Section Order + Public Status'}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                    {isAr
                      ? 'اسحب أي صف للأعلى أو للأسفل لتغيير مكانه، واضغط الزر الأخضر/الرمادي لإظهاره أو إخفائه.'
                      : 'Drag any row to reorder sections. Green = Public to visitors, Gray = Hidden.'}
                  </p>
                </div>

                <div className="space-y-2">
                  {config.sectionOrder.map((secKey, idx) => {
                    const visKey = SECTION_VISIBILITY_MAP[secKey];
                    const isPublished = config.visibility[visKey];
                    return (
                      <div
                        key={secKey}
                        draggable
                        onDragStart={() => setDragState({ listKey: 'sectionOrder', index: idx })}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragState?.listKey === 'sectionOrder') {
                            onChange((prev) => ({
                              ...prev,
                              sectionOrder: reorderList(prev.sectionOrder, dragState.index, idx),
                            }));
                            setDragState(null);
                          }
                        }}
                        className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 dark:border-stone-800 dark:bg-stone-950"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-stone-400" />
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                onChange((prev) => ({
                                  ...prev,
                                  sectionOrder: moveItem(prev.sectionOrder, idx, -1),
                                }))
                              }
                              className="cursor-pointer p-0.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onChange((prev) => ({
                                  ...prev,
                                  sectionOrder: moveItem(prev.sectionOrder, idx, 1),
                                }))
                              }
                              className="cursor-pointer p-0.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="truncate text-xs font-semibold text-stone-800 dark:text-stone-200">
                            {sectionLabels[secKey]}
                          </span>
                        </div>

                        {renderPublishPill(isPublished, () =>
                          onChange((prev) => ({
                            ...prev,
                            visibility: {
                              ...prev.visibility,
                              [visKey]: !prev.visibility[visKey],
                            },
                          }))
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* GRANULAR TEXT & UI ELEMENT VISIBILITY (GREEN = PUBLIC / GRAY = HIDDEN) */}
              <div className="border-t border-stone-200 pt-4 dark:border-stone-800">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {isAr ? 'إعلان أو إخفاء النصوص والعناصر' : 'Text & Element Public Toggles'}
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(
                    [
                      { key: 'topNav', label: isAr ? 'القائمة العلوية' : 'Top Navbar' },
                      { key: 'topNavCta', label: isAr ? 'زر القائمة العلوية' : 'Navbar CTA' },
                      { key: 'profileBanner', label: isAr ? 'البانر العلوي الاختياري' : 'Optional Banner' },
                      { key: 'heroKicker', label: isAr ? 'العنوان التمهيدي' : 'Hero Kicker' },
                      { key: 'heroSubtitle', label: isAr ? 'الفقرة التوضيحية' : 'Hero Subtitle' },
                      { key: 'heroPrimaryCta', label: isAr ? 'الزر الأساسي' : 'Primary CTA' },
                      { key: 'heroSecondaryCta', label: isAr ? 'الزر الثانوي' : 'Secondary CTA' },
                      { key: 'heroMetrics', label: isAr ? 'شريط الأرقام' : 'Metrics Strip' },
                      { key: 'artistStory', label: isAr ? 'بطاقة الفنان والروابط' : 'Artist Story & Links' },
                      { key: 'footer', label: isAr ? 'التذييل السفلي' : 'Footer' },
                    ] as { key: keyof PageConfig['visibility']; label: string }[]
                  ).map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 px-3 py-2 text-xs dark:border-stone-800"
                    >
                      <span className="truncate font-medium text-stone-700 dark:text-stone-300">
                        {item.label}
                      </span>
                      {renderPublishPill(config.visibility[item.key], () =>
                        onChange((prev) => ({
                          ...prev,
                          visibility: {
                            ...prev.visibility,
                            [item.key]: !prev.visibility[item.key],
                          },
                        }))
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* OPTIONAL STOREFRONT BANNER */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <ImageIcon className="h-4 w-4 text-stone-700 dark:text-stone-300" />
                    <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                      {isAr ? 'البانر الترحيبي الاختياري' : 'Optional Storefront Banner'}
                    </h3>
                  </div>
                  {renderPublishPill(config.visibility.profileBanner, () =>
                    onChange((prev) => ({
                      ...prev,
                      visibility: {
                        ...prev.visibility,
                        profileBanner: !prev.visibility.profileBanner,
                      },
                    }))
                  )}
                </div>
                {config.visibility.profileBanner && (
                  <div className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
                    <input
                      type="text"
                      value={config.bannerTitle || ''}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, bannerTitle: e.target.value }))
                      }
                      placeholder={isAr ? 'عنوان البانر (اختياري)' : 'Banner headline (optional)'}
                      className={`w-full ${inputBase}`}
                    />
                    <input
                      type="text"
                      value={config.bannerSubtitle || ''}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, bannerSubtitle: e.target.value }))
                      }
                      placeholder={isAr ? 'وصف البانر المختصر' : 'Banner subtitle'}
                      className={`w-full ${inputBase}`}
                    />
                    <div className="flex gap-1.5">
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
                        className={`min-w-0 flex-1 ${inputBase}`}
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
                        <Upload className="h-3 w-3" />
                        <span>{isAr ? 'صورة' : 'Image'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'banner')}
                          className="hidden"
                        />
                      </label>
                      {config.bannerImageUrl && (
                        <button
                          type="button"
                          onClick={() => onChange((prev) => ({ ...prev, bannerImageUrl: '' }))}
                          className="cursor-pointer rounded-lg border border-stone-200 px-2 text-stone-500 hover:text-red-600 dark:border-stone-700"
                          title={isAr ? 'إزالة الصورة' : 'Clear image'}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* OPTIONAL ARTIST AVATAR, BIO & CUSTOM LINKS */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <User className="h-4 w-4 text-stone-700 dark:text-stone-300" />
                    <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                      {isAr ? 'بطاقة الفنان، النبذة والروابط' : 'Artist Profile, Bio & Links'}
                    </h3>
                  </div>
                  {renderPublishPill(config.visibility.artistStory, () =>
                    onChange((prev) => ({
                      ...prev,
                      visibility: {
                        ...prev.visibility,
                        artistStory: !prev.visibility.artistStory,
                      },
                    }))
                  )}
                </div>

                {config.visibility.artistStory && (
                  <div className="space-y-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={config.artistDisplayName || ''}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, artistDisplayName: e.target.value }))
                        }
                        placeholder={isAr ? 'اسم الفنان (اختياري)' : 'Artist Name'}
                        className={inputBase}
                      />
                      <input
                        type="text"
                        value={config.artistRole || ''}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, artistRole: e.target.value }))
                        }
                        placeholder={isAr ? 'الصفة / التخصص' : 'Role / Craft'}
                        className={inputBase}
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
                        className={`min-w-0 flex-1 ${inputBase}`}
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
                        <Upload className="h-3 w-3" />
                        <span>{isAr ? 'صورة شخصية' : 'Avatar'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'avatar')}
                          className="hidden"
                        />
                      </label>
                      {config.artistAvatarUrl && (
                        <button
                          type="button"
                          onClick={() => onChange((prev) => ({ ...prev, artistAvatarUrl: '' }))}
                          className="cursor-pointer rounded-lg border border-stone-200 p-1.5 text-stone-500 hover:text-red-600 dark:border-stone-700"
                          title={isAr ? 'إزالة الصورة' : 'Clear avatar'}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      value={config.artistStoryTitle}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, artistStoryTitle: e.target.value }))
                      }
                      placeholder={isAr ? 'عنوان النبذة' : 'Bio Headline'}
                      className={`w-full ${inputBase}`}
                    />
                    <textarea
                      rows={3}
                      value={config.artistStoryText}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, artistStoryText: e.target.value }))
                      }
                      placeholder={isAr ? 'نبذة عن الفنان أو الورشة...' : 'Artist bio / story...'}
                      className={`w-full ${inputBase}`}
                    />

                    <div className="space-y-2 border-t border-stone-200 pt-2.5 dark:border-stone-800">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-700 dark:text-stone-300">
                          <Link2 className="h-3.5 w-3.5" />
                          <span>{isAr ? 'الروابط المخصصة للفنان' : 'Artist Custom Links'}</span>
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
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-200 bg-white px-2 py-1 text-[10px] font-semibold dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                        >
                          <Plus className="h-3 w-3" />
                          <span>{isAr ? 'إضافة رابط' : 'Add Link'}</span>
                        </button>
                      </div>

                      {(config.artistCustomLinks || []).map((alink, aIdx) => (
                        <div
                          key={alink.id}
                          className="space-y-1.5 rounded-lg border border-stone-200 bg-white p-2 dark:border-stone-800 dark:bg-stone-900"
                        >
                          <div className="flex items-center gap-1.5">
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
                              placeholder={isAr ? 'اسم الرابط' : 'Link Label'}
                              className={`min-w-0 flex-1 ${inputBase}`}
                            />
                            <input
                              type="text"
                              value={alink.badge || ''}
                              onChange={(e) =>
                                onChange((prev) => {
                                  const next = [...(prev.artistCustomLinks || [])];
                                  next[aIdx] = { ...next[aIdx], badge: e.target.value };
                                  return { ...prev, artistCustomLinks: next };
                                })
                              }
                              placeholder={isAr ? 'شارة' : 'Badge'}
                              className={`w-20 ${inputBase}`}
                            />
                            {renderPublishPill(alink.enabled, () =>
                              onChange((prev) => {
                                const next = [...(prev.artistCustomLinks || [])];
                                next[aIdx] = { ...next[aIdx], enabled: !next[aIdx].enabled };
                                return { ...prev, artistCustomLinks: next };
                              })
                            )}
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
                              <Trash2 className="h-3.5 w-3.5" />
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
                            className={`w-full ${inputBase}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* UNIVERSAL DOWNLOADABLE FILES MANAGER (ANY FILE TYPE) */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <FileDown className="h-4 w-4 text-stone-700 dark:text-stone-300" />
                    <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                      {isAr ? 'مركز الملفات والتحميلات (أي صيغة)' : 'Downloadable Files (Any Type)'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        downloads: [
                          ...prev.downloads,
                          {
                            id: `file-${Date.now()}`,
                            title: isAr ? 'ملف أو كتالوج جديد' : 'New Downloadable File',
                            description: isAr
                              ? 'اكتب أي وصف أو تعليمات بجانب الملف ليقرأه الزائر قبل التحميل.'
                              : 'Custom description or notes shown beside the download.',
                            fileUrl: 'sample://catalog',
                            fileSize: '420 KB',
                            fileName: 'catalog.pdf',
                            fileExt: 'PDF',
                            buttonLabel: isAr ? 'تحميل الملف' : 'Download File',
                            published: true,
                          },
                        ],
                      }))
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-[11px] font-semibold dark:border-stone-700 dark:text-stone-200"
                  >
                    <Plus className="h-3 w-3" />
                    <span>{isAr ? 'إضافة ملف' : 'Add File'}</span>
                  </button>
                </div>

                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                  {isAr
                    ? 'يمكنك رفع أي نوع ملف (PDF، ZIP، Word، صور، صوتيات، إلخ) حتى 25 ميجابايت مع كتابة وصف ونص زر مخصص.'
                    : 'Upload any file format (PDF, ZIP, DOCX, images, audio, etc.) up to 25 MB with custom notes & button label.'}
                </p>

                {fileUploadNotice && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                    {fileUploadNotice}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {isAr ? 'عنوان قسم الملفات' : 'Downloads Section Title'}
                  </label>
                  <input
                    type="text"
                    value={config.downloadsTitle}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, downloadsTitle: e.target.value }))
                    }
                    className={`mt-1 w-full ${inputBase}`}
                  />
                </div>

                <div className="space-y-2.5">
                  {config.downloads.map((pdf, idx) => (
                    <div
                      key={pdf.id}
                      draggable
                      onDragStart={() => setDragState({ listKey: 'downloads', index: idx })}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragState?.listKey === 'downloads') {
                          onChange((prev) => ({
                            ...prev,
                            downloads: reorderList(prev.downloads, dragState.index, idx),
                          }));
                          setDragState(null);
                        }
                      }}
                      className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <GripVertical className="h-3.5 w-3.5 cursor-grab text-stone-400" />
                          <button
                            type="button"
                            onClick={() =>
                              onChange((prev) => ({
                                ...prev,
                                downloads: moveItem(prev.downloads, idx, -1),
                              }))
                            }
                            className="cursor-pointer p-0.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChange((prev) => ({
                                ...prev,
                                downloads: moveItem(prev.downloads, idx, 1),
                              }))
                            }
                            className="cursor-pointer p-0.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <span className="rounded bg-stone-200 px-1.5 py-0.5 font-mono text-[10px] font-bold text-stone-700 dark:bg-stone-800 dark:text-stone-200">
                            {pdf.fileExt || 'FILE'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {renderPublishPill(pdf.published, () =>
                            onChange((prev) => {
                              const next = [...prev.downloads];
                              next[idx] = { ...next[idx], published: !next[idx].published };
                              return { ...prev, downloads: next };
                            })
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              onChange((prev) => ({
                                ...prev,
                                downloads: prev.downloads.filter((d) => d.id !== pdf.id),
                              }))
                            }
                            className="cursor-pointer p-1 text-stone-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={pdf.title}
                          onChange={(e) =>
                            onChange((prev) => {
                              const next = [...prev.downloads];
                              next[idx] = { ...next[idx], title: e.target.value };
                              return { ...prev, downloads: next };
                            })
                          }
                          placeholder={isAr ? 'اسم الملف للعرض' : 'Display Title'}
                          className={`col-span-2 ${inputBase}`}
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={pdf.fileSize}
                          onChange={(e) =>
                            onChange((prev) => {
                              const next = [...prev.downloads];
                              next[idx] = { ...next[idx], fileSize: e.target.value };
                              return { ...prev, downloads: next };
                            })
                          }
                          placeholder="1.2 MB"
                          className={inputBase}
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={pdf.description}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.downloads];
                            next[idx] = { ...next[idx], description: e.target.value };
                            return { ...prev, downloads: next };
                          })
                        }
                        placeholder={
                          isAr
                            ? 'اكتب أي كلام أو تفاصيل تهم الزائر بجانب الملف...'
                            : 'Write any description or notes next to this file...'
                        }
                        className={`w-full ${inputBase}`}
                      />

                      <input
                        type="text"
                        value={pdf.buttonLabel || ''}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.downloads];
                            next[idx] = { ...next[idx], buttonLabel: e.target.value };
                            return { ...prev, downloads: next };
                          })
                        }
                        placeholder={
                          isAr
                            ? 'نص زر التحميل (مثلاً: حمّل الباترن / تحميل الكتالوج)'
                            : 'Custom button text (e.g. Download Catalog)'
                        }
                        className={`w-full ${inputBase}`}
                      />

                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          dir="ltr"
                          value={
                            pdf.fileUrl.startsWith('data:')
                              ? pdf.fileName || 'uploaded-file'
                              : pdf.fileUrl
                          }
                          onChange={(e) =>
                            onChange((prev) => {
                              const next = [...prev.downloads];
                              next[idx] = { ...next[idx], fileUrl: e.target.value };
                              return { ...prev, downloads: next };
                            })
                          }
                          placeholder="https://.../file.zip"
                          className={`min-w-0 flex-1 ${inputBase}`}
                        />
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
                          <Upload className="h-3 w-3" />
                          <span>
                            {uploadingFileIdx === idx
                              ? isAr
                                ? 'جاري الرفع...'
                                : 'Uploading...'
                              : isAr
                              ? 'رفع أي ملف'
                              : 'Upload File'}
                          </span>
                          <input
                            type="file"
                            onChange={(e) => handleUniversalFileUpload(e, idx)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CUSTOM COMMISSION BUILDER CONFIG */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-amber-600" />
                    <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                      {isAr ? 'بناء طلبات التنفيذ الخاصة' : 'Custom Commission Builder'}
                    </h3>
                  </div>
                  {renderPublishPill(config.visibility.commissionSection, () =>
                    onChange((prev) => ({
                      ...prev,
                      visibility: {
                        ...prev.visibility,
                        commissionSection: !prev.visibility.commissionSection,
                      },
                    }))
                  )}
                </div>

                {config.visibility.commissionSection && (
                  <div className="space-y-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
                    <input
                      type="text"
                      value={config.commission?.sectionTitle || ''}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          commission: { ...prev.commission!, sectionTitle: e.target.value },
                        }))
                      }
                      placeholder={isAr ? 'عنوان القسم' : 'Section Title'}
                      className={`w-full ${inputBase}`}
                    />
                    <textarea
                      rows={2}
                      value={config.commission?.sectionSubtitle || ''}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          commission: { ...prev.commission!, sectionSubtitle: e.target.value },
                        }))
                      }
                      placeholder={isAr ? 'وصف القسم' : 'Section Subtitle'}
                      className={`w-full ${inputBase}`}
                    />
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-stone-600 dark:text-stone-400">
                        {isAr ? 'الخامات المتاحة (افصل بفاصلة ،)' : 'Materials (comma separated)'}
                      </label>
                      <input
                        type="text"
                        value={(config.commission?.materials || []).join('، ')}
                        onChange={(e) => {
                          const list = e.target.value
                            .split(/[،,]/)
                            .map((s) => s.trim())
                            .filter(Boolean);
                          onChange((prev) => ({
                            ...prev,
                            commission: { ...prev.commission!, materials: list },
                          }));
                        }}
                        className={`w-full ${inputBase}`}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-stone-600 dark:text-stone-400">
                        {isAr ? 'المقاسات المتاحة (افصل بفاصلة ،)' : 'Dimensions (comma separated)'}
                      </label>
                      <input
                        type="text"
                        value={(config.commission?.dimensions || []).join('، ')}
                        onChange={(e) => {
                          const list = e.target.value
                            .split(/[،,]/)
                            .map((s) => s.trim())
                            .filter(Boolean);
                          onChange((prev) => ({
                            ...prev,
                            commission: { ...prev.commission!, dimensions: list },
                          }));
                        }}
                        className={`w-full ${inputBase}`}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-stone-600 dark:text-stone-400">
                        {isAr ? 'نطاقات الميزانية (افصل بفاصلة ،)' : 'Budget Tiers (comma separated)'}
                      </label>
                      <input
                        type="text"
                        value={(config.commission?.budgetRanges || []).join('، ')}
                        onChange={(e) => {
                          const list = e.target.value
                            .split(/[،,]/)
                            .map((s) => s.trim())
                            .filter(Boolean);
                          onChange((prev) => ({
                            ...prev,
                            commission: { ...prev.commission!, budgetRanges: list },
                          }));
                        }}
                        className={`w-full ${inputBase}`}
                      />
                    </div>
                    <input
                      type="text"
                      value={config.commission?.deliveryNote || ''}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          commission: { ...prev.commission!, deliveryNote: e.target.value },
                        }))
                      }
                      placeholder={isAr ? 'ملاحظة مدة التنفيذ والشحن' : 'Turnaround & shipping note'}
                      className={`w-full ${inputBase}`}
                    />
                  </div>
                )}
              </div>

              {/* PRINT-TO-DIGITAL QR STUDIO CARD */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <QrCode className="h-4 w-4 text-stone-700 dark:text-stone-300" />
                    <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                      {isAr ? 'كارت QR الرقمي للتغليف والمعارض' : 'Print-to-Digital QR Card'}
                    </h3>
                  </div>
                  {renderPublishPill(config.visibility.qrSection, () =>
                    onChange((prev) => ({
                      ...prev,
                      visibility: {
                        ...prev.visibility,
                        qrSection: !prev.visibility.qrSection,
                      },
                    }))
                  )}
                </div>

                {config.visibility.qrSection && (
                  <div className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
                    <input
                      type="text"
                      value={config.qrCard?.printTagLabel || ''}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          qrCard: { ...prev.qrCard!, printTagLabel: e.target.value },
                        }))
                      }
                      placeholder={isAr ? 'وسم أعلى الكارت (مثال: شهادة أصالة)' : 'Top Tag Label'}
                      className={`w-full ${inputBase}`}
                    />
                    <input
                      type="text"
                      value={config.qrCard?.cardHeadline || ''}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          qrCard: { ...prev.qrCard!, cardHeadline: e.target.value },
                        }))
                      }
                      placeholder={isAr ? 'عنوان بطاقة الطباعة' : 'Card Headline'}
                      className={`w-full ${inputBase}`}
                    />
                    <input
                      type="text"
                      value={config.qrCard?.careNote || ''}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          qrCard: { ...prev.qrCard!, careNote: e.target.value },
                        }))
                      }
                      placeholder={isAr ? 'ملاحظة العناية أو التغليف' : 'Care note footer'}
                      className={`w-full ${inputBase}`}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={config.qrCard?.targetUrl || ''}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          qrCard: { ...prev.qrCard!, targetUrl: e.target.value },
                        }))
                      }
                      placeholder={isAr ? 'الرابط المخصص للـ QR (اختياري)' : 'Custom QR URL (optional)'}
                      className={`w-full ${inputBase}`}
                    />
                  </div>
                )}
              </div>

              {/* DRAG & DROP GALLERY ITEMS & FEATURES */}
              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                    {isAr ? 'ترتيب وتعديل بطاقات المعرض' : 'Reorder & Edit Gallery Items'}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        gallery: [
                          ...prev.gallery,
                          {
                            id: `gal-${Date.now()}`,
                            title: isAr ? 'قطعة فنية جديدة' : 'New Artwork Piece',
                            category: isAr ? 'إصدار خاص' : 'Special Edition',
                            priceOrMeta: isAr ? '١,٢٠٠ ج.م' : '$120',
                            imageUrl: GENERATED_IMAGES.craftAtelier,
                          },
                        ],
                      }))
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-[11px] font-semibold dark:border-stone-700 dark:text-stone-200"
                  >
                    <Plus className="h-3 w-3" />
                    <span>{isAr ? 'إضافة قطعة' : 'Add Item'}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {config.gallery.map((gItem, idx) => (
                    <div
                      key={gItem.id}
                      draggable
                      onDragStart={() => setDragState({ listKey: 'gallery', index: idx })}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragState?.listKey === 'gallery') {
                          onChange((prev) => ({
                            ...prev,
                            gallery: reorderList(prev.gallery, dragState.index, idx),
                          }));
                          setDragState(null);
                        }
                      }}
                      className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-2.5 dark:border-stone-800 dark:bg-stone-950"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <GripVertical className="h-3.5 w-3.5 cursor-grab text-stone-400" />
                          <button
                            type="button"
                            onClick={() =>
                              onChange((prev) => ({
                                ...prev,
                                gallery: moveItem(prev.gallery, idx, -1),
                              }))
                            }
                            className="cursor-pointer p-0.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChange((prev) => ({
                                ...prev,
                                gallery: moveItem(prev.gallery, idx, 1),
                              }))
                            }
                            className="cursor-pointer p-0.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <span className="text-[11px] font-bold text-stone-600 dark:text-stone-400">
                            #{idx + 1}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              gallery: prev.gallery.filter((x) => x.id !== gItem.id),
                            }))
                          }
                          className="cursor-pointer p-1 text-stone-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={gItem.title}
                          onChange={(e) =>
                            onChange((prev) => {
                              const next = [...prev.gallery];
                              next[idx] = { ...next[idx], title: e.target.value };
                              return { ...prev, gallery: next };
                            })
                          }
                          placeholder={isAr ? 'العنوان' : 'Title'}
                          className={inputBase}
                        />
                        <input
                          type="text"
                          value={gItem.priceOrMeta}
                          onChange={(e) =>
                            onChange((prev) => {
                              const next = [...prev.gallery];
                              next[idx] = { ...next[idx], priceOrMeta: e.target.value };
                              return { ...prev, gallery: next };
                            })
                          }
                          placeholder={isAr ? 'السعر أو التفاصيل' : 'Price / Meta'}
                          className={inputBase}
                        />
                      </div>

                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          dir="ltr"
                          value={gItem.imageUrl.startsWith('data:') ? 'uploaded://image' : gItem.imageUrl}
                          onChange={(e) =>
                            onChange((prev) => {
                              const next = [...prev.gallery];
                              next[idx] = { ...next[idx], imageUrl: e.target.value };
                              return { ...prev, gallery: next };
                            })
                          }
                          placeholder="https://.../image.jpg"
                          className={`min-w-0 flex-1 ${inputBase}`}
                        />
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
                          <Upload className="h-3 w-3" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUpload(e, { galleryIdx: idx })}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {isAr ? 'تعديل النصوص الرئيسية' : 'Edit Main Copy'}
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {isAr ? 'العنوان التمهيدي' : 'Hero Kicker'}
                  </label>
                  <input
                    type="text"
                    value={config.heroKicker}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, heroKicker: e.target.value }))
                    }
                    className={`mt-1 w-full ${inputBase}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {isAr ? 'العنوان الرئيسي الكبير' : 'Hero Headline'}
                  </label>
                  <textarea
                    rows={2}
                    value={config.heroTitle}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, heroTitle: e.target.value }))
                    }
                    className={`mt-1 w-full ${inputBase}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {isAr ? 'الفقرة التوضيحية' : 'Hero Subtitle'}
                  </label>
                  <textarea
                    rows={3}
                    value={config.heroSubtitle}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                    }
                    className={`mt-1 w-full ${inputBase}`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                      {isAr ? 'نص الزر الأساسي' : 'Primary CTA'}
                    </label>
                    <input
                      type="text"
                      value={config.heroPrimaryCta}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, heroPrimaryCta: e.target.value }))
                      }
                      className={`mt-1 w-full ${inputBase}`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                      {isAr ? 'نص الزر الثانوي' : 'Secondary CTA'}
                    </label>
                    <input
                      type="text"
                      value={config.heroSecondaryCta}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, heroSecondaryCta: e.target.value }))
                      }
                      className={`mt-1 w-full ${inputBase}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 6. SOCIAL LINKS & WHATSAPP */}
          {activeSection === 'social' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {isAr ? 'أسلوب عرض روابط التواصل والواتساب' : 'Social & WhatsApp Display'}
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'floating-drawer', label: isAr ? 'أيقونة تفتح وتغلق' : 'Expandable Fab' },
                      { id: 'footer-bar', label: isAr ? 'روابط في التذييل' : 'Footer Bar' },
                      { id: 'inline-hero', label: isAr ? 'أزرار مدمجة بالهيرو' : 'Inline Hero' },
                      { id: 'side-dock', label: isAr ? 'شريط عائم ثابت' : 'Side Dock' },
                    ] as { id: SocialDisplayStyle; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({ ...prev, socialDisplayStyle: opt.id }))
                      }
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-semibold ${
                        config.socialDisplayStyle === opt.id
                          ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                          : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {isAr ? 'إعدادات الواتساب المباشر' : 'Direct WhatsApp Settings'}
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {isAr ? 'رقم الواتساب (صيغة دولية بدون +)' : 'WhatsApp Number'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={config.whatsappNumber}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                    }
                    placeholder="201000000000"
                    className={`mt-1 w-full ${inputBase}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {isAr ? 'رسالة الترحيب التلقائية' : 'Welcome Message'}
                  </label>
                  <input
                    type="text"
                    value={config.whatsappWelcome}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, whatsappWelcome: e.target.value }))
                    }
                    className={`mt-1 w-full ${inputBase}`}
                  />
                </div>
              </div>

              <div className="space-y-2.5 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                    {isAr ? 'حسابات التواصل الاجتماعي' : 'Social Channels'}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        socialLinks: [
                          ...prev.socialLinks,
                          {
                            id: `soc-${Date.now()}`,
                            platform: 'instagram',
                            label: isAr ? 'حساب جديد' : 'New Account',
                            url: 'https://instagram.com',
                            enabled: true,
                          },
                        ],
                      }))
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-[11px] font-semibold dark:border-stone-700 dark:text-stone-200"
                  >
                    <Plus className="h-3 w-3" />
                    <span>{isAr ? 'إضافة حساب' : 'Add'}</span>
                  </button>
                </div>

                {config.socialLinks.map((soc, idx) => (
                  <div
                    key={soc.id}
                    className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={soc.platform}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.socialLinks];
                            next[idx] = {
                              ...next[idx],
                              platform: e.target.value as SocialPlatform,
                            };
                            return { ...prev, socialLinks: next };
                          })
                        }
                        className="rounded-md border border-stone-200 bg-white px-2 py-1 text-xs dark:border-stone-700 dark:bg-stone-900"
                      >
                        <option value="whatsapp">WhatsApp</option>
                        <option value="instagram">Instagram</option>
                        <option value="tiktok">TikTok</option>
                        <option value="youtube">YouTube</option>
                        <option value="facebook">Facebook</option>
                        <option value="x">X</option>
                        <option value="linkedin">LinkedIn</option>
                        <option value="website">Website</option>
                      </select>

                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-1 text-[11px] text-stone-600 dark:text-stone-300">
                          <input
                            type="checkbox"
                            checked={soc.enabled}
                            onChange={(e) =>
                              onChange((prev) => {
                                const next = [...prev.socialLinks];
                                next[idx] = { ...next[idx], enabled: e.target.checked };
                                return { ...prev, socialLinks: next };
                              })
                            }
                            className="h-3.5 w-3.5 accent-stone-900"
                          />
                          <span>{isAr ? 'مفعل' : 'Active'}</span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              socialLinks: prev.socialLinks.filter((s) => s.id !== soc.id),
                            }))
                          }
                          className="cursor-pointer p-1 text-stone-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={soc.label}
                        onChange={(e) =>
                          onChange((prev) => {
                            const next = [...prev.socialLinks];
                            next[idx] = { ...next[idx], label: e.target.value };
                            return { ...prev, socialLinks: next };
                          })
                        }
                        className={inputBase}
                      />
                      {soc.platform !== 'whatsapp' && (
                        <input
                          type="text"
                          dir="ltr"
                          value={soc.url}
                          onChange={(e) =>
                            onChange((prev) => {
                              const next = [...prev.socialLinks];
                              next[idx] = { ...next[idx], url: e.target.value };
                              return { ...prev, socialLinks: next };
                            })
                          }
                          className={inputBase}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Studio Action Bar */}
        <div className="flex items-center justify-between gap-2 border-t border-stone-200 bg-stone-50 px-4 py-3 dark:border-stone-800 dark:bg-stone-950">
          <button
            type="button"
            onClick={onResetTheme}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isAr ? 'استعادة الافتراضي' : 'Reset Default'}</span>
          </button>

          <button
            type="button"
            onClick={triggerManualSave}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200"
          >
            <Check className="h-3.5 w-3.5" />
            <span>
              {savedNotice
                ? isAr
                  ? 'تم الحفظ'
                  : 'Saved'
                : isAr
                ? 'حفظ التغييرات'
                : 'Save Changes'}
            </span>
          </button>
        </div>
      </aside>

      {/* Live Preview Viewport Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Viewport Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-white px-5 py-2.5 dark:border-stone-800 dark:bg-stone-900">
          <div className="flex items-center gap-1.5 rounded-lg bg-stone-100 p-1 dark:bg-stone-950">
            {(
              [
                { id: 'desktop', label: isAr ? 'سطح المكتب' : 'Desktop', icon: Monitor },
                { id: 'tablet', label: isAr ? 'تابلت' : 'Tablet', icon: Tablet },
                { id: 'mobile', label: isAr ? 'جوال' : 'Mobile', icon: Smartphone },
              ] as {
                id: ViewportSize;
                label: string;
                icon: React.ComponentType<{ className?: string }>;
              }[]
            ).map((vp) => {
              const Icon = vp.icon;
              const active = viewport === vp.id;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setViewport(vp.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-white text-stone-900 shadow-xs dark:bg-stone-800 dark:text-stone-50'
                      : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{vp.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Draft vs. Published Live Workflow */}
            {onPublishLive && (
              <div className="flex items-center gap-1.5 border-e border-stone-200 pe-2.5 dark:border-stone-800">
                <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
                  {publishedAt
                    ? hasUnpublishedChanges
                      ? isAr
                        ? 'مسودة غير منشورة'
                        : 'Modified Draft'
                      : isAr
                      ? 'متزامن مع المنشور'
                      : 'Live Synced'
                    : isAr
                    ? 'مسودة أولية'
                    : 'Draft'}
                </span>
                {hasUnpublishedChanges && onRevertToPublished && publishedAt && (
                  <button
                    type="button"
                    onClick={onRevertToPublished}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    <span>{isAr ? 'تراجع للمنشور' : 'Revert'}</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={isPublishing}
                  onClick={onPublishLive}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>
                    {isPublishing
                      ? isAr
                        ? 'جاري النشر...'
                        : 'Publishing...'
                      : publishedAt && !hasUnpublishedChanges
                      ? isAr
                        ? 'منشور للجمهور ✓'
                        : 'Published ✓'
                      : isAr
                      ? 'نشر للجمهور'
                      : 'Publish Live'}
                  </span>
                </button>
              </div>
            )}

            {/* Quick Page AR/EN & Light/Dark toggles right in Canvas Bar */}
            <button
              type="button"
              onClick={() =>
                onChange((prev) =>
                  switchConfigLanguage(prev, prev.language === 'ar' ? 'en' : 'ar')
                )
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{config.language === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onChange((prev) =>
                  toggleConfigLightDark(
                    prev,
                    prev.colors.mode === 'light' ? 'dark' : 'light'
                  )
                )
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              {config.colors.mode === 'light' ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
              <span>
                {config.colors.mode === 'light'
                  ? isAr
                    ? 'ليلي'
                    : 'Dark'
                  : isAr
                  ? 'نهاري'
                  : 'Light'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenFullscreen}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>{isAr ? 'ملء الشاشة' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>

        {/* Live Canvas Frame */}
        <div className="studio-scroll flex-1 overflow-y-auto p-4 md:p-6">
          <div
            className={`mx-auto overflow-hidden rounded-2xl border border-stone-300 shadow-lg transition-all duration-200 dark:border-stone-800 ${viewportWidthClass}`}
          >
            <LandingRenderer
              config={config}
              insidePreviewFrame
              compactPreview={viewport === 'mobile'}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
