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

export interface FontOptionSpec {
  id: string;
  label: string;
  nameAr: string;
  nameEn: string;
  tagAr: string;
  tagEn: string;
  sample: string;
}

export const ALL_AR_FONTS: FontOptionSpec[] = [
  {
    id: 'Cairo',
    label: 'Cairo (القاهرة — عناوين قوية)',
    nameAr: 'القاهرة (Cairo)',
    nameEn: 'Cairo',
    tagAr: 'عصري متعدد الأوزان',
    tagEn: 'Geometric Bold',
    sample: 'حِرفة تجمع الأصالة بالوضوح المعاصر',
  },
  {
    id: 'IBM Plex Sans Arabic',
    label: 'IBM Plex Sans Arabic (هندسي متوازن)',
    nameAr: 'آي بي إم بليكس عربي',
    nameEn: 'IBM Plex Sans Arabic',
    tagAr: 'معماري صافي',
    tagEn: 'Balanced Neo-Grotesk',
    sample: 'وضوح هندسي مثالي للقراءة والواجهات',
  },
  {
    id: 'Amiri',
    label: 'Amiri (أميري — تراثي فاخر)',
    nameAr: 'أميري (Amiri)',
    nameEn: 'Amiri',
    tagAr: 'نسخ تراثي كلاسيكي',
    tagEn: 'Heritage Editorial Naskh',
    sample: 'جمال الحرف العربي في أبهى صوره',
  },
  {
    id: 'Noto Kufi Arabic',
    label: 'Noto Kufi Arabic (كوفي حديث)',
    nameAr: 'نوتو كوفي عربي',
    nameEn: 'Noto Kufi Arabic',
    tagAr: 'كوفي معاصر',
    tagEn: 'Modern Kufi',
    sample: 'خط كوفي متوازن للعلامات والمتاجر',
  },
  {
    id: 'Noto Naskh Arabic',
    label: 'Noto Naskh Arabic (نسخ أنيق)',
    nameAr: 'نوتو نسخ عربي',
    nameEn: 'Noto Naskh Arabic',
    tagAr: 'نسخ مقروء مريح',
    tagEn: 'Classic Readable Naskh',
    sample: 'قراءة مريحة وأنيقة للنصوص الطويلة',
  },
  {
    id: 'Alexandria',
    label: 'Alexandria (الإسكندرية — عصري)',
    nameAr: 'الإسكندرية (Alexandria)',
    nameEn: 'Alexandria',
    tagAr: 'هندسي ناعم',
    tagEn: 'Clean Egyptian Geometric',
    sample: 'أناقة معاصرة بروح مصرية أصيلة',
  },
  {
    id: 'Readex Pro',
    label: 'Readex Pro (حديث واضح)',
    nameAr: 'ريدكس برو (Readex Pro)',
    nameEn: 'Readex Pro',
    tagAr: 'مريح للعين',
    tagEn: 'High-Legibility Modern',
    sample: 'تفاصيل واضحة وسلسة على كل الشاشات',
  },
  {
    id: 'Tajawal',
    label: 'Tajawal (تجول — سهل القراءة)',
    nameAr: 'تجول (Tajawal)',
    nameEn: 'Tajawal',
    tagAr: 'خفيف وهادئ',
    tagEn: 'Friendly Minimal',
    sample: 'بساطة ومرونة تناسب كل المنتجات',
  },
  {
    id: 'Changa',
    label: 'Changa (تشانجا — هندسي بارز)',
    nameAr: 'تشانجا (Changa)',
    nameEn: 'Changa',
    tagAr: 'مربع بارز',
    tagEn: 'Architectural Display',
    sample: 'عناوين بارزة وحضور قوي للمنتجات',
  },
  {
    id: 'Aref Ruqaa',
    label: 'Aref Ruqaa (رقعة فنية دافئة)',
    nameAr: 'عارف رقعة (Aref Ruqaa)',
    nameEn: 'Aref Ruqaa',
    tagAr: 'خط رقعة يدوي',
    tagEn: 'Handwritten Ruqaa',
    sample: 'لمسة يدوية دافئة من إبداع الحرفي',
  },
  {
    id: 'Lemonada',
    label: 'Lemonada (إبداعي شبابي)',
    nameAr: 'ليمونادة (Lemonada)',
    nameEn: 'Lemonada',
    tagAr: 'حر ومرح',
    tagEn: 'Playful Expressive',
    sample: 'انطلاقة فنية حرة بروح متجددة',
  },
];

export const ALL_EN_FONTS: FontOptionSpec[] = [
  {
    id: 'Playfair Display',
    label: 'Playfair Display (Luxury Serif)',
    nameAr: 'بلايفير ديسبلاي',
    nameEn: 'Playfair Display',
    tagAr: 'سيريف فاخر',
    tagEn: 'Luxury Editorial Serif',
    sample: 'Curated editions of timeless craft',
  },
  {
    id: 'Cormorant Garamond',
    label: 'Cormorant Garamond (Editorial Heritage)',
    nameAr: 'كورمورانت غاراموند',
    nameEn: 'Cormorant Garamond',
    tagAr: 'كلاسيكي راقي',
    tagEn: 'Heritage Gallery Serif',
    sample: 'Artisan heritage sculpted in detail',
  },
  {
    id: 'Plus Jakarta Sans',
    label: 'Plus Jakarta Sans (Modern Geometric)',
    nameAr: 'بلس جاكارتا سانس',
    nameEn: 'Plus Jakarta Sans',
    tagAr: 'هندسي عصري',
    tagEn: 'Modern Geometric',
    sample: 'Clean lines built for contemporary brands',
  },
  {
    id: 'IBM Plex Sans',
    label: 'IBM Plex Sans (Balanced Neo-Grotesk)',
    nameAr: 'آي بي إم بليكس سانس',
    nameEn: 'IBM Plex Sans',
    tagAr: 'متوازن واحترافي',
    tagEn: 'Balanced Neo-Grotesk',
    sample: 'Structured rhythm across every screen',
  },
  {
    id: 'DM Sans',
    label: 'DM Sans (Clean Minimal)',
    nameAr: 'دي إم سانس',
    nameEn: 'DM Sans',
    tagAr: 'نظيف ومباشر',
    tagEn: 'Crisp Minimal Sans',
    sample: 'Minimal clarity with effortless poise',
  },
  {
    id: 'Outfit',
    label: 'Outfit (Precision Tech)',
    nameAr: 'أوتفيت',
    nameEn: 'Outfit',
    tagAr: 'تقني دقيق',
    tagEn: 'Geometric Tech',
    sample: 'Bold precision for modern storefronts',
  },
  {
    id: 'Syne',
    label: 'Syne (Bold Artistic)',
    nameAr: 'ساين',
    nameEn: 'Syne',
    tagAr: 'فني عريض',
    tagEn: 'Avant-Garde Display',
    sample: 'Expressive studio titles that stand out',
  },
  {
    id: 'Caveat',
    label: 'Caveat (Handcrafted Script)',
    nameAr: 'كافيات',
    nameEn: 'Caveat',
    tagAr: 'كتابة يدوية',
    tagEn: 'Handcrafted Script',
    sample: 'Signed slowly by the maker’s hand',
  },
];

export const FONT_WEIGHT_OPTIONS: {
  value: number;
  labelAr: string;
  labelEn: string;
  forBody?: boolean;
}[] = [
  { value: 300, labelAr: 'رفيع', labelEn: 'Light', forBody: true },
  { value: 400, labelAr: 'عادي', labelEn: 'Regular', forBody: true },
  { value: 500, labelAr: 'متوسط', labelEn: 'Medium', forBody: true },
  { value: 600, labelAr: 'نصف عريض', labelEn: 'SemiBold', forBody: true },
  { value: 700, labelAr: 'عريض', labelEn: 'Bold', forBody: true },
  { value: 800, labelAr: 'سميك جداً', labelEn: 'ExtraBold', forBody: false },
];

export const UI_COPY: Record<
  UiLanguage,
  {
    brand: string;
    navStore: string;
    navStudio: string;
    navSuggestions: string;
    navAnalytics: string;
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
    staticBadge: string;
    kineticBadge: string;
    filterAllMotion: string;
    filterStatic: string;
    filterKinetic: string;
    staticGroupTitle: string;
    staticGroupDesc: string;
    kineticGroupTitle: string;
    kineticGroupDesc: string;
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
    navAnalytics: 'العملاء والتحليلات',
    navPreview: 'معاينة كاملة',
    exportBtn: 'تصدير الصفحة',
    langToggle: 'EN',
    themeLight: 'نهاري',
    themeDark: 'ليلي',
    storeKicker: 'مكتبة السمات ثنائية اللغة · نهاري وليلي · ثابت ومتحرك',
    storeTitle: 'اختر من ٢٨ سمة مصنفة (ثابت ومتحرك)، عاينها، وخصّصها بالكامل في الاستوديو',
    storeSubtitle:
      'تجمع المكتبة بين أشهر قوالب العروض العالمية والسمات المقترحة مع تصنيف واضح لأصل كل سمة، وإمكانية تحويل أي سمة ثابتة إلى ٣D متحركة بالكامل أو تثبيت أي سمة متحركة بلمسة واحدة من الاستوديو.',
    suggestionsKicker: 'مختارات إضافية لتوسيع مكتبة العروض',
    suggestionsTitle: 'سمات عصرية متخصصة للحرف، المعارض، الفيديو، والمنصات',
    suggestionsSubtitle:
      'مجموعة واسعة من السمات الجاهزة ثنائية اللغة (عربي / إنجليزي) وبالنظامين النهاري والليلي مع حرية كاملة في التحريك ٣D أو التثبيت.',
    searchPlaceholder: 'ابحث عن سمة أو مجال (Lusion, مجوهرات, Bento...)',
    catAll: 'جميع السمات',
    catCreative: 'فنية وإبداعية 3D',
    catSaas: 'تجارية ومنصات',
    catProduct: 'إطلاق منتجات',
    catContemporary: 'سمات عصرية ومقترحة',
    staticBadge: 'أصل ثابت (يدعم 3D)',
    kineticBadge: 'أصل 3D (قابل للتثبيت)',
    filterAllMotion: 'الكل (ثابت ومتحرك)',
    filterStatic: 'أصل ثابت (١٨)',
    filterKinetic: 'أصل متحرك 3D (١٠)',
    staticGroupTitle: 'المجموعة الأولى: التصاميم ذات الأصل الهادئ (Static Architectural)',
    staticGroupDesc: 'تبدأ بهدوء واتزان معماري — ويمكنك بلمسة واحدة في الاستوديو تحويل أي منها إلى واجهة متحركة وثلاثية الأبعاد 3D بالكامل.',
    kineticGroupTitle: 'المجموعة الثانية: التصاميم ذات الأصل المتحرك (Kinetic 3D)',
    kineticGroupDesc: 'تبدأ بحركة 3D تفاعلية متكاملة — ويمكنك في أي وقت تثبيتها بالكامل وتحويلها لوضع هادئ وبراحتك من الاستوديو.',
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
    navAnalytics: 'Leads & Analytics',
    navPreview: 'Full Preview',
    exportBtn: 'Export Page',
    langToggle: 'عربي',
    themeLight: 'Light',
    themeDark: 'Dark',
    storeKicker: 'Bilingual Marketplace · Light & Dark · Universal 3D & Static',
    storeTitle: 'Explore 28 Static & Kinetic themes — animate or freeze any theme freely',
    storeSubtitle:
      'A complete library with Bilingual Typography, smart video embedding, and universal motion control: turn any static theme into full 3D Kinetic or freeze any 3D theme to calm Static mode.',
    suggestionsKicker: 'Expanded Contemporary Collection',
    suggestionsTitle: 'Specialized modern themes for artisans, galleries, video & SaaS',
    suggestionsSubtitle:
      'Ready-to-customize bilingual themes supporting Arabic RTL and English LTR, light & dark modes, and unrestricted 3D or static control.',
    searchPlaceholder: 'Search themes or repos (Lusion, Bento, Craft...)',
    catAll: 'All Themes',
    catCreative: 'Creative & 3D',
    catSaas: 'SaaS & Commerce',
    catProduct: 'Product Launch',
    catContemporary: 'Contemporary Picks',
    staticBadge: 'Static Base (3D Ready)',
    kineticBadge: '3D Base (Freezable)',
    filterAllMotion: 'All (Static & Kinetic)',
    filterStatic: 'Static Base (18)',
    filterKinetic: 'Kinetic 3D Base (10)',
    staticGroupTitle: 'Group 1: Calm Architectural Base Themes',
    staticGroupDesc: 'Composed and minimal out of the box — switch any theme into full 3D Animated mode with one click in the Studio.',
    kineticGroupTitle: 'Group 2: Interactive Kinetic 3D Base Themes',
    kineticGroupDesc: 'Built with interactive 3D hero depth and reveals — freeze any of them into a completely static experience whenever you choose.',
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
