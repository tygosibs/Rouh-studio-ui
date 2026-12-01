import { TypographyPersona, UiLanguage } from '../types/studio';

export interface TypographyPersonaSpec {
  id: TypographyPersona;
  nameAr: string;
  nameEn: string;
  useCaseAr: string;
  useCaseEn: string;
  arHeading: string;
  arBody: string;
  enHeading: string;
  enBody: string;
  sampleAr: string;
  sampleEn: string;
}

export const TYPOGRAPHY_PERSONAS: TypographyPersonaSpec[] = [
  {
    id: 'heritage',
    nameAr: 'الأصالة والتراث المصري',
    nameEn: 'Egyptian Heritage',
    useCaseAr: 'للنحاس، السجاد، التحف، والخط العربي',
    useCaseEn: 'Brasswork, textiles, antiques & calligraphy',
    arHeading: 'Amiri',
    arBody: 'IBM Plex Sans Arabic',
    enHeading: 'Cormorant Garamond',
    enBody: 'IBM Plex Sans',
    sampleAr: 'حِرفة تروي حكاية المكان والزمان',
    sampleEn: 'Craftsmanship shaped by heritage',
  },
  {
    id: 'luxury',
    nameAr: 'الفخامة العالمية',
    nameEn: 'Global Luxury',
    useCaseAr: 'للمعارض الفنية، اللوحات، والمجوهرات',
    useCaseEn: 'Art galleries, fine paintings & jewellery',
    arHeading: 'Amiri',
    arBody: 'Alexandria',
    enHeading: 'Playfair Display',
    enBody: 'Plus Jakarta Sans',
    sampleAr: 'مقتنيات استثنائية بذوق رفيع',
    sampleEn: 'Curated editions of timeless poise',
  },
  {
    id: 'modern',
    nameAr: 'الحداثة والعصرية',
    nameEn: 'Modern Architectural',
    useCaseAr: 'للديكور المودرن، الأثاث، والمنتجات الجلدية',
    useCaseEn: 'Modern decor, furniture & leather goods',
    arHeading: 'Readex Pro',
    arBody: 'IBM Plex Sans Arabic',
    enHeading: 'Plus Jakarta Sans',
    enBody: 'DM Sans',
    sampleAr: 'خطوط هندسية متزنة للحياة المعاصرة',
    sampleEn: 'Balanced geometry for modern living',
  },
  {
    id: 'handmade',
    nameAr: 'الفن اليدوي الحر',
    nameEn: 'Artisan Handmade',
    useCaseAr: 'للخزف، الفخار، الهدايا، والأعمال اليدوية الدافئة',
    useCaseEn: 'Ceramics, pottery, gifts & warm craft',
    arHeading: 'Aref Ruqaa',
    arBody: 'Cairo',
    enHeading: 'Caveat',
    enBody: 'DM Sans',
    sampleAr: 'لمسة دافئة مصنوعة باليد والشغف',
    sampleEn: 'Warmth formed slowly by hand',
  },
  {
    id: 'artistic',
    nameAr: 'الفن المعاصر الجريء',
    nameEn: 'Bold Contemporary',
    useCaseAr: 'للفنون التشكيلية، الجرافيك، والبراندات الشبابية',
    useCaseEn: 'Visual arts, graphic design & youth labels',
    arHeading: 'Lemonada',
    arBody: 'Alexandria',
    enHeading: 'Syne',
    enBody: 'IBM Plex Sans',
    sampleAr: 'جرأة لونية وخطوط خارجة عن المألوف',
    sampleEn: 'Expressive typography with edge',
  },
  {
    id: 'editorial',
    nameAr: 'التحريري الصحفي',
    nameEn: 'Editorial Journal',
    useCaseAr: 'للمجلات الفنية، القصص المصورة، والاستوديوهات',
    useCaseEn: 'Magazines, essays & creative studios',
    arHeading: 'Cairo',
    arBody: 'Tajawal',
    enHeading: 'Playfair Display',
    enBody: 'DM Sans',
    sampleAr: 'سرد بصري واضح ومريح للعين',
    sampleEn: 'Clear editorial cadence and poise',
  },
  {
    id: 'minimal-tech',
    nameAr: 'التقني فائق الوضوح',
    nameEn: 'Precision Tech',
    useCaseAr: 'للمنصات الرقمية، SaaS، والمنتجات الذكية',
    useCaseEn: 'SaaS platforms & precision hardware',
    arHeading: 'Alexandria',
    arBody: 'IBM Plex Sans Arabic',
    enHeading: 'Outfit',
    enBody: 'Plus Jakarta Sans',
    sampleAr: 'هندسة رقمية سريعة وشديدة الوضوح',
    sampleEn: 'Crisp digital systems built to convert',
  },
  {
    id: 'gallery-classic',
    nameAr: 'صالات العرض الكلاسيكية',
    nameEn: 'Museum Plinth',
    useCaseAr: 'للمتاحف، المقتنيات النادرة، والعقارات الفاخرة',
    useCaseEn: 'Museums, rare editions & architecture',
    arHeading: 'Changa',
    arBody: 'Readex Pro',
    enHeading: 'Cormorant Garamond',
    enBody: 'Plus Jakarta Sans',
    sampleAr: 'حضور معماري رصين لكل معروض',
    sampleEn: 'Architectural presence for rare works',
  },
];

export const ALL_AR_FONTS = [
  { id: 'Amiri', label: 'Amiri (أميري — تراثي فاخر)' },
  { id: 'IBM Plex Sans Arabic', label: 'IBM Plex Sans Arabic (هندسي متوازن)' },
  { id: 'Alexandria', label: 'Alexandria (الإسكندرية — عصري)' },
  { id: 'Cairo', label: 'Cairo (القاهرة — عناوين قوية)' },
  { id: 'Readex Pro', label: 'Readex Pro (حديث واضح)' },
  { id: 'Aref Ruqaa', label: 'Aref Ruqaa (رقعة فنية دافئة)' },
  { id: 'Lemonada', label: 'Lemonada (إبداعي شبابي)' },
  { id: 'Tajawal', label: 'Tajawal (تجول — سهل القراءة)' },
  { id: 'Changa', label: 'Changa (تشانجا — هندسي بارز)' },
];

export const ALL_EN_FONTS = [
  { id: 'Playfair Display', label: 'Playfair Display (Luxury Serif)' },
  { id: 'Cormorant Garamond', label: 'Cormorant Garamond (Editorial Heritage)' },
  { id: 'IBM Plex Sans', label: 'IBM Plex Sans (Balanced Neo-Grotesk)' },
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Modern Geometric)' },
  { id: 'DM Sans', label: 'DM Sans (Clean Minimal)' },
  { id: 'Caveat', label: 'Caveat (Handcrafted Script)' },
  { id: 'Syne', label: 'Syne (Bold Artistic)' },
  { id: 'Outfit', label: 'Outfit (Precision Tech)' },
];

export const UI_COPY: Record<
  UiLanguage,
  {
    brand: string;
    navStore: string;
    navStudio: string;
    navSuggestions: string;
    navPreview: string;
    exportBtn: string;
    langToggle: string;
    themeLight: string;
    themeDark: string;
    storeKicker: string;
    storeTitle: string;
    storeSubtitle: string;
    suggestionsKicker: string;
    suggestionsTitle: string;
    suggestionsSubtitle: string;
    searchPlaceholder: string;
    catAll: string;
    catCreative: string;
    catSaas: string;
    catProduct: string;
    catContemporary: string;
    customizeBtn: string;
    activeInStudioBtn: string;
    livePreviewBtn: string;
    openInStudioBtn: string;
    noResults: string;
    showAllBtn: string;
    suitableFor: string;
    returnStudio: string;
    themeLibrary: string;
  }
> = {
  ar: {
    brand: 'طراز',
    navStore: 'متجر السمات',
    navStudio: 'استوديو التصميم',
    navSuggestions: 'سمات مقترحة',
    navPreview: 'معاينة كاملة',
    exportBtn: 'تصدير الصفحة',
    langToggle: 'EN',
    themeLight: 'نهاري',
    themeDark: 'ليلي',
    storeKicker: 'مكتبة السمات ثنائية اللغة · نهاري وليلي',
    storeTitle: 'اختر من ٢٨ سمة عالمية وعصرية، عاينها، وخصّصها بالكامل في الاستوديو',
    storeSubtitle:
      'تجمع المكتبة بين أشهر قوالب العروض العالمية والسمات المقترحة مع موسوعة الخطوط العربية والإنجليزية، وتحكم كامل بالقائمة العلوية والجانبية، الصور، والفيديو الذكي.',
    suggestionsKicker: 'مختارات إضافية لتوسيع مكتبة العروض',
    suggestionsTitle: 'سمات عصرية متخصصة للحرف، المعارض، الفيديو، والمنصات',
    suggestionsSubtitle:
      'مجموعة واسعة من السمات الجاهزة ثنائية اللغة (عربي / إنجليزي) وبالنظامين النهاري والليلي مع قوائم علوية وجانبية مخصصة.',
    searchPlaceholder: 'ابحث عن سمة أو مجال (Lusion, مجوهرات, Bento...)',
    catAll: 'جميع السمات',
    catCreative: 'فنية وإبداعية 3D',
    catSaas: 'تجارية ومنصات',
    catProduct: 'إطلاق منتجات',
    catContemporary: 'سمات عصرية ومقترحة',
    customizeBtn: 'تطبيق وتخصيص',
    activeInStudioBtn: 'مفتوح في الاستوديو',
    livePreviewBtn: 'معاينة حية',
    openInStudioBtn: 'فتح وتخصيص في الاستوديو',
    noResults: 'لا توجد سمات مطابقة لعبارة البحث الحالية.',
    showAllBtn: 'عرض جميع السمات',
    suitableFor: 'مناسب لـ',
    returnStudio: 'العودة للاستوديو',
    themeLibrary: 'متجر السمات',
  },
  en: {
    brand: 'Tiraz',
    navStore: 'Theme Store',
    navStudio: 'Design Studio',
    navSuggestions: 'Curated Themes',
    navPreview: 'Full Preview',
    exportBtn: 'Export Page',
    langToggle: 'عربي',
    themeLight: 'Light',
    themeDark: 'Dark',
    storeKicker: 'Bilingual Theme Marketplace · Light & Dark',
    storeTitle: 'Explore 28 architectural themes, preview live, and customize every detail',
    storeSubtitle:
      'A complete library inspired by world-class templates with our Bilingual Typography System, configurable top & side navigation, layered media, and smart video embedding.',
    suggestionsKicker: 'Expanded Contemporary Collection',
    suggestionsTitle: 'Specialized modern themes for artisans, galleries, video & SaaS',
    suggestionsSubtitle:
      'Ready-to-customize bilingual themes supporting Arabic RTL and English LTR, light & dark modes, and rich navigation presets.',
    searchPlaceholder: 'Search themes or repos (Lusion, Bento, Craft...)',
    catAll: 'All Themes',
    catCreative: 'Creative & 3D',
    catSaas: 'SaaS & Commerce',
    catProduct: 'Product Launch',
    catContemporary: 'Contemporary Picks',
    customizeBtn: 'Customize',
    activeInStudioBtn: 'In Studio',
    livePreviewBtn: 'Live Preview',
    openInStudioBtn: 'Open in Studio',
    noResults: 'No themes match your current search.',
    showAllBtn: 'Show All Themes',
    suitableFor: 'Ideal for',
    returnStudio: 'Back to Studio',
    themeLibrary: 'Theme Store',
  },
};
