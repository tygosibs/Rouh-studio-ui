import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  Check,
  Download,
  ExternalLink,
  FileText,
  Film,
  Gift,
  Grid,
  Home,
  Layers,
  Link2,
  Menu,
  MessageCircle,
  QrCode,
  Search,
  Sparkles,
  Star,
  Tag,
  User,
  X,
} from 'lucide-react';
import { DEFAULT_SECTION_ORDER } from '../data/themes';
import { PageConfig, PageSectionKey, SidebarIconName } from '../types/studio';
import { trackAnalyticsEvent } from '../utils/analytics';
import { triggerFileDownload } from '../utils/pdfDownload';
import { CommissionSection } from './CommissionSection';
import { PromoOfferEngine } from './PromoOfferEngine';
import { QrStudioCard } from './QrStudioCard';
import { SmartVideoPlayer } from './SmartVideoPlayer';
import { SocialWhatsAppWidget } from './SocialWhatsAppWidget';

interface LandingRendererProps {
  config: PageConfig;
  insidePreviewFrame?: boolean;
  compactPreview?: boolean;
}

function getSidebarIcon(name?: SidebarIconName) {
  switch (name) {
    case 'film':
      return Film;
    case 'layers':
      return Layers;
    case 'grid':
      return Grid;
    case 'tag':
      return Tag;
    case 'message':
      return MessageCircle;
    case 'star':
      return Star;
    case 'briefcase':
      return Briefcase;
    case 'file':
      return FileText;
    case 'gift':
      return Gift;
    case 'link':
      return Link2;
    case 'user':
      return User;
    case 'qr':
      return QrCode;
    case 'sparkles':
      return Sparkles;
    default:
      return Home;
  }
}

export const LandingRenderer: React.FC<LandingRendererProps> = ({
  config,
  insidePreviewFrame = false,
  compactPreview = false,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [mouseTilt, setMouseTilt] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const { colors, visibility, heroMedia, video } = config;
  const isNaturally3D =
    config.layoutEngine === 'lusion-3d' ||
    config.layoutEngine === 'aceternity-3d' ||
    config.layoutEngine === 'apple-scroll' ||
    config.layoutEngine === 'cult-avant';
  const hero3DMode = config.hero3DMode || 'auto';
  const is3DEngine =
    hero3DMode === '3d' ? true : hero3DMode === 'static' ? false : isNaturally3D;

  const isSwiss = config.layoutEngine === 'swiss-grid';
  const isBentoHub = config.layoutEngine === 'bento-hub';
  const motionStyle = config.motionStyle || 'none';
  const tilt3DEnabled = Boolean(config.tilt3D);
  const shineEnabled = Boolean(config.shineEffect);
  const marqueeEnabled = Boolean(config.marqueeEnabled && config.marqueeText?.trim());

  const activeHeadingFont =
    config.direction === 'rtl' ? config.arHeadingFont : config.enHeadingFont;
  const headingScale = (config.headingScale ?? 100) / 100;
  const bodyScale = (config.bodyScale ?? 100) / 100;
  const headingWeight = config.headingWeight ?? 700;
  const bodyWeight = config.bodyWeight ?? 400;
  const arHeadingStack = `'${config.arHeadingFont}', '${config.enHeadingFont}', serif`;
  const arBodyStack = `'${config.arBodyFont}', '${config.enBodyFont}', sans-serif`;
  const enHeadingStack = `'${config.enHeadingFont}', '${config.arHeadingFont}', serif`;
  const enBodyStack = `'${config.enBodyFont}', '${config.arBodyFont}', sans-serif`;
  const activeBodyStack = config.direction === 'rtl' ? arBodyStack : enBodyStack;
  const heroHeadingSize = `clamp(${(1.65 * headingScale).toFixed(2)}rem, ${(3.2 * headingScale).toFixed(2)}vw, ${(3.05 * headingScale).toFixed(2)}rem)`;
  const sectionHeadingSize = `clamp(${(1.35 * headingScale).toFixed(2)}rem, ${(2.2 * headingScale).toFixed(2)}vw, ${(1.95 * headingScale).toFixed(2)}rem)`;
  const bodyTextSize = `${(1 * bodyScale).toFixed(2)}rem`;

  useEffect(() => {
    if (!compactPreview) {
      document.documentElement.style.scrollBehavior =
        config.smoothScroll === false ? 'auto' : 'smooth';
    }
  }, [config.smoothScroll, compactPreview]);

  useEffect(() => {
    const rootEl = canvasRef.current;
    if (!rootEl) return;
    const targets = Array.from(rootEl.querySelectorAll<HTMLElement>('.rouh-reveal'));
    if (targets.length === 0) return;

    if (motionStyle === 'none' || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    targets.forEach((el) => el.classList.remove('is-visible'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach((el) => observer.observe(el));

    // Immediate check for elements already inside the current viewport
    const timer = window.setTimeout(() => {
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          el.classList.add('is-visible');
        }
      });
    }, 60);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [motionStyle, config.themeId, config.storeLayout, config.sectionOrder, config.gallery.length]);

  const filteredSidebarItems = useMemo(() => {
    if (!sidebarQuery.trim()) return config.sidebarItems;
    const q = sidebarQuery.toLowerCase();
    return config.sidebarItems.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        (i.caption && i.caption.toLowerCase().includes(q))
    );
  }, [config.sidebarItems, sidebarQuery]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!is3DEngine || compactPreview || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseTilt({ x: nx * 10, y: ny * -10 });
  };

  const resetMouse = () => setMouseTilt({ x: 0, y: 0 });

  const handleCardTiltMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!tilt3DEnabled || compactPreview) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const maxAngle = hero3DMode === '3d' ? 8 : is3DEngine ? 5 : 8;
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -maxAngle;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * maxAngle;
    card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;
  };

  const handleCardTiltLeave = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.transform = '';
  };

  const renderBrandLockup = () => (
    <a
      href="#hero"
      className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
      style={{ color: colors.text }}
    >
      {config.logoUrl && (
        <img
          src={config.logoUrl}
          alt={config.brandName}
          referrerPolicy="no-referrer"
          style={{ height: `${config.logoSize}px` }}
          className="w-auto object-contain"
        />
      )}
      {config.showBrandText && (
        <span
          className="tiraz-heading text-lg font-bold tracking-tight"
          style={{ fontFamily: `'${activeHeadingFont}', sans-serif` }}
        >
          {config.brandName}
        </span>
      )}
    </a>
  );

  const renderTopNav = () => {
    if (!visibility.topNav) return null;

    const isFloatingGlass = config.topNavStyle === 'floating-glass';
    const isCentered = config.topNavStyle === 'centered-brand';
    const isMinimalSplit = config.topNavStyle === 'minimal-split';
    const isBorderedEditorial = config.topNavStyle === 'bordered-editorial';

    const stickyClass = config.topNavSticky ? 'sticky top-0 z-30' : 'relative z-30';

    const sidebarTriggerBtn =
      config.sidebarMode !== 'hidden' && (
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className={`cursor-pointer rounded-lg border p-2 transition-colors hover:opacity-80 ${
            config.sidebarMode === 'fixed' && !compactPreview ? 'lg:hidden' : ''
          }`}
          style={{ borderColor: colors.border, color: colors.text }}
          aria-label={config.language === 'ar' ? 'فتح القائمة الجانبية' : 'Open sidebar menu'}
        >
          <Menu className="h-4 w-4" />
        </button>
      );

    const ctaBtn = visibility.topNavCta && (
      <a
        href={config.topNavCtaHref}
        className="whitespace-nowrap shrink-0 px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
        style={{
          backgroundColor: colors.accent,
          color: colors.accentText,
          borderRadius: isSwiss || isBorderedEditorial ? '0px' : '8px',
        }}
      >
        {config.topNavCtaLabel}
      </a>
    );

    if (isFloatingGlass) {
      return (
        <div className={`${stickyClass} px-4 pt-4`}>
          <header
            className="mx-auto flex max-w-[1160px] items-center justify-between gap-6 rounded-2xl border px-5 py-3 shadow-lg backdrop-blur-md"
            style={{
              backgroundColor: `${colors.surface}D9`,
              borderColor: colors.border,
            }}
          >
            <div className="flex items-center gap-3 shrink-0">
              {sidebarTriggerBtn}
              {renderBrandLockup()}
            </div>

            {!compactPreview && (
              <nav className="hidden md:flex items-center gap-6 overflow-x-auto">
                {config.topNavLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    className="whitespace-nowrap shrink-0 text-sm font-medium transition-opacity hover:opacity-75"
                    style={{ color: colors.mutedText }}
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            )}

            <div className="flex items-center gap-2 shrink-0">{ctaBtn}</div>
          </header>
        </div>
      );
    }

    if (isCentered) {
      const half = Math.ceil(config.topNavLinks.length / 2);
      const leftLinks = config.topNavLinks.slice(0, half);
      const rightLinks = config.topNavLinks.slice(half);

      return (
        <header
          className={`${stickyClass} border-b backdrop-blur-md`}
          style={{ backgroundColor: `${colors.background}F0`, borderColor: colors.border }}
        >
          <div className="mx-auto grid max-w-[1200px] grid-cols-3 items-center gap-4 px-6 py-3.5">
            <div className="flex items-center gap-5">
              {sidebarTriggerBtn}
              {!compactPreview && (
                <nav className="hidden md:flex items-center gap-5">
                  {leftLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.href}
                      className="whitespace-nowrap text-xs font-medium hover:opacity-75"
                      style={{ color: colors.mutedText }}
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
              )}
            </div>

            <div className="flex justify-center">{renderBrandLockup()}</div>

            <div className="flex items-center justify-end gap-5">
              {!compactPreview && (
                <nav className="hidden md:flex items-center gap-5">
                  {rightLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.href}
                      className="whitespace-nowrap text-xs font-medium hover:opacity-75"
                      style={{ color: colors.mutedText }}
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
              )}
              {ctaBtn}
            </div>
          </div>
        </header>
      );
    }

    if (isMinimalSplit) {
      return (
        <header
          className={`${stickyClass} border-b backdrop-blur-md`}
          style={{ backgroundColor: `${colors.background}EA`, borderColor: colors.border }}
        >
          <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4">
            {renderBrandLockup()}
            <div className="flex items-center gap-3">
              {ctaBtn}
              {sidebarTriggerBtn}
            </div>
          </div>
        </header>
      );
    }

    // classic-bar & bordered-editorial
    return (
      <header
        className={`${stickyClass} border-b backdrop-blur-md`}
        style={{
          backgroundColor: `${colors.background}EE`,
          borderColor: colors.border,
          borderBottomWidth: isBorderedEditorial ? '2px' : '1px',
        }}
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-3.5">
          <div className="flex items-center gap-3 shrink-0">
            {sidebarTriggerBtn}
            {renderBrandLockup()}
          </div>

          {!compactPreview && (
            <nav className="hidden md:flex items-center gap-6 overflow-x-auto">
              {config.topNavLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  className="whitespace-nowrap shrink-0 text-sm font-medium transition-opacity hover:opacity-75"
                  style={{ color: colors.mutedText }}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2 shrink-0">{ctaBtn}</div>
        </div>
      </header>
    );
  };

  const renderSidebarContent = () => {
    const isContrast = config.sidebarStyle === 'contrast-panel';
    const isCompactIcons = config.sidebarStyle === 'compact-icons';
    const isFloatingDock = config.sidebarStyle === 'floating-dock';

    const panelBg = isContrast ? colors.text : colors.surface;
    const panelText = isContrast ? colors.background : colors.text;
    const panelMuted = isContrast ? `${colors.background}A6` : colors.mutedText;
    const panelBorder = isContrast ? `${colors.background}22` : colors.border;

    return (
      <div
        className={`flex h-full flex-col justify-between p-5 ${
          isFloatingDock ? 'rounded-2xl border shadow-xl' : ''
        }`}
        style={{
          backgroundColor: panelBg,
          color: panelText,
          borderColor: panelBorder,
        }}
      >
        <div>
          <div
            className="mb-4 flex items-center justify-between border-b pb-3"
            style={{ borderColor: panelBorder }}
          >
            <span
              className="tiraz-heading text-sm font-bold"
              style={{ fontFamily: `'${activeHeadingFont}', sans-serif` }}
            >
              {config.sidebarTitle}
            </span>
            {config.sidebarMode !== 'hidden' && (
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className={`cursor-pointer rounded-md p-1 hover:opacity-75 ${
                  config.sidebarMode === 'fixed' && !compactPreview ? 'lg:hidden' : ''
                }`}
                style={{ color: panelMuted }}
                aria-label={config.language === 'ar' ? 'إغلاق القائمة الجانبية' : 'Close sidebar'}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {visibility.sidebarSearch && !isCompactIcons && (
            <div className="relative mb-4">
              <Search
                className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-50"
                style={{
                  right: config.direction === 'rtl' ? '10px' : 'auto',
                  left: config.direction === 'ltr' ? '10px' : 'auto',
                }}
              />
              <input
                type="search"
                value={sidebarQuery}
                onChange={(e) => setSidebarQuery(e.target.value)}
                placeholder={config.language === 'ar' ? 'تصفية الأقسام...' : 'Filter sections...'}
                className="w-full rounded-lg border bg-transparent py-1.5 text-xs focus:outline-none"
                style={{
                  borderColor: panelBorder,
                  color: panelText,
                  paddingRight: config.direction === 'rtl' ? '30px' : '10px',
                  paddingLeft: config.direction === 'ltr' ? '30px' : '10px',
                }}
              />
            </div>
          )}

          <nav className="flex flex-col gap-1">
            {filteredSidebarItems.map((item) => {
              const Icon = getSidebarIcon(item.icon);
              const isExternal = /^https?:\/\//i.test(item.href);
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  onClick={() => {
                    setSidebarOpen(false);
                  }}
                  className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                    style={{
                      borderColor: panelBorder,
                      color: colors.accent,
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  {!isCompactIcons && (
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold">{item.label}</span>
                      {item.caption && (
                        <span className="block truncate text-[11px]" style={{ color: panelMuted }}>
                          {item.caption}
                        </span>
                      )}
                    </div>
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        {visibility.sidebarFooterCard && (
          <div
            className="mt-5 rounded-xl border p-3.5"
            style={{ borderColor: panelBorder }}
          >
            <p className="text-xs font-bold">{config.brandName}</p>
            <p className="mt-1 text-[11px]" style={{ color: panelMuted }}>
              {config.language === 'ar'
                ? 'تواصل مباشر للحجوزات والاستفسارات'
                : 'Direct bookings & custom inquiries'}
            </p>
            <a
              href="#pricing"
              className="mt-3 block w-full rounded-lg py-2 text-center text-xs font-semibold"
              style={{
                backgroundColor: colors.accent,
                color: colors.accentText,
              }}
            >
              {config.sidebarCtaLabel}
            </a>
          </div>
        )}
      </div>
    );
  };

  const renderFixedSidebar = (side: 'right' | 'left') => {
    if (config.sidebarMode !== 'fixed' || config.sidebarSide !== side || compactPreview) {
      return null;
    }

    const isFloatingDock = config.sidebarStyle === 'floating-dock';
    const effectiveWidth =
      config.sidebarStyle === 'compact-icons' ? 92 : config.sidebarWidth;

    return (
      <aside
        className={`hidden shrink-0 lg:block ${
          isFloatingDock
            ? 'p-4'
            : side === 'right'
            ? 'border-l'
            : 'border-r'
        }`}
        style={{
          width: `${effectiveWidth}px`,
          borderColor: colors.border,
          backgroundColor: isFloatingDock ? 'transparent' : colors.surface,
        }}
      >
        <div className="sticky top-4 h-[calc(100vh-2rem)] overflow-y-auto">
          {renderSidebarContent()}
        </div>
      </aside>
    );
  };

  const cardCorner = isSwiss ? '0px' : `${config.cardRadius ?? 14}px`;

  return (
    <div
      ref={canvasRef}
      dir={config.direction}
      data-theme={config.rouhThemeId === 'emerald' ? 'rouh-emerald' : config.rouhThemeId || 'aswan-clay'}
      data-typography={config.typographyPersona}
      data-layout={config.storeLayout || 'grid'}
      data-motion={motionStyle}
      data-tilt={tilt3DEnabled ? 'on' : 'off'}
      data-shine={shineEnabled ? 'on' : 'off'}
      className="tiraz-canvas relative min-h-full w-full overflow-x-clip transition-colors duration-200"
      style={
        {
          backgroundColor: colors.background,
          color: colors.text,
          fontFamily: activeBodyStack,
          fontWeight: bodyWeight,
          '--bg-main': colors.background,
          '--bg-card': colors.surface,
          '--text-primary': colors.text,
          '--text-secondary': colors.mutedText,
          '--accent-primary': colors.accent,
          '--border-color': colors.border,
          '--card-radius': cardCorner,
          '--grid-gap': `${config.gridGap ?? 24}px`,
          '--heading-scale': String(headingScale),
          '--body-scale': String(bodyScale),
          '--heading-weight': String(headingWeight),
          '--body-weight': String(bodyWeight),
          fontSize: bodyTextSize,
          '--canvas-ar-heading': arHeadingStack,
          '--canvas-ar-body': arBodyStack,
          '--canvas-en-heading': enHeadingStack,
          '--canvas-en-body': enBodyStack,
        } as React.CSSProperties
      }
    >
      <div className="flex min-h-full w-full">
        {renderFixedSidebar(config.direction === 'rtl' ? 'right' : 'left')}

        <div className="min-w-0 flex-1">
          {marqueeEnabled && (
            <div
              className="rouh-marquee-wrapper border-b"
              style={{
                backgroundColor: colors.accent,
                color: colors.accentText,
                borderColor: colors.border,
              }}
            >
              <div className="rouh-marquee-content">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="inline-flex items-center gap-3 px-4">
                    <span>✦</span>
                    <span>{config.marqueeText}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {visibility.offersSection && (
            <PromoOfferEngine
              mode={config.offerDisplayMode || 'inline-section'}
              motion={config.offerMotion || 'slide-rtl'}
              autoPlay={config.offerAutoPlay ?? true}
              intervalSec={config.offerIntervalSec ?? 5}
              sectionTitle={config.offersSectionTitle}
              offers={config.offers || []}
              colors={colors}
              language={config.language}
              headingFont={activeHeadingFont}
              cardCorner={cardCorner}
              whatsappNumber={config.whatsappNumber}
              storeName={config.brandName}
              insidePreviewFrame={insidePreviewFrame}
              renderSlot="top"
            />
          )}
          {renderTopNav()}

          {/* Slide-out Sidebar Drawer (works in collapsible mode and on smaller screens in fixed mode) */}
          {config.sidebarMode !== 'hidden' && sidebarOpen && (
            <div
              className="fixed inset-0 z-50 flex"
              style={{
                justifyContent:
                  (config.direction === 'rtl' && config.sidebarSide === 'right') ||
                  (config.direction === 'ltr' && config.sidebarSide === 'left')
                    ? 'flex-start'
                    : 'flex-end',
              }}
            >
              <div
                className="fixed inset-0 bg-black/50 backdrop-blur-xs"
                onClick={() => setSidebarOpen(false)}
              />
              <aside
                className="relative z-10 h-full overflow-y-auto border-x shadow-2xl"
                style={{
                  width: `${
                    config.sidebarStyle === 'compact-icons' ? 104 : config.sidebarWidth
                  }px`,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }}
              >
                {renderSidebarContent()}
              </aside>
            </div>
          )}

          {/* OPTIONAL STOREFRONT BANNER */}
          {visibility.profileBanner &&
            (config.bannerImageUrl || config.bannerTitle || config.bannerSubtitle) && (
              <section
                id="store-banner"
                className="relative overflow-hidden border-b"
                style={{ borderColor: colors.border }}
              >
                <div className="relative mx-auto max-w-[1200px] px-6 py-6">
                  <div
                    className="relative overflow-hidden border p-6 sm:p-8"
                    style={{
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderRadius: cardCorner,
                    }}
                  >
                    {config.bannerImageUrl && (
                      <>
                        <img
                          src={config.bannerImageUrl}
                          alt={config.bannerTitle || config.brandName}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                        <div
                          className="absolute inset-0"
                          style={{
                            background: `linear-gradient(90deg, ${colors.background}EA 0%, ${colors.background}B8 55%, ${colors.background}66 100%)`,
                          }}
                        />
                      </>
                    )}
                    <div className="relative z-10 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        {config.bannerTitle && (
                          <h2
                            className="tiraz-heading text-lg font-bold sm:text-xl"
                            style={{ fontFamily: `'${activeHeadingFont}', sans-serif` }}
                          >
                            {config.bannerTitle}
                          </h2>
                        )}
                        {config.bannerSubtitle && (
                          <p className="mt-1 text-xs sm:text-sm" style={{ color: colors.mutedText }}>
                            {config.bannerSubtitle}
                          </p>
                        )}
                      </div>
                      {config.artistAvatarUrl && (
                        <img
                          src={config.artistAvatarUrl}
                          alt={config.artistDisplayName || config.brandName}
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 shrink-0 rounded-full border-2 object-cover shadow-md"
                          style={{ borderColor: colors.accent }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}

          {/* HERO SECTION */}
          <section
            id="hero"
            ref={heroRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={resetMouse}
            className="relative overflow-hidden border-b"
            style={{ borderColor: colors.border }}
          >
            {heroMedia.placement === 'behind' && heroMedia.imageUrl && (
              <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                <img
                  src={heroMedia.imageUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300"
                  style={{
                    opacity: heroMedia.opacity / 100,
                    filter: heroMedia.blurAmount > 0 ? `blur(${heroMedia.blurAmount}px)` : undefined,
                    transform: is3DEngine
                      ? `scale(1.06) translate3d(${mouseTilt.x * 0.8}px, ${mouseTilt.y * 0.8}px, 0)`
                      : undefined,
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundColor: colors.background,
                    opacity: heroMedia.scrimOpacity / 100,
                  }}
                />
              </div>
            )}

            {is3DEngine && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-28 left-1/2 z-0 h-96 w-[680px] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
                style={{ backgroundColor: colors.accent }}
              />
            )}

            <div className="relative z-10 mx-auto max-w-[1200px] px-6 py-16 lg:py-24">
              {heroMedia.placement === 'split' && heroMedia.imageUrl ? (
                <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
                  <div className="flex flex-col justify-center lg:col-span-6">
                    {visibility.heroKicker && (
                      <p className="mb-3 text-xs font-semibold tracking-wide" style={{ color: colors.accent }}>
                        {config.heroKicker}
                      </p>
                    )}
                    <h1
                      className="tiraz-heading font-extrabold leading-tight"
                      style={{
                        fontFamily: `'${activeHeadingFont}', sans-serif`,
                        fontSize: heroHeadingSize,
                        textWrap: 'balance',
                      }}
                    >
                      {config.heroTitle}
                    </h1>
                    {visibility.heroSubtitle && (
                      <p
                        className="mt-5 max-w-xl leading-relaxed"
                        style={{ color: colors.mutedText, fontSize: `${(1.06 * bodyScale).toFixed(2)}rem` }}
                      >
                        {config.heroSubtitle}
                      </p>
                    )}
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      {visibility.heroPrimaryCta && (
                        <a
                          href="#video"
                          className="whitespace-nowrap px-6 py-3 text-sm font-semibold transition-transform duration-150 hover:scale-[1.02]"
                          style={{
                            backgroundColor: colors.accent,
                            color: colors.accentText,
                            borderRadius: isSwiss ? '0px' : '10px',
                          }}
                        >
                          {config.heroPrimaryCta}
                        </a>
                      )}
                      {visibility.heroSecondaryCta && (
                        <a
                          href="#gallery"
                          className="whitespace-nowrap border px-6 py-3 text-sm font-semibold transition-colors hover:opacity-80"
                          style={{
                            borderColor: colors.border,
                            color: colors.text,
                            borderRadius: isSwiss ? '0px' : '10px',
                          }}
                        >
                          {config.heroSecondaryCta}
                        </a>
                      )}
                    </div>
                    {config.socialDisplayStyle === 'inline-hero' && (
                      <div className="mt-7">
                        <SocialWhatsAppWidget
                          displayStyle="inline-hero"
                          whatsappNumber={config.whatsappNumber}
                          whatsappWelcome={config.whatsappWelcome}
                          socialLinks={config.socialLinks}
                          colors={colors}
                        />
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-6">
                    <div
                      className="h-full min-h-[320px] overflow-hidden border shadow-sm"
                      style={{
                        borderColor: colors.border,
                        borderRadius: `${heroMedia.borderRadius}px`,
                        transform: is3DEngine
                          ? `perspective(1000px) rotateY(${mouseTilt.x * 0.45}deg) rotateX(${mouseTilt.y * 0.45}deg)`
                          : undefined,
                        transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    >
                      <img
                        src={heroMedia.imageUrl}
                        alt={config.heroTitle}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                        style={{ opacity: heroMedia.opacity / 100 }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="relative"
                  style={{
                    transform:
                      is3DEngine && !compactPreview
                        ? `perspective(1200px) rotateY(${mouseTilt.x * 0.25}deg) rotateX(${mouseTilt.y * 0.25}deg)`
                        : undefined,
                    transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <div className="max-w-3xl">
                    {visibility.heroKicker && (
                      <p className="mb-3 text-xs font-semibold tracking-wide" style={{ color: colors.accent }}>
                        {config.heroKicker}
                      </p>
                    )}
                    <h1
                      className="tiraz-heading font-extrabold leading-tight"
                      style={{
                        fontFamily: `'${activeHeadingFont}', sans-serif`,
                        fontSize: heroHeadingSize,
                        textWrap: 'balance',
                      }}
                    >
                      {config.heroTitle}
                    </h1>
                    {visibility.heroSubtitle && (
                      <p
                        className="mt-5 max-w-2xl leading-relaxed"
                        style={{ color: colors.mutedText, fontSize: `${(1.08 * bodyScale).toFixed(2)}rem` }}
                      >
                        {config.heroSubtitle}
                      </p>
                    )}

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      {visibility.heroPrimaryCta && (
                        <a
                          href="#video"
                          className="whitespace-nowrap px-6 py-3 text-sm font-semibold transition-transform duration-150 hover:scale-[1.02]"
                          style={{
                            backgroundColor: colors.accent,
                            color: colors.accentText,
                            borderRadius: isSwiss ? '0px' : '10px',
                          }}
                        >
                          {config.heroPrimaryCta}
                        </a>
                      )}
                      {visibility.heroSecondaryCta && (
                        <a
                          href="#gallery"
                          className="whitespace-nowrap border px-6 py-3 text-sm font-semibold transition-colors hover:opacity-80"
                          style={{
                            borderColor: colors.border,
                            color: colors.text,
                            borderRadius: isSwiss ? '0px' : '10px',
                          }}
                        >
                          {config.heroSecondaryCta}
                        </a>
                      )}
                    </div>

                    {config.socialDisplayStyle === 'inline-hero' && (
                      <div className="mt-7">
                        <SocialWhatsAppWidget
                          displayStyle="inline-hero"
                          whatsappNumber={config.whatsappNumber}
                          whatsappWelcome={config.whatsappWelcome}
                          socialLinks={config.socialLinks}
                          colors={colors}
                        />
                      </div>
                    )}
                  </div>

                  {heroMedia.placement === 'foreground' && heroMedia.imageUrl && (
                    <div className="mt-10 flex justify-center">
                      <div
                        className="relative w-full overflow-hidden border shadow-2xl"
                        style={{
                          maxWidth: `${Math.round((840 * heroMedia.foregroundScale) / 100)}px`,
                          borderColor: colors.border,
                          borderRadius: `${heroMedia.borderRadius}px`,
                          transform: is3DEngine
                            ? `perspective(1100px) rotateY(${mouseTilt.x * 0.6}deg) rotateX(${mouseTilt.y * 0.6}deg)`
                            : undefined,
                          transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                      >
                        <img
                          src={heroMedia.imageUrl}
                          alt={config.heroTitle}
                          referrerPolicy="no-referrer"
                          className="aspect-[16/9] w-full object-cover"
                          style={{ opacity: heroMedia.opacity / 100 }}
                        />
                        {heroMedia.scrimOpacity > 0 && (
                          <div
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
                            style={{ opacity: heroMedia.scrimOpacity / 100 }}
                          />
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {visibility.heroMetrics && config.heroMetrics.length > 0 && (
                <div
                  className="mt-12 grid grid-cols-1 gap-6 border-t pt-8 sm:grid-cols-3"
                  style={{ borderColor: colors.border }}
                >
                  {config.heroMetrics.map((metric, idx) => (
                    <div key={idx} className="flex flex-col gap-1">
                      <span
                        className="tiraz-heading text-2xl font-bold tabular-nums lg:text-3xl"
                        style={{
                          color: colors.text,
                          fontFamily: `'${activeHeadingFont}', sans-serif`,
                        }}
                      >
                        {metric.value}
                      </span>
                      <span className="text-xs" style={{ color: colors.mutedText }}>
                        {metric.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* ORDERED DYNAMIC PAGE SECTIONS */}
          {(config.sectionOrder && config.sectionOrder.length > 0
            ? config.sectionOrder
            : DEFAULT_SECTION_ORDER
          ).map((sectionKey: PageSectionKey) => {
            if (sectionKey === 'offers') {
              if (!visibility.offersSection || (config.offerDisplayMode || 'inline-section') !== 'inline-section') {
                return null;
              }
              return (
                <PromoOfferEngine
                  key="offers"
                  mode={config.offerDisplayMode || 'inline-section'}
                  motion={config.offerMotion || 'slide-rtl'}
                  autoPlay={config.offerAutoPlay ?? true}
                  intervalSec={config.offerIntervalSec ?? 5}
                  sectionTitle={config.offersSectionTitle}
                  offers={config.offers || []}
                  colors={colors}
                  language={config.language}
                  headingFont={activeHeadingFont}
                  cardCorner={cardCorner}
                  whatsappNumber={config.whatsappNumber}
                  storeName={config.brandName}
                  insidePreviewFrame={insidePreviewFrame}
                  renderSlot="inline"
                />
              );
            }

            if (sectionKey === 'video') {
              if (!visibility.videoSection || !video.enabled) return null;
              return (
                <section
                  key="video"
                  id="video"
                  className="border-b py-16 lg:py-20"
                  style={{ borderColor: colors.border }}
                >
                  <div className="mx-auto max-w-[1200px] px-6">
                    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                      <div>
                        <h2
                          className="tiraz-heading font-bold"
                          style={{ fontFamily: `'${activeHeadingFont}', sans-serif`, fontSize: sectionHeadingSize }}
                        >
                          {video.sectionTitle}
                        </h2>
                        <p className="mt-2 max-w-2xl text-sm lg:text-base" style={{ color: colors.mutedText }}>
                          {video.sectionSubtitle}
                        </p>
                      </div>
                    </div>

                    <SmartVideoPlayer
                      video={video}
                      colors={colors}
                      compact={compactPreview}
                    />
                  </div>
                </section>
              );
            }

            if (sectionKey === 'features') {
              if (!visibility.featuresSection) return null;
              return (
                <section
                  key="features"
                  id="features"
                  className="border-b py-16 lg:py-20"
                  style={{ borderColor: colors.border }}
                >
                  <div className="mx-auto max-w-[1200px] px-6">
                    <h2
                      className="tiraz-heading mb-10 font-bold"
                      style={{ fontFamily: `'${activeHeadingFont}', sans-serif`, fontSize: sectionHeadingSize }}
                    >
                      {config.featuresTitle}
                    </h2>

                    <div
                      className={`grid grid-cols-1 gap-5 ${
                        isBentoHub ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-3'
                      }`}
                    >
                      {config.features.map((feat) => (
                        <div
                          key={feat.id}
                          onMouseMove={handleCardTiltMove}
                          onMouseLeave={handleCardTiltLeave}
                          className={`rouh-reveal border p-6 transition-transform duration-200 hover:-translate-y-0.5 ${
                            feat.spanTwo ? 'md:col-span-2' : ''
                          }`}
                          style={{
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                            borderRadius: cardCorner,
                          }}
                        >
                          <div className="mb-4 flex items-center justify-between text-xs">
                            <span className="font-bold tabular-nums" style={{ color: colors.accent }}>
                              {feat.index}
                            </span>
                            {feat.metric && (
                              <span className="tabular-nums" style={{ color: colors.mutedText }}>
                                {feat.metric}
                              </span>
                            )}
                          </div>
                          <h3
                            className="tiraz-heading mb-2 text-lg font-bold"
                            style={{ fontFamily: `'${activeHeadingFont}', sans-serif` }}
                          >
                            {feat.title}
                          </h3>
                          <p className="text-sm leading-relaxed" style={{ color: colors.mutedText }}>
                            {feat.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            }

            if (sectionKey === 'gallery') {
              const publishedExtraMedia = (config.extraMedia || []).filter((m) => m.published && m.url.trim());
              if (!visibility.gallerySection || (config.gallery.length === 0 && publishedExtraMedia.length === 0)) {
                return null;
              }
              return (
                <section
                  key="gallery"
                  id="gallery"
                  className="border-b py-16 lg:py-20"
                  style={{ borderColor: colors.border }}
                >
                  <div className="mx-auto max-w-[1200px] px-6">
                    <h2
                      className="tiraz-heading mb-6 font-bold"
                      style={{ fontFamily: `'${activeHeadingFont}', sans-serif`, fontSize: sectionHeadingSize }}
                    >
                      {config.galleryTitle}
                    </h2>
                    {visibility.artistStory &&
                      (config.artistStoryTitle ||
                        config.artistStoryText ||
                        config.artistDisplayName ||
                        config.artistAvatarUrl ||
                        (config.artistCustomLinks &&
                          config.artistCustomLinks.some((l) => l.enabled && l.url))) && (
                        <div
                          id="artist-story"
                          data-rouh-artist-story
                          className="rouh-reveal mb-10 border p-6 lg:p-7"
                          style={{
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                            borderRadius: cardCorner,
                          }}
                        >
                          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                            {config.artistAvatarUrl && (
                              <img
                                src={config.artistAvatarUrl}
                                alt={config.artistDisplayName || config.brandName}
                                referrerPolicy="no-referrer"
                                className="h-20 w-20 shrink-0 rounded-2xl border object-cover shadow-sm"
                                style={{ borderColor: colors.border }}
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p
                                  className="text-xs font-bold tracking-wide"
                                  style={{ color: colors.accent }}
                                >
                                  {config.language === 'ar'
                                    ? 'نبذة الفنان والاستوديو'
                                    : 'ARTIST PROFILE & STORY'}
                                </p>
                                {config.artistDisplayName && (
                                  <span className="text-xs font-semibold" style={{ color: colors.text }}>
                                    · {config.artistDisplayName}
                                    {config.artistRole ? ` (${config.artistRole})` : ''}
                                  </span>
                                )}
                              </div>
                              {config.artistStoryTitle && (
                                <h3
                                  className="tiraz-heading mt-1.5 mb-2 text-xl font-bold lg:text-2xl"
                                  style={{ fontFamily: `'${activeHeadingFont}', sans-serif` }}
                                >
                                  {config.artistStoryTitle}
                                </h3>
                              )}
                              {config.artistStoryText && (
                                <p
                                  className="max-w-3xl text-sm leading-relaxed lg:text-base"
                                  style={{ color: colors.mutedText }}
                                >
                                  {config.artistStoryText}
                                </p>
                              )}

                              {config.artistCustomLinks &&
                                config.artistCustomLinks.some((l) => l.enabled && l.url.trim()) && (
                                  <div className="mt-4 flex flex-wrap gap-2">
                                    {config.artistCustomLinks
                                      .filter((l) => l.enabled && l.url.trim())
                                      .map((link) => (
                                        <a
                                          key={link.id}
                                          href={link.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-80"
                                          style={{
                                            borderColor: colors.border,
                                            color: colors.text,
                                            backgroundColor: colors.background,
                                          }}
                                        >
                                          <Link2 className="h-3.5 w-3.5" style={{ color: colors.accent }} />
                                          <span>{link.label}</span>
                                          {link.badge && (
                                            <span
                                              className="rounded px-1.5 py-0.5 text-[10px]"
                                              style={{
                                                backgroundColor: colors.accent,
                                                color: colors.accentText,
                                              }}
                                            >
                                              {link.badge}
                                            </span>
                                          )}
                                          <ExternalLink className="h-3 w-3 opacity-60" />
                                        </a>
                                      ))}
                                  </div>
                                )}
                            </div>
                          </div>
                        </div>
                      )}
                    <div className="rouh-gallery-container">
                      {config.gallery.map((item, idx) => {
                        const isEditorial = config.storeLayout === 'editorial';
                        const isMasonry = config.storeLayout === 'masonry';
                        const isBento = config.storeLayout === 'bento';

                        if (isEditorial) {
                          const reverse = idx % 2 === 1;
                          return (
                            <article
                              key={item.id}
                              onMouseMove={handleCardTiltMove}
                              onMouseLeave={handleCardTiltLeave}
                              className="rouh-gallery-card rouh-reveal grid grid-cols-1 items-center gap-8 overflow-hidden border p-5 md:grid-cols-12"
                              style={{
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                                borderRadius: cardCorner,
                              }}
                            >
                              <div
                                className={`aspect-[16/10] overflow-hidden md:col-span-7 ${
                                  reverse ? 'md:order-2' : ''
                                }`}
                                style={{ borderRadius: isSwiss ? '0px' : `${Math.max(4, (config.cardRadius ?? 14) - 4)}px` }}
                              >
                                <img
                                  src={item.imageUrl}
                                  alt={item.title}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                                />
                              </div>
                              <div className={`space-y-3 md:col-span-5 ${reverse ? 'md:order-1' : ''}`}>
                                <div className="flex items-center gap-2 text-xs" style={{ color: colors.accent }}>
                                  <span>0{idx + 1}.</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{item.category}</span>
                                </div>
                                <h3
                                  className="tiraz-heading text-2xl font-bold"
                                  style={{ fontFamily: `'${activeHeadingFont}', sans-serif` }}
                                >
                                  {item.title}
                                </h3>
                                <p className="text-sm" style={{ color: colors.mutedText }}>
                                  {item.priceOrMeta}
                                </p>
                              </div>
                            </article>
                          );
                        }

                        if (isBento) {
                          return (
                            <article
                              key={item.id}
                              onMouseMove={handleCardTiltMove}
                              onMouseLeave={handleCardTiltLeave}
                              className="rouh-gallery-card rouh-reveal group relative overflow-hidden border"
                              style={{
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                                borderRadius: cardCorner,
                              }}
                            >
                              <img
                                src={item.imageUrl}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className="h-full min-h-[240px] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                                <div className="mb-1 flex items-center gap-2 text-xs text-white/75">
                                  <span>{item.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{item.priceOrMeta}</span>
                                </div>
                                <h3
                                  className="tiraz-heading text-lg font-bold"
                                  style={{ fontFamily: `'${activeHeadingFont}', sans-serif` }}
                                >
                                  {item.title}
                                </h3>
                              </div>
                            </article>
                          );
                        }

                        const masonryAspect = isMasonry
                          ? idx % 3 === 0
                            ? 'aspect-[3/4]'
                            : idx % 3 === 1
                            ? 'aspect-[4/3]'
                            : 'aspect-square'
                          : 'aspect-[4/3]';

                        return (
                          <article
                            key={item.id}
                            onMouseMove={handleCardTiltMove}
                            onMouseLeave={handleCardTiltLeave}
                            className="rouh-gallery-card rouh-reveal group overflow-hidden border"
                            style={{
                              backgroundColor: colors.surface,
                              borderColor: colors.border,
                              borderRadius: cardCorner,
                            }}
                          >
                            <div className={`${masonryAspect} overflow-hidden bg-stone-900/10`}>
                              <img
                                src={item.imageUrl}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                            <div className="p-5">
                              <div className="mb-1.5 flex items-center gap-2 text-xs" style={{ color: colors.mutedText }}>
                                <span>{item.category}</span>
                                <span aria-hidden="true">·</span>
                                <span>{item.priceOrMeta}</span>
                              </div>
                              <h3
                                className="tiraz-heading text-base font-bold"
                                style={{ fontFamily: `'${activeHeadingFont}', sans-serif` }}
                              >
                                {item.title}
                              </h3>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {/* Extra Media Links (Direct Images & Inline Videos) */}
                    {publishedExtraMedia.length > 0 && (
                      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
                        {publishedExtraMedia.map((media) => (
                          <div
                            key={media.id}
                            className="overflow-hidden border p-4"
                            style={{
                              backgroundColor: colors.surface,
                              borderColor: colors.border,
                              borderRadius: cardCorner,
                            }}
                          >
                            <h4
                              className="tiraz-heading mb-3 text-base font-bold"
                              style={{ fontFamily: `'${activeHeadingFont}', sans-serif` }}
                            >
                              {media.title}
                            </h4>
                            {media.type === 'video' ? (
                              <SmartVideoPlayer
                                video={{
                                  enabled: true,
                                  sectionTitle: media.title,
                                  sectionSubtitle: '',
                                  rawUrl: media.url,
                                  posterUrl: heroMedia.imageUrl,
                                  aspectOverride: 'auto',
                                  triggerMode: 'click',
                                  hidePlatformChrome: true,
                                }}
                                colors={colors}
                                compact={compactPreview}
                              />
                            ) : (
                              <div
                                className="aspect-[16/10] overflow-hidden"
                                style={{ borderRadius: cardCorner }}
                              >
                                <img
                                  src={media.url}
                                  alt={media.title}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              );
            }

            if (sectionKey === 'commission') {
              if (!visibility.commissionSection) return null;
              return (
                <CommissionSection
                  key="commission"
                  config={config}
                  headingFont={activeHeadingFont}
                  cardCorner={cardCorner}
                />
              );
            }

            if (sectionKey === 'downloads') {
              const publishedPdfs = (config.downloads || []).filter((d) => d.published);
              if (!visibility.downloadsSection || publishedPdfs.length === 0) return null;
              return (
                <section
                  key="downloads"
                  id="downloads"
                  className="border-b py-16 lg:py-20"
                  style={{ borderColor: colors.border }}
                >
                  <div className="mx-auto max-w-[1200px] px-6">
                    <h2
                      className="tiraz-heading mb-8 font-bold"
                      style={{ fontFamily: `'${activeHeadingFont}', sans-serif`, fontSize: sectionHeadingSize }}
                    >
                      {config.downloadsTitle}
                    </h2>
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      {publishedPdfs.map((doc) => (
                        <div
                          key={doc.id}
                          className="rouh-reveal flex flex-col justify-between gap-4 border p-6 sm:flex-row sm:items-center"
                          style={{
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                            borderRadius: cardCorner,
                          }}
                        >
                          <div className="flex items-start gap-3.5">
                            <div
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                              style={{ backgroundColor: colors.accent, color: colors.accentText }}
                            >
                              <FileText className="h-5 w-5" />
                            </div>
                            <div>
                              <h3
                                className="tiraz-heading text-base font-bold"
                                style={{ fontFamily: `'${activeHeadingFont}', sans-serif` }}
                              >
                                {doc.title}
                              </h3>
                              <p className="mt-1 text-xs leading-relaxed" style={{ color: colors.mutedText }}>
                                {doc.description}
                              </p>
                              <span
                                className="mt-2 inline-block font-mono text-[11px] font-semibold"
                                style={{ color: colors.accent }}
                              >
                                {doc.fileSize || 'PDF'}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              triggerFileDownload(doc);
                              trackAnalyticsEvent('pdf_download', doc.title, doc.fileSize);
                            }}
                            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold transition-transform hover:scale-[1.02]"
                            style={{
                              backgroundColor: colors.accent,
                              color: colors.accentText,
                              borderRadius: isSwiss ? '0px' : '10px',
                            }}
                          >
                            <Download className="h-4 w-4" />
                            <span>
                              {doc.buttonLabel?.trim() ||
                                (config.language === 'ar'
                                  ? `تحميل ${doc.fileExt || 'الملف'}`
                                  : `Download ${doc.fileExt || 'File'}`)}
                            </span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            }

            if (sectionKey === 'qr') {
              if (!visibility.qrSection) return null;
              return (
                <QrStudioCard
                  key="qr"
                  config={config}
                  headingFont={activeHeadingFont}
                  cardCorner={cardCorner}
                />
              );
            }

            if (sectionKey === 'pricing') {
              if (!visibility.pricingSection || config.pricing.length === 0) return null;
              return (
                <section
                  key="pricing"
                  id="pricing"
                  className="border-b py-16 lg:py-20"
                  style={{ borderColor: colors.border }}
                >
                  <div className="mx-auto max-w-[1200px] px-6">
                    <h2
                      className="tiraz-heading mb-10 font-bold"
                      style={{ fontFamily: `'${activeHeadingFont}', sans-serif`, fontSize: sectionHeadingSize }}
                    >
                      {config.pricingTitle}
                    </h2>
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                      {config.pricing.map((plan) => (
                        <div
                          key={plan.id}
                          onMouseMove={handleCardTiltMove}
                          onMouseLeave={handleCardTiltLeave}
                          className="rouh-reveal flex flex-col justify-between border p-6"
                          style={{
                            backgroundColor: colors.surface,
                            borderColor: plan.highlighted ? colors.accent : colors.border,
                            borderRadius: cardCorner,
                          }}
                        >
                          <div>
                            <div className="text-xs font-medium" style={{ color: colors.mutedText }}>
                              {plan.audience}
                            </div>
                            <h3
                              className="tiraz-heading mt-1.5 text-xl font-bold"
                              style={{ fontFamily: `'${activeHeadingFont}', sans-serif` }}
                            >
                              {plan.name}
                            </h3>
                            <div className="mt-4 flex items-baseline gap-2">
                              <span className="text-3xl font-extrabold tabular-nums">{plan.price}</span>
                              <span className="text-xs" style={{ color: colors.mutedText }}>
                                / {plan.cadence}
                              </span>
                            </div>
                            <ul className="mt-6 space-y-2.5 border-t pt-5 text-sm" style={{ borderColor: colors.border }}>
                              {plan.features.map((f, i) => (
                                <li key={i} className="flex items-start gap-2.5">
                                  <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: colors.accent }} />
                                  <span style={{ color: colors.mutedText }}>{f}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <a
                            href="#hero"
                            className="mt-7 block w-full py-2.5 text-center text-sm font-semibold transition-opacity hover:opacity-90"
                            style={{
                              backgroundColor: plan.highlighted ? colors.accent : 'transparent',
                              color: plan.highlighted ? colors.accentText : colors.text,
                              border: plan.highlighted ? 'none' : `1px solid ${colors.border}`,
                              borderRadius: isSwiss ? '0px' : '10px',
                            }}
                          >
                            {plan.ctaLabel}
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            }

            if (sectionKey === 'testimonials') {
              if (!visibility.testimonialsSection || config.testimonials.length === 0) return null;
              return (
                <section
                  key="testimonials"
                  id="testimonials"
                  className="border-b py-16 lg:py-20"
                  style={{ borderColor: colors.border }}
                >
                  <div className="mx-auto max-w-[1200px] px-6">
                    <h2
                      className="tiraz-heading mb-10 font-bold"
                      style={{ fontFamily: `'${activeHeadingFont}', sans-serif`, fontSize: sectionHeadingSize }}
                    >
                      {config.testimonialsTitle}
                    </h2>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      {config.testimonials.map((t) => (
                        <blockquote
                          key={t.id}
                          className="rouh-reveal flex flex-col justify-between border p-6"
                          style={{
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                            borderRadius: cardCorner,
                          }}
                        >
                          <p className="text-base leading-relaxed" style={{ color: colors.text }}>
                            «{t.quote}»
                          </p>
                          <footer className="mt-5 border-t pt-4 text-xs" style={{ borderColor: colors.border }}>
                            <span className="font-bold" style={{ color: colors.text }}>
                              {t.author}
                            </span>
                            <span className="mx-2" style={{ color: colors.mutedText }}>
                              ·
                            </span>
                            <span style={{ color: colors.mutedText }}>
                              {t.role} — {t.organization}
                            </span>
                          </footer>
                        </blockquote>
                      ))}
                    </div>
                  </div>
                </section>
              );
            }

            return null;
          })}

          {/* FOOTER */}
          {visibility.footer && (
            <footer className="py-10">
              <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-6 md:flex-row md:items-center">
                <p className="text-xs" style={{ color: colors.mutedText }}>
                  {config.footerNote}
                </p>
                {config.socialDisplayStyle === 'footer-bar' && (
                  <SocialWhatsAppWidget
                    displayStyle="footer-bar"
                    whatsappNumber={config.whatsappNumber}
                    whatsappWelcome={config.whatsappWelcome}
                    socialLinks={config.socialLinks}
                    colors={colors}
                  />
                )}
              </div>
            </footer>
          )}

          {visibility.offersSection && (
            <>
              <PromoOfferEngine
                mode={config.offerDisplayMode || 'inline-section'}
                motion={config.offerMotion || 'slide-rtl'}
                autoPlay={config.offerAutoPlay ?? true}
                intervalSec={config.offerIntervalSec ?? 5}
                sectionTitle={config.offersSectionTitle}
                offers={config.offers || []}
                colors={colors}
                language={config.language}
                headingFont={activeHeadingFont}
                cardCorner={cardCorner}
                whatsappNumber={config.whatsappNumber}
                storeName={config.brandName}
                insidePreviewFrame={insidePreviewFrame}
                renderSlot="bottom"
              />
              <PromoOfferEngine
                mode={config.offerDisplayMode || 'inline-section'}
                motion={config.offerMotion || 'slide-rtl'}
                autoPlay={config.offerAutoPlay ?? true}
                intervalSec={config.offerIntervalSec ?? 5}
                sectionTitle={config.offersSectionTitle}
                offers={config.offers || []}
                colors={colors}
                language={config.language}
                headingFont={activeHeadingFont}
                cardCorner={cardCorner}
                whatsappNumber={config.whatsappNumber}
                storeName={config.brandName}
                insidePreviewFrame={insidePreviewFrame}
                renderSlot="modal"
              />
            </>
          )}

          {(config.socialDisplayStyle === 'floating-drawer' ||
            config.socialDisplayStyle === 'side-dock') && (
            <SocialWhatsAppWidget
              displayStyle={config.socialDisplayStyle}
              whatsappNumber={config.whatsappNumber}
              whatsappWelcome={config.whatsappWelcome}
              socialLinks={config.socialLinks}
              colors={colors}
              insidePreviewFrame={insidePreviewFrame}
            />
          )}
        </div>

        {renderFixedSidebar(config.direction === 'rtl' ? 'left' : 'right')}
      </div>
    </div>
  );
};
