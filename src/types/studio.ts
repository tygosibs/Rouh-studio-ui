export type UiLanguage = 'ar' | 'en';
export type UiThemeMode = 'light' | 'dark';

export type ThemeCategory = 'creative' | 'saas' | 'product' | 'contemporary';

export type LayoutEngine =
  | 'lusion-3d'
  | 'spotlight-editorial'
  | 'snellenberg-motion'
  | 'cult-avant'
  | 'shadcn-saas'
  | 'cruip-video'
  | 'magic-bento'
  | 'vercel-saas'
  | 'apple-scroll'
  | 'aceternity-3d'
  | 'eldora-luxury'
  | 'ixartz-modular'
  | 'cairo-atelier'
  | 'noir-film'
  | 'swiss-grid'
  | 'bento-hub';

export type StoreLayoutMode = 'grid' | 'masonry' | 'editorial' | 'bento';

export type TypographyPersona =
  | 'heritage'
  | 'luxury'
  | 'modern'
  | 'handmade'
  | 'artistic'
  | 'editorial'
  | 'minimal-tech'
  | 'gallery-classic';

export type TopNavStyle =
  | 'classic-bar'
  | 'floating-glass'
  | 'centered-brand'
  | 'minimal-split'
  | 'bordered-editorial';

export type SidebarVisualStyle =
  | 'architectural-rail'
  | 'floating-dock'
  | 'contrast-panel'
  | 'compact-icons';

export type SidebarIconName =
  | 'home'
  | 'film'
  | 'layers'
  | 'grid'
  | 'tag'
  | 'message'
  | 'star'
  | 'briefcase'
  | 'file'
  | 'gift'
  | 'link'
  | 'user';

export type ImagePlacement = 'behind' | 'foreground' | 'split' | 'hidden';
export type VideoTriggerMode = 'click' | 'autoplay';
export type VideoAspectOverride = 'auto' | '16:9' | '9:16' | '1:1';
export type SocialDisplayStyle = 'floating-drawer' | 'footer-bar' | 'inline-hero' | 'side-dock';
export type SidebarMode = 'hidden' | 'collapsible' | 'fixed';
export type SidebarSide = 'right' | 'left';
export type ViewportSize = 'desktop' | 'tablet' | 'mobile';
export type PageSectionKey =
  | 'offers'
  | 'video'
  | 'features'
  | 'gallery'
  | 'downloads'
  | 'pricing'
  | 'testimonials';
export type OfferDisplayMode =
  | 'popup-onload'
  | 'top-carousel'
  | 'bottom-carousel'
  | 'inline-section';
export type OfferMotionStyle = 'slide-rtl' | 'slide-ltr' | 'fade' | 'spotlight-pulse';
export type MotionNature = 'static' | 'kinetic';
export type MotionRevealStyle = 'none' | 'smooth-up' | 'slide-sides' | 'zoom-in' | 'flip-3d';

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface SidebarItem {
  id: string;
  label: string;
  href: string;
  caption?: string;
  icon?: SidebarIconName;
}

export type SocialPlatform =
  | 'whatsapp'
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'facebook'
  | 'x'
  | 'linkedin'
  | 'website';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  enabled: boolean;
}

export interface FeatureItem {
  id: string;
  index: string;
  title: string;
  description: string;
  metric?: string;
  spanTwo?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  priceOrMeta: string;
  imageUrl: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  audience: string;
  price: string;
  cadence: string;
  features: string[];
  highlighted?: boolean;
  ctaLabel: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  organization: string;
}

export interface PromoOfferItem {
  id: string;
  badge: string;
  headline: string;
  description: string;
  rewardHighlight: string;
  ctaLabel: string;
  ctaActionType: 'modal' | 'whatsapp' | 'scroll';
  ctaHref: string;
  couponCode: string;
  imageUrl?: string;
  published: boolean;
}

export interface DownloadFileItem {
  id: string;
  title: string;
  description: string;
  fileUrl: string;
  fileSize: string;
  fileName?: string;
  fileExt?: string;
  buttonLabel?: string;
  published: boolean;
}

export interface ArtistCustomLinkItem {
  id: string;
  label: string;
  url: string;
  badge?: string;
  enabled: boolean;
}

export interface ExtraMediaLinkItem {
  id: string;
  title: string;
  type: 'image' | 'video';
  url: string;
  published: boolean;
}

export interface PageColors {
  mode: 'light' | 'dark';
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  accent: string;
  accentText: string;
  border: string;
}

export interface HeroMediaConfig {
  imageUrl: string;
  placement: ImagePlacement;
  opacity: number;
  scrimOpacity: number;
  blurAmount: number;
  foregroundScale: number;
  borderRadius: number;
}

export interface VideoShowcaseConfig {
  enabled: boolean;
  sectionTitle: string;
  sectionSubtitle: string;
  rawUrl: string;
  posterUrl: string;
  aspectOverride: VideoAspectOverride;
  triggerMode: VideoTriggerMode;
  hidePlatformChrome: boolean;
}

export interface SectionVisibility {
  topNav: boolean;
  topNavCta: boolean;
  profileBanner: boolean;
  heroKicker: boolean;
  heroSubtitle: boolean;
  heroPrimaryCta: boolean;
  heroSecondaryCta: boolean;
  heroMetrics: boolean;
  videoSection: boolean;
  offersSection: boolean;
  featuresSection: boolean;
  artistStory: boolean;
  gallerySection: boolean;
  downloadsSection: boolean;
  pricingSection: boolean;
  testimonialsSection: boolean;
  sidebarSearch: boolean;
  sidebarFooterCard: boolean;
  footer: boolean;
}

export interface PageConfig {
  themeId: string;
  rouhThemeId: string;
  layoutEngine: LayoutEngine;
  storeLayout: StoreLayoutMode;
  cardRadius: number;
  gridGap: number;
  motionStyle: MotionRevealStyle;
  tilt3D: boolean;
  shineEffect: boolean;
  smoothScroll: boolean;
  marqueeEnabled: boolean;
  marqueeText: string;
  direction: 'rtl' | 'ltr';
  language: 'ar' | 'en';
  typographyPersona: TypographyPersona;
  arHeadingFont: string;
  arBodyFont: string;
  enHeadingFont: string;
  enBodyFont: string;
  headingScale: number;
  bodyScale: number;
  sectionOrder: PageSectionKey[];
  brandName: string;
  showBrandText: boolean;
  logoUrl: string;
  logoSize: number;
  colors: PageColors;
  topNavStyle: TopNavStyle;
  topNavSticky: boolean;
  topNavLinks: NavLinkItem[];
  topNavCtaLabel: string;
  topNavCtaHref: string;
  sidebarMode: SidebarMode;
  sidebarStyle: SidebarVisualStyle;
  sidebarSide: SidebarSide;
  sidebarWidth: number;
  sidebarTitle: string;
  sidebarCtaLabel: string;
  sidebarItems: SidebarItem[];
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroMetrics: { value: string; label: string }[];
  heroMedia: HeroMediaConfig;
  video: VideoShowcaseConfig;
  offerDisplayMode: OfferDisplayMode;
  offerMotion: OfferMotionStyle;
  offerAutoPlay: boolean;
  offerIntervalSec: number;
  offersSectionTitle: string;
  offers: PromoOfferItem[];
  bannerImageUrl?: string;
  bannerTitle?: string;
  bannerSubtitle?: string;
  featuresTitle: string;
  features: FeatureItem[];
  artistAvatarUrl?: string;
  artistDisplayName?: string;
  artistRole?: string;
  artistStoryTitle: string;
  artistStoryText: string;
  artistCustomLinks?: ArtistCustomLinkItem[];
  galleryTitle: string;
  gallery: GalleryItem[];
  downloadsTitle: string;
  downloads: DownloadFileItem[];
  extraMedia: ExtraMediaLinkItem[];
  pricingTitle: string;
  pricing: PricingPlan[];
  testimonialsTitle: string;
  testimonials: TestimonialItem[];
  socialDisplayStyle: SocialDisplayStyle;
  whatsappNumber: string;
  whatsappWelcome: string;
  socialLinks: SocialLinkItem[];
  footerNote: string;
  visibility: SectionVisibility;
}

export interface ThemePreset {
  id: string;
  name: string;
  nameEn: string;
  category: ThemeCategory;
  sourceRepo: string;
  summary: string;
  summaryEn: string;
  recommendedFor: string;
  recommendedForEn: string;
  isContemporarySuggestion?: boolean;
  motionNature: MotionNature;
  previewAccent: string;
  previewBg: string;
  previewSurface: string;
  previewDark: boolean;
  previewImage: string;
  config: PageConfig;
}
