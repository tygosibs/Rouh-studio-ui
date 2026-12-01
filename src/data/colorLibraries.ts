import { AccentName, FlavorName, flavors } from '@catppuccin/palette';
import * as radix from '@radix-ui/colors';
import nicePalettesRaw from 'nice-color-palettes/1000.json';
import openColorRaw from 'open-color/open-color.json';
import { PageColors, PageConfig } from '../types/studio';

// ============================================================================
// 0. Color Math & WCAG Contrast Utilities
// ============================================================================
export function normalizeHex(hex: string): string {
  const clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    return (
      '#' +
      clean
        .split('')
        .map((c) => c + c)
        .join('')
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return '#' + clean.toUpperCase();
  }
  return '#111111';
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const norm = normalizeHex(hex).slice(1);
  return {
    r: parseInt(norm.slice(0, 2), 16),
    g: parseInt(norm.slice(2, 4), 16),
    b: parseInt(norm.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function mixHex(hexA: string, hexB: string, ratioB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, ratioB));
  return rgbToHex(
    a.r + (b.r - a.r) * t,
    a.g + (b.g - a.g) * t,
    a.b + (b.b - a.b) * t
  );
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function pickAccessibleText(
  bgHex: string,
  lightOption = '#FFFFFF',
  darkOption = '#111111'
): string {
  return contrastRatio(bgHex, lightOption) >= contrastRatio(bgHex, darkOption)
    ? lightOption
    : darkOption;
}

export function applyColorPaletteToConfig(
  config: PageConfig,
  themeId: string,
  colors: PageColors
): PageConfig {
  return {
    ...config,
    rouhThemeId: themeId,
    colors: { ...colors },
  };
}

// ============================================================================
// 0B. Rouh 50 Global Curated Palettes (p01 - p50)
// Order: [bgMain, bgSecondary, accentSecondary, accentPrimary, textPrimary]
// ============================================================================
export interface Rouh50PaletteSpec {
  id: string;
  name: string;
  colors: [string, string, string, string, string];
}

export const ROUH_50_PALETTES: Rouh50PaletteSpec[] = [
  { id: 'p01', name: 'Warm Terracotta', colors: ['#FAF6F0', '#F0E6D8', '#E09F67', '#B85042', '#2C221E'] },
  { id: 'p02', name: 'Mediterranean Sea', colors: ['#F4F9F9', '#E3F0F2', '#76C7C0', '#1D5B79', '#132A3A'] },
  { id: 'p03', name: 'Royal Desert Gold', colors: ['#FBF9F5', '#F2ECE1', '#D4AF37', '#8C6239', '#1F1A14'] },
  { id: 'p04', name: 'Olive & Linen', colors: ['#F7F8F3', '#EAECE2', '#A3B18A', '#588157', '#243022'] },
  { id: 'p05', name: 'Midnight Velvet', colors: ['#121212', '#1E1E1E', '#BB86FC', '#03DAC6', '#F5F5F5'] },
  { id: 'p06', name: 'Soft Blush & Clay', colors: ['#FDF8F7', '#F6EAE8', '#E5989B', '#B5838D', '#3D2C2E'] },
  { id: 'p07', name: 'Nordic Slate', colors: ['#F8FAFC', '#E2E8F0', '#94A3B8', '#334155', '#0F172A'] },
  { id: 'p08', name: 'Saffron & Indigo', colors: ['#FAF8F5', '#EFECE6', '#F4A261', '#264653', '#1D2D35'] },
  { id: 'p09', name: 'Botanical Mist', colors: ['#F2F7F4', '#E1ECE6', '#74C69D', '#2D6A4F', '#1B3B2B'] },
  { id: 'p10', name: 'Espresso & Cream', colors: ['#F9F5F0', '#EDE4D8', '#B08968', '#7F5539', '#3B281E'] },
  { id: 'p11', name: 'Kyoto Matcha', colors: ['#F6F7F2', '#E8EBDF', '#95A78D', '#4F6D4A', '#232E21'] },
  { id: 'p12', name: 'Coral Reef', colors: ['#FFF9F8', '#FCECE9', '#FF8FA3', '#E05A47', '#381D1A'] },
  { id: 'p13', name: 'Obsidian & Copper', colors: ['#141210', '#211D1A', '#E09F5A', '#C86D3B', '#F5EFE6'] },
  { id: 'p14', name: 'Provence Lavender', colors: ['#F9F7FB', '#EFEBF5', '#B8A9C9', '#6247AA', '#261C42'] },
  { id: 'p15', name: 'Canyon Sunset', colors: ['#FCF6F2', '#F5E6DC', '#F28482', '#C8553D', '#331C17'] },
  { id: 'p16', name: 'Arctic Ice', colors: ['#F5FAFD', '#E4F1F8', '#64B5F6', '#1976D2', '#0D2B45'] },
  { id: 'p17', name: 'Amber & Charcoal', colors: ['#1A1A1A', '#262626', '#FBBF24', '#D97706', '#FAFAFA'] },
  { id: 'p18', name: 'Rosewood Gallery', colors: ['#FAF5F6', '#F0E4E6', '#C97C86', '#8A3B46', '#2E1518'] },
  { id: 'p19', name: 'Sandstone Minimal', colors: ['#F7F5F2', '#EBE7E0', '#C2B8A3', '#7D7463', '#2B2823'] },
  { id: 'p20', name: 'Emerald Palace', colors: ['#0D1F1A', '#153028', '#D4AF37', '#10B981', '#ECFDF5'] },
  { id: 'p21', name: 'Aegean Blue', colors: ['#F4F8FB', '#E3EEF6', '#5C9EAD', '#2B59C3', '#15294B'] },
  { id: 'p22', name: 'Ochre & Umber', colors: ['#FBF8F1', '#F2EAD9', '#DDA15E', '#BC6C25', '#283618'] },
  { id: 'p23', name: 'Plum & Pearl', colors: ['#FAF7F9', '#F0E8EE', '#B56576', '#6D597A', '#2B2130'] },
  { id: 'p24', name: 'Turquoise Oasis', colors: ['#F2FAFA', '#E0F2F2', '#48CAE4', '#0096C7', '#023E8A'] },
  { id: 'p25', name: 'Monochrome Ink', colors: ['#FFFFFF', '#F4F4F5', '#A1A1AA', '#18181B', '#09090B'] },
  { id: 'p26', name: 'Marrakech Spice', colors: ['#FDF7F2', '#F7E9DE', '#E76F51', '#9B2226', '#370617'] },
  { id: 'p27', name: 'Sage & Eucalyptus', colors: ['#F4F7F5', '#E4ECE7', '#84A98C', '#52796F', '#2F3E46'] },
  { id: 'p28', name: 'Deep Sapphire', colors: ['#0B132B', '#1C2541', '#5BC0BE', '#3A506B', '#F0F4F8'] },
  { id: 'p29', name: 'Honey & Beeswax', colors: ['#FFFDF7', '#FAF3E0', '#F4D35E', '#EE964B', '#2B2118'] },
  { id: 'p30', name: 'Teal & Rust', colors: ['#F7F9F9', '#E8EFEF', '#E07A5F', '#3D405B', '#1D1E2C'] },
  { id: 'p31', name: 'Charcoal & Mint', colors: ['#181C1B', '#222826', '#6EE7B7', '#10B981', '#F3F4F6'] },
  { id: 'p32', name: 'Vintage Sepia', colors: ['#F6F1E9', '#E8DFD1', '#B09B71', '#705C3D', '#2E2518'] },
  { id: 'p33', name: 'Peacock Feather', colors: ['#F2F8F9', '#E1EFF2', '#2A9D8F', '#264653', '#14262E'] },
  { id: 'p34', name: 'Burgundy & Gold', colors: ['#1C0E13', '#2B161E', '#E2B49A', '#9E1B32', '#FDF2F4'] },
  { id: 'p35', name: 'Alabaster & Bronze', colors: ['#FAF8F5', '#EFECE6', '#A98467', '#6C584C', '#2B231D'] },
  { id: 'p36', name: 'Spring Blossom', colors: ['#FFF9FB', '#FCEEF3', '#F4ACB7', '#D8576C', '#3D1C22'] },
  { id: 'p37', name: 'Fjord Blue', colors: ['#F3F7FA', '#E2ECF2', '#6C91BF', '#2E5077', '#162638'] },
  { id: 'p38', name: 'Cinnamon & Sugar', colors: ['#FBF7F4', '#F2E6DF', '#D4A373', '#9C6644', '#362216'] },
  { id: 'p39', name: 'Neon Cyber Gallery', colors: ['#0D0D12', '#16161F', '#00F5D4', '#F15BB5', '#FFFFFF'] },
  { id: 'p40', name: 'Tuscan Vineyard', colors: ['#F9F6F7', '#EFE8EA', '#A44A3F', '#582F0E', '#241306'] },
  { id: 'p41', name: 'Misty Morning', colors: ['#F6F8F9', '#E9EEF0', '#90A4AE', '#455A64', '#1C2529'] },
  { id: 'p42', name: 'Paprika & Cream', colors: ['#FCF9F5', '#F5EDE1', '#E26D5C', '#723D46', '#2B171A'] },
  { id: 'p43', name: 'Jade & Ivory', colors: ['#F7FAF8', '#E8F2EC', '#52B788', '#1B4332', '#0F261C'] },
  { id: 'p44', name: 'Royal Amethyst', colors: ['#16111D', '#221A2E', '#C77DFF', '#7B2CBF', '#F8F5FC'] },
  { id: 'p45', name: 'Sunbaked Brick', colors: ['#FAF5F2', '#F0E3DC', '#D66853', '#7D4E57', '#211522'] },
  { id: 'p46', name: 'Coastal Driftwood', colors: ['#F7F6F2', '#EBE8E0', '#A5A58D', '#6B705C', '#282A22'] },
  { id: 'p47', name: 'Cobalt & Canary', colors: ['#F5F8FF', '#E6EEFF', '#FACC15', '#1D4ED8', '#111827'] },
  { id: 'p48', name: 'Velvet Night', colors: ['#101014', '#1A1A22', '#818CF8', '#4F46E5', '#F9FAFB'] },
  { id: 'p49', name: 'Fig & Honey', colors: ['#FAF6F8', '#F0E6EB', '#E0A96D', '#5E304B', '#26131E'] },
  { id: 'p50', name: 'Pure Minimalist', colors: ['#FFFFFF', '#F9FAFB', '#9CA3AF', '#111827', '#000000'] },
];

export function rouh50PaletteToPageColors(palette: Rouh50PaletteSpec): PageColors {
  const [bgMain, bgSecondary, , accentPrimary, textPrimary] = palette.colors;
  const isDark = relativeLuminance(bgMain) < 0.25;
  return {
    mode: isDark ? 'dark' : 'light',
    background: bgMain,
    surface: bgMain === '#FFFFFF' ? '#FFFFFF' : bgSecondary,
    text: textPrimary,
    mutedText: mixHex(textPrimary, bgMain, 0.3),
    accent: accentPrimary,
    accentText: pickAccessibleText(accentPrimary, '#FFFFFF', '#111111'),
    border: mixHex(textPrimary, bgMain, 0.85),
  };
}

export function applyRouh50Palette(config: PageConfig, paletteId: string): PageConfig {
  const palette = ROUH_50_PALETTES.find((p) => p.id === paletteId);
  if (!palette) return config;

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.removeAttribute('data-theme');
    root.style.setProperty('--bg-main', palette.colors[0]);
    root.style.setProperty('--bg-secondary', palette.colors[1]);
    root.style.setProperty(
      '--bg-card',
      palette.colors[0] === '#FFFFFF' ? '#FFFFFF' : palette.colors[1]
    );
    root.style.setProperty('--accent-secondary', palette.colors[2]);
    root.style.setProperty('--accent-primary', palette.colors[3]);
    root.style.setProperty('--text-primary', palette.colors[4]);
    root.style.setProperty('--text-secondary', `${palette.colors[4]}B3`);
    root.style.setProperty('--border-color', `${palette.colors[4]}26`);
    try {
      localStorage.setItem('rouh_active_palette', paletteId);
    } catch {
      // ignore storage errors
    }
  }

  return applyColorPaletteToConfig(
    config,
    palette.id,
    rouh50PaletteToPageColors(palette)
  );
}

// ============================================================================
// 1. DaisyUI 35 Official Themes (saadeghi/daisyui)
// ============================================================================
export interface LibraryThemePreset {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  colors: PageColors;
}

export const DAISYUI_THEMES: LibraryThemePreset[] = [
  {
    id: 'daisyui-light',
    slug: 'light',
    nameAr: 'لايت القياسي (Light)',
    nameEn: 'Light',
    colors: { mode: 'light', background: '#FFFFFF', surface: '#FFFFFF', text: '#1F2937', mutedText: '#6B7280', accent: '#570DF8', accentText: '#FFFFFF', border: '#E5E7EB' },
  },
  {
    id: 'daisyui-dark',
    slug: 'dark',
    nameAr: 'دارك القياسي (Dark)',
    nameEn: 'Dark',
    colors: { mode: 'dark', background: '#1D232A', surface: '#2A323C', text: '#A6ADBB', mutedText: '#748094', accent: '#661AE6', accentText: '#FFFFFF', border: '#38414E' },
  },
  {
    id: 'daisyui-cupcake',
    slug: 'cupcake',
    nameAr: 'كب كيك باستيل (Cupcake)',
    nameEn: 'Cupcake',
    colors: { mode: 'light', background: '#FAF7F5', surface: '#FFFFFF', text: '#291334', mutedText: '#6D5A78', accent: '#65C3C8', accentText: '#143336', border: '#E7E2DF' },
  },
  {
    id: 'daisyui-bumblebee',
    slug: 'bumblebee',
    nameAr: 'عسل ونحل (Bumblebee)',
    nameEn: 'Bumblebee',
    colors: { mode: 'light', background: '#FFFFFF', surface: '#F9FAFB', text: '#18181B', mutedText: '#52525B', accent: '#E0A82E', accentText: '#18181B', border: '#E4E4E7' },
  },
  {
    id: 'daisyui-emerald',
    slug: 'emerald',
    nameAr: 'زمرد نقي (Emerald)',
    nameEn: 'Emerald',
    colors: { mode: 'light', background: '#FFFFFF', surface: '#F3F4F6', text: '#333C4D', mutedText: '#667085', accent: '#66CC8A', accentText: '#143120', border: '#E5E7EB' },
  },
  {
    id: 'daisyui-corporate',
    slug: 'corporate',
    nameAr: 'مؤسسي أنيق (Corporate)',
    nameEn: 'Corporate',
    colors: { mode: 'light', background: '#FFFFFF', surface: '#F8FAFC', text: '#181A2A', mutedText: '#64748B', accent: '#4B6BFB', accentText: '#FFFFFF', border: '#E2E8F0' },
  },
  {
    id: 'daisyui-synthwave',
    slug: 'synthwave',
    nameAr: 'سينث ويف نيون (Synthwave)',
    nameEn: 'Synthwave',
    colors: { mode: 'dark', background: '#1A103C', surface: '#241752', text: '#F9F7FD', mutedText: '#B8A9E6', accent: '#E779C1', accentText: '#1A103C', border: '#352375' },
  },
  {
    id: 'daisyui-retro',
    slug: 'retro',
    nameAr: 'كلاسيك ريترو (Retro)',
    nameEn: 'Retro',
    colors: { mode: 'light', background: '#ECE3CA', surface: '#F4EFE0', text: '#282425', mutedText: '#5C5355', accent: '#EF9995', accentText: '#282425', border: '#D6C79C' },
  },
  {
    id: 'daisyui-cyberpunk',
    slug: 'cyberpunk',
    nameAr: 'سايبربانك (Cyberpunk)',
    nameEn: 'Cyberpunk',
    colors: { mode: 'light', background: '#FFEE00', surface: '#FFF566', text: '#000000', mutedText: '#262626', accent: '#FF7598', accentText: '#000000', border: '#CCB800' },
  },
  {
    id: 'daisyui-valentine',
    slug: 'valentine',
    nameAr: 'وردي رومانسي (Valentine)',
    nameEn: 'Valentine',
    colors: { mode: 'light', background: '#F0D6E8', surface: '#FAF0F7', text: '#632C3B', mutedText: '#8F4D5F', accent: '#E96D7B', accentText: '#FFFFFF', border: '#D9B0CE' },
  },
  {
    id: 'daisyui-halloween',
    slug: 'halloween',
    nameAr: 'نار وليل (Halloween)',
    nameEn: 'Halloween',
    colors: { mode: 'dark', background: '#212121', surface: '#2B2B2B', text: '#F8F8F2', mutedText: '#A3A3A3', accent: '#F28C18', accentText: '#1A1104', border: '#3D3D3D' },
  },
  {
    id: 'daisyui-garden',
    slug: 'garden',
    nameAr: 'حديقة طبيعية (Garden)',
    nameEn: 'Garden',
    colors: { mode: 'light', background: '#E9E7E7', surface: '#F5F4F4', text: '#100F0F', mutedText: '#4D4949', accent: '#5C7F67', accentText: '#FFFFFF', border: '#CFCACA' },
  },
  {
    id: 'daisyui-forest',
    slug: 'forest',
    nameAr: 'غابة داكنة (Forest)',
    nameEn: 'Forest',
    colors: { mode: 'dark', background: '#171212', surface: '#211A1A', text: '#E8E3E3', mutedText: '#9E9393', accent: '#1EB854', accentText: '#06210F', border: '#2E2424' },
  },
  {
    id: 'daisyui-aqua',
    slug: 'aqua',
    nameAr: 'بحر وأكوا (Aqua)',
    nameEn: 'Aqua',
    colors: { mode: 'dark', background: '#345DA7', surface: '#3E6EC2', text: '#FFFFFF', mutedText: '#D1E0FF', accent: '#09ECF3', accentText: '#082E33', border: '#4D7FD6' },
  },
  {
    id: 'daisyui-lofi',
    slug: 'lofi',
    nameAr: 'لو-فاي أبيض وأسود (Lo-Fi)',
    nameEn: 'Lo-Fi',
    colors: { mode: 'light', background: '#FFFFFF', surface: '#F5F5F5', text: '#0D0D0D', mutedText: '#595959', accent: '#0D0D0D', accentText: '#FFFFFF', border: '#E6E6E6' },
  },
  {
    id: 'daisyui-pastel',
    slug: 'pastel',
    nameAr: 'باستيل ناعم (Pastel)',
    nameEn: 'Pastel',
    colors: { mode: 'light', background: '#FFFFFF', surface: '#F9FAFB', text: '#374151', mutedText: '#6B7280', accent: '#D1C1D7', accentText: '#2A1D33', border: '#F3F4F6' },
  },
  {
    id: 'daisyui-fantasy',
    slug: 'fantasy',
    nameAr: 'خيال أرجواني (Fantasy)',
    nameEn: 'Fantasy',
    colors: { mode: 'light', background: '#FFFFFF', surface: '#F3F4F6', text: '#1F2937', mutedText: '#6B7280', accent: '#6E0B75', accentText: '#FFFFFF', border: '#E5E7EB' },
  },
  {
    id: 'daisyui-wireframe',
    slug: 'wireframe',
    nameAr: 'تخطيط هندسي (Wireframe)',
    nameEn: 'Wireframe',
    colors: { mode: 'light', background: '#FFFFFF', surface: '#F5F5F5', text: '#000000', mutedText: '#525252', accent: '#B8B8B8', accentText: '#000000', border: '#000000' },
  },
  {
    id: 'daisyui-black',
    slug: 'black',
    nameAr: 'أسود قاتم OLED (Black)',
    nameEn: 'Black',
    colors: { mode: 'dark', background: '#000000', surface: '#141414', text: '#FFFFFF', mutedText: '#A3A3A3', accent: '#373737', accentText: '#FFFFFF', border: '#262626' },
  },
  {
    id: 'daisyui-luxury',
    slug: 'luxury',
    nameAr: 'فخامة ذهبية (Luxury)',
    nameEn: 'Luxury',
    colors: { mode: 'dark', background: '#09090B', surface: '#171618', text: '#DCA54C', mutedText: '#A88751', accent: '#FFFFFF', accentText: '#09090B', border: '#2E2820' },
  },
  {
    id: 'daisyui-dracula',
    slug: 'dracula',
    nameAr: 'دراكولا الليلي (Dracula)',
    nameEn: 'Dracula',
    colors: { mode: 'dark', background: '#282A36', surface: '#343746', text: '#F8F8F2', mutedText: '#BD93F9', accent: '#FF79C6', accentText: '#1D1E26', border: '#44475A' },
  },
  {
    id: 'daisyui-cmyk',
    slug: 'cmyk',
    nameAr: 'طباعة فنية (CMYK)',
    nameEn: 'CMYK',
    colors: { mode: 'light', background: '#FFFFFF', surface: '#F5F5F5', text: '#1A1A1A', mutedText: '#595959', accent: '#45AEEE', accentText: '#072233', border: '#E0E0E0' },
  },
  {
    id: 'daisyui-autumn',
    slug: 'autumn',
    nameAr: 'دفء الخريف (Autumn)',
    nameEn: 'Autumn',
    colors: { mode: 'light', background: '#F1F1F1', surface: '#FFFFFF', text: '#261B14', mutedText: '#634B3D', accent: '#8C0327', accentText: '#FFFFFF', border: '#D4D4D4' },
  },
  {
    id: 'daisyui-business',
    slug: 'business',
    nameAr: 'أعمال رسمي (Business)',
    nameEn: 'Business',
    colors: { mode: 'dark', background: '#202020', surface: '#2A2A2A', text: '#E5E7EB', mutedText: '#9CA3AF', accent: '#1C4E80', accentText: '#FFFFFF', border: '#3A3A3A' },
  },
  {
    id: 'daisyui-acid',
    slug: 'acid',
    nameAr: 'نيون جريء (Acid)',
    nameEn: 'Acid',
    colors: { mode: 'light', background: '#FAFAFA', surface: '#F0F0F0', text: '#141414', mutedText: '#525252', accent: '#FF00F4', accentText: '#FFFFFF', border: '#E5E5E5' },
  },
  {
    id: 'daisyui-lemonade',
    slug: 'lemonade',
    nameAr: 'ليموناضة منعشة (Lemonade)',
    nameEn: 'Lemonade',
    colors: { mode: 'light', background: '#FFFFFF', surface: '#F8FAFC', text: '#1E293B', mutedText: '#64748B', accent: '#519903', accentText: '#FFFFFF', border: '#E2E8F0' },
  },
  {
    id: 'daisyui-night',
    slug: 'night',
    nameAr: 'ليلي سماوي (Night)',
    nameEn: 'Night',
    colors: { mode: 'dark', background: '#0F172A', surface: '#1E293B', text: '#F8FAFC', mutedText: '#94A3B8', accent: '#38BDF8', accentText: '#0B1120', border: '#334155' },
  },
  {
    id: 'daisyui-coffee',
    slug: 'coffee',
    nameAr: 'قهوة محمصة (Coffee)',
    nameEn: 'Coffee',
    colors: { mode: 'dark', background: '#20161F', surface: '#2B1E2A', text: '#C59F60', mutedText: '#9C7D4C', accent: '#DB924B', accentText: '#171016', border: '#3B2939' },
  },
  {
    id: 'daisyui-winter',
    slug: 'winter',
    nameAr: 'شتاء جليدي (Winter)',
    nameEn: 'Winter',
    colors: { mode: 'light', background: '#FFFFFF', surface: '#F1F5F9', text: '#0F172A', mutedText: '#475569', accent: '#047AFF', accentText: '#FFFFFF', border: '#E2E8F0' },
  },
  {
    id: 'daisyui-dim',
    slug: 'dim',
    nameAr: 'إضاءة خافتة (Dim)',
    nameEn: 'Dim',
    colors: { mode: 'dark', background: '#2A303C', surface: '#323947', text: '#A6ADBB', mutedText: '#7C8494', accent: '#9FE88D', accentText: '#142610', border: '#3E4656' },
  },
  {
    id: 'daisyui-nord',
    slug: 'nord',
    nameAr: 'نورد الإسكندنافي (Nord)',
    nameEn: 'Nord',
    colors: { mode: 'light', background: '#ECEFF4', surface: '#FFFFFF', text: '#2E3440', mutedText: '#4C566A', accent: '#5E81AC', accentText: '#FFFFFF', border: '#D8DEE9' },
  },
  {
    id: 'daisyui-sunset',
    slug: 'sunset',
    nameAr: 'غروب دافئ (Sunset)',
    nameEn: 'Sunset',
    colors: { mode: 'dark', background: '#121C22', surface: '#19262E', text: '#B3C5EF', mutedText: '#7A8BA8', accent: '#FF865B', accentText: '#121C22', border: '#243642' },
  },
  {
    id: 'daisyui-caramellatte',
    slug: 'caramellatte',
    nameAr: 'كراميل لاتيه (Caramel Latte)',
    nameEn: 'Caramellatte',
    colors: { mode: 'light', background: '#FFF7ED', surface: '#F7E7D5', text: '#422006', mutedText: '#7C4A21', accent: '#B45309', accentText: '#FFFFFF', border: '#E8D0B8' },
  },
  {
    id: 'daisyui-abyss',
    slug: 'abyss',
    nameAr: 'أعماق المحيط (Abyss)',
    nameEn: 'Abyss',
    colors: { mode: 'dark', background: '#071B22', surface: '#0E2933', text: '#E6FAFC', mutedText: '#8CC4CC', accent: '#BDFF00', accentText: '#0B1E00', border: '#1B424F' },
  },
  {
    id: 'daisyui-silk',
    slug: 'silk',
    nameAr: 'حرير ناعم (Silk)',
    nameEn: 'Silk',
    colors: { mode: 'light', background: '#F8F7F4', surface: '#EFECE6', text: '#1C1C1C', mutedText: '#66635E', accent: '#1C1C1C', accentText: '#FFFFFF', border: '#DFDBD2' },
  },
];

export const ROUH_35_FULL_THEMES: LibraryThemePreset[] = [
  ...DAISYUI_THEMES.slice(0, 32),
  {
    id: 'aswan-clay',
    slug: 'aswan-clay',
    nameAr: 'طين أسوان (Aswan Clay)',
    nameEn: 'Aswan Clay',
    colors: { mode: 'light', background: '#FAF6F0', surface: '#FFFFFF', text: '#2B2118', mutedText: '#6F5E4E', accent: '#B55233', accentText: '#FFFFFF', border: '#E5D9C8' },
  },
  {
    id: 'nubian-soul',
    slug: 'nubian-soul',
    nameAr: 'روح النوبة (Nubian Soul)',
    nameEn: 'Nubian Soul',
    colors: { mode: 'light', background: '#F3F6FA', surface: '#FFFFFF', text: '#102542', mutedText: '#486581', accent: '#1D4ED8', accentText: '#FFFFFF', border: '#D0DDF0' },
  },
  {
    id: 'siwa-salt',
    slug: 'siwa-salt',
    nameAr: 'ملح سيوة (Siwa Salt)',
    nameEn: 'Siwa Salt',
    colors: { mode: 'light', background: '#F4F6F1', surface: '#FFFFFF', text: '#1F2E1D', mutedText: '#536650', accent: '#4A7C59', accentText: '#FFFFFF', border: '#D4DFCE' },
  },
];

export function applyRouh35Theme(config: PageConfig, themeSlugOrId: string): PageConfig {
  const found =
    ROUH_35_FULL_THEMES.find((t) => t.slug === themeSlugOrId || t.id === themeSlugOrId) ||
    DAISYUI_THEMES.find((t) => t.slug === themeSlugOrId || t.id === themeSlugOrId);
  if (!found) return config;

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-theme', found.slug);
    root.style.removeProperty('--bg-main');
    root.style.removeProperty('--bg-secondary');
    root.style.removeProperty('--bg-card');
    root.style.removeProperty('--accent-secondary');
    root.style.removeProperty('--accent-primary');
    root.style.removeProperty('--text-primary');
    root.style.removeProperty('--text-secondary');
    root.style.removeProperty('--border-color');
  }

  return applyColorPaletteToConfig(config, found.slug, found.colors);
}

// ============================================================================
// 2. Catppuccin (catppuccin/catppuccin) — 4 Flavors x 14 Accents
// ============================================================================
export const CATPPUCCIN_FLAVORS: {
  id: FlavorName;
  nameAr: string;
  nameEn: string;
  mode: 'light' | 'dark';
}[] = [
  { id: 'latte', nameAr: 'لاتيه (نهاري دافئ)', nameEn: 'Latte (Light)', mode: 'light' },
  { id: 'frappe', nameAr: 'فرابيه (داكن هادئ)', nameEn: 'Frappé (Muted Dark)', mode: 'dark' },
  { id: 'macchiato', nameAr: 'ماكياتو (ليلي متوسط)', nameEn: 'Macchiato (Deep Dark)', mode: 'dark' },
  { id: 'mocha', nameAr: 'موكا (ليلي غني)', nameEn: 'Mocha (Rich Dark)', mode: 'dark' },
];

export const CATPPUCCIN_ACCENTS: { id: AccentName; nameAr: string; nameEn: string }[] = [
  { id: 'mauve', nameAr: 'بنفسجي ناعم', nameEn: 'Mauve' },
  { id: 'peach', nameAr: 'خوخي', nameEn: 'Peach' },
  { id: 'lavender', nameAr: 'لافندر', nameEn: 'Lavender' },
  { id: 'blue', nameAr: 'أزرق', nameEn: 'Blue' },
  { id: 'sapphire', nameAr: 'ياقوتي', nameEn: 'Sapphire' },
  { id: 'teal', nameAr: 'فيروزي', nameEn: 'Teal' },
  { id: 'green', nameAr: 'أخضر', nameEn: 'Green' },
  { id: 'yellow', nameAr: 'ذهبي فاتح', nameEn: 'Yellow' },
  { id: 'flamingo', nameAr: 'فلامنجو', nameEn: 'Flamingo' },
  { id: 'rosewater', nameAr: 'ماء الورد', nameEn: 'Rosewater' },
  { id: 'pink', nameAr: 'وردي', nameEn: 'Pink' },
  { id: 'red', nameAr: 'أحمر', nameEn: 'Red' },
  { id: 'maroon', nameAr: 'عنابي', nameEn: 'Maroon' },
  { id: 'sky', nameAr: 'سماوي', nameEn: 'Sky' },
];

export function buildCatppuccinColors(flavorId: FlavorName, accentId: AccentName): PageColors {
  const flavor = flavors[flavorId];
  const accentHex = flavor.colors[accentId].hex;
  const textHex = flavor.colors.text.hex;
  const crustHex = flavor.colors.crust.hex;
  return {
    mode: flavor.dark ? 'dark' : 'light',
    background: flavor.colors.base.hex,
    surface: flavor.colors.surface0.hex,
    text: textHex,
    mutedText: flavor.colors.subtext0.hex,
    accent: accentHex,
    accentText: pickAccessibleText(accentHex, flavor.dark ? textHex : '#FFFFFF', crustHex),
    border: flavor.colors.surface1.hex,
  };
}

// ============================================================================
// 3. Radix UI Colors (radix-ui/colors) — 30 Scales (Light & Dark, WCAG Safe)
// ============================================================================
export type RadixNeutralName = 'gray' | 'mauve' | 'slate' | 'sage' | 'olive' | 'sand';

export interface RadixScaleSpec {
  id: string;
  nameAr: string;
  nameEn: string;
  neutral: RadixNeutralName;
}

export const RADIX_SCALES: RadixScaleSpec[] = [
  // Neutrals (5 + olive = 6)
  { id: 'gray', nameAr: 'رمادي قياسي', nameEn: 'Gray', neutral: 'gray' },
  { id: 'mauve', nameAr: 'رمادي بنفسجي', nameEn: 'Mauve', neutral: 'mauve' },
  { id: 'slate', nameAr: 'سليت هندسي', nameEn: 'Slate', neutral: 'slate' },
  { id: 'sage', nameAr: 'مريمية هادئ', nameEn: 'Sage', neutral: 'sage' },
  { id: 'olive', nameAr: 'زيتوني', nameEn: 'Olive', neutral: 'olive' },
  { id: 'sand', nameAr: 'رملي دافئ', nameEn: 'Sand', neutral: 'sand' },
  // 24 Color Scales (30 total)
  { id: 'bronze', nameAr: 'برونزي', nameEn: 'Bronze', neutral: 'sand' },
  { id: 'gold', nameAr: 'ذهبي', nameEn: 'Gold', neutral: 'sand' },
  { id: 'brown', nameAr: 'بني خشبي', nameEn: 'Brown', neutral: 'sand' },
  { id: 'orange', nameAr: 'برتقالي', nameEn: 'Orange', neutral: 'sand' },
  { id: 'amber', nameAr: 'كهرماني', nameEn: 'Amber', neutral: 'sand' },
  { id: 'yellow', nameAr: 'أصفر مشرق', nameEn: 'Yellow', neutral: 'sand' },
  { id: 'tomato', nameAr: 'تيراكوتا مشرق', nameEn: 'Tomato', neutral: 'sand' },
  { id: 'red', nameAr: 'أحمر', nameEn: 'Red', neutral: 'mauve' },
  { id: 'ruby', nameAr: 'ياقوتي أحمر', nameEn: 'Ruby', neutral: 'mauve' },
  { id: 'crimson', nameAr: 'قرمزي', nameEn: 'Crimson', neutral: 'mauve' },
  { id: 'pink', nameAr: 'وردي', nameEn: 'Pink', neutral: 'mauve' },
  { id: 'plum', nameAr: 'برقوقي', nameEn: 'Plum', neutral: 'mauve' },
  { id: 'purple', nameAr: 'أرجواني', nameEn: 'Purple', neutral: 'mauve' },
  { id: 'violet', nameAr: 'بنفسجي', nameEn: 'Violet', neutral: 'mauve' },
  { id: 'iris', nameAr: 'سوسني (Iris)', nameEn: 'Iris', neutral: 'slate' },
  { id: 'indigo', nameAr: 'نيلي عميق', nameEn: 'Indigo', neutral: 'slate' },
  { id: 'blue', nameAr: 'أزرق قياسي', nameEn: 'Blue', neutral: 'slate' },
  { id: 'sky', nameAr: 'سماوي', nameEn: 'Sky', neutral: 'slate' },
  { id: 'cyan', nameAr: 'سيان', nameEn: 'Cyan', neutral: 'slate' },
  { id: 'teal', nameAr: 'تركواز', nameEn: 'Teal', neutral: 'sage' },
  { id: 'mint', nameAr: 'نعناعي', nameEn: 'Mint', neutral: 'sage' },
  { id: 'jade', nameAr: 'يشم (Jade)', nameEn: 'Jade', neutral: 'sage' },
  { id: 'green', nameAr: 'أخضر', nameEn: 'Green', neutral: 'sage' },
  { id: 'grass', nameAr: 'عشبي', nameEn: 'Grass', neutral: 'olive' },
];

export function buildRadixColors(scaleId: string, mode: 'light' | 'dark'): PageColors {
  const spec = RADIX_SCALES.find((s) => s.id === scaleId) || RADIX_SCALES[0];
  const accentKey = mode === 'dark' ? `${spec.id}Dark` : spec.id;
  const neutralKey = mode === 'dark' ? `${spec.neutral}Dark` : spec.neutral;

  const paletteMap = radix as unknown as Record<string, Record<string, string>>;
  const accentObj = paletteMap[accentKey] || paletteMap.indigo;
  const neutralObj = paletteMap[neutralKey] || paletteMap.slate;

  const step = (obj: Record<string, string>, baseName: string, num: number) =>
    obj[`${baseName}${num}`] || '#111111';

  const background = step(neutralObj, spec.neutral, 1);
  const surface = step(neutralObj, spec.neutral, 2);
  const border = step(neutralObj, spec.neutral, 6);
  const mutedText = step(neutralObj, spec.neutral, 11);
  const text = step(neutralObj, spec.neutral, 12);
  const accent = step(accentObj, spec.id, 9);

  return {
    mode,
    background,
    surface,
    text,
    mutedText,
    accent,
    accentText: pickAccessibleText(accent, '#FFFFFF', '#111111'),
    border,
  };
}

// ============================================================================
// 4. Tweakcn (jnsahaj/tweakcn) — Shadcn UI Theme Generator Presets
// ============================================================================
export interface TweakcnThemeSpec {
  id: string;
  nameAr: string;
  nameEn: string;
  light: PageColors;
  dark: PageColors;
}

export const TWEAKCN_THEMES: TweakcnThemeSpec[] = [
  {
    id: 'modern-minimal',
    nameAr: 'مودرن مينيمال (Modern Minimal)',
    nameEn: 'Modern Minimal',
    light: { mode: 'light', background: '#FFFFFF', surface: '#F9FAFB', text: '#111827', mutedText: '#6B7280', accent: '#3B82F6', accentText: '#FFFFFF', border: '#E5E7EB' },
    dark: { mode: 'dark', background: '#111827', surface: '#1F2937', text: '#F9FAFB', mutedText: '#9CA3AF', accent: '#60A5FA', accentText: '#0B1120', border: '#374151' },
  },
  {
    id: 'claude-warm',
    nameAr: 'كلود الورقي الدافئ (Claude)',
    nameEn: 'Claude Editorial',
    light: { mode: 'light', background: '#FAF9F5', surface: '#F4F2EC', text: '#3D3929', mutedText: '#726C58', accent: '#C96442', accentText: '#FFFFFF', border: '#E6E2D6' },
    dark: { mode: 'dark', background: '#262624', surface: '#30302D', text: '#ECEAE2', mutedText: '#A8A394', accent: '#D97757', accentText: '#1F140E', border: '#3E3E3A' },
  },
  {
    id: 'vercel-mono',
    nameAr: 'فيرسل الأحادي (Vercel)',
    nameEn: 'Vercel Monochrome',
    light: { mode: 'light', background: '#FFFFFF', surface: '#FAFAFA', text: '#0A0A0A', mutedText: '#666666', accent: '#000000', accentText: '#FFFFFF', border: '#EAEAEA' },
    dark: { mode: 'dark', background: '#000000', surface: '#0A0A0A', text: '#EDEDED', mutedText: '#A1A1A1', accent: '#FFFFFF', accentText: '#000000', border: '#262626' },
  },
  {
    id: 't3-chat',
    nameAr: 'تي ثري أرجواني (T3 Chat)',
    nameEn: 'T3 Chat',
    light: { mode: 'light', background: '#FAF5FA', surface: '#F4EAF5', text: '#351C3B', mutedText: '#6E4B78', accent: '#A84370', accentText: '#FFFFFF', border: '#E6D3E8' },
    dark: { mode: 'dark', background: '#1B141E', surface: '#261D2B', text: '#F4EBF5', mutedText: '#B79EC0', accent: '#C25989', accentText: '#FFFFFF', border: '#382B3E' },
  },
  {
    id: 'supabase-emerald',
    nameAr: 'سوبابيس الزمردي (Supabase)',
    nameEn: 'Supabase Emerald',
    light: { mode: 'light', background: '#FCFCFC', surface: '#F4F4F5', text: '#171717', mutedText: '#52525B', accent: '#3ECF8E', accentText: '#0A291C', border: '#E4E4E7' },
    dark: { mode: 'dark', background: '#121212', surface: '#171717', text: '#EDEDED', mutedText: '#9CA3AF', accent: '#3ECF8E', accentText: '#0A291C', border: '#2E2E2E' },
  },
  {
    id: 'amber-minimal',
    nameAr: 'كهرمان هادئ (Amber Minimal)',
    nameEn: 'Amber Minimal',
    light: { mode: 'light', background: '#FFFFFF', surface: '#FEFCE8', text: '#262626', mutedText: '#737373', accent: '#D97706', accentText: '#FFFFFF', border: '#E5E5E5' },
    dark: { mode: 'dark', background: '#171717', surface: '#262626', text: '#FAFAFA', mutedText: '#A3A3A3', accent: '#F59E0B', accentText: '#1C1402', border: '#333333' },
  },
  {
    id: 'twitter-x',
    nameAr: 'تويتر الأزرق السماوي (Twitter)',
    nameEn: 'Twitter Blue',
    light: { mode: 'light', background: '#FFFFFF', surface: '#F7F9F9', text: '#0F1419', mutedText: '#536471', accent: '#1D9BF0', accentText: '#FFFFFF', border: '#EFF3F4' },
    dark: { mode: 'dark', background: '#000000', surface: '#16181C', text: '#E7E9EA', mutedText: '#71767B', accent: '#1D9BF0', accentText: '#FFFFFF', border: '#2F3336' },
  },
  {
    id: 'solar-dusk',
    nameAr: 'شفق الشمس (Solar Dusk)',
    nameEn: 'Solar Dusk',
    light: { mode: 'light', background: '#FDFBF7', surface: '#F5EFE6', text: '#4A3B32', mutedText: '#857063', accent: '#B45309', accentText: '#FFFFFF', border: '#E7DACB' },
    dark: { mode: 'dark', background: '#1C1917', surface: '#292524', text: '#F5F5F4', mutedText: '#A8A29E', accent: '#F97316', accentText: '#1C0D03', border: '#44403C' },
  },
  {
    id: 'rose-pine',
    nameAr: 'روز باين (Rosé Pine)',
    nameEn: 'Rosé Pine',
    light: { mode: 'light', background: '#FAF4ED', surface: '#FFFAF3', text: '#575279', mutedText: '#797593', accent: '#D7827E', accentText: '#FFFFFF', border: '#DFDAD9' },
    dark: { mode: 'dark', background: '#191724', surface: '#1F1D2E', text: '#E0DEF4', mutedText: '#908CAA', accent: '#EBBCBA', accentText: '#191724', border: '#26233A' },
  },
  {
    id: 'caffeine',
    nameAr: 'كافيين القهوة (Caffeine)',
    nameEn: 'Caffeine Espresso',
    light: { mode: 'light', background: '#F9F9F9', surface: '#EFEFEF', text: '#202020', mutedText: '#646464', accent: '#644A40', accentText: '#FFFFFF', border: '#D8D8D8' },
    dark: { mode: 'dark', background: '#111111', surface: '#191919', text: '#EEEEEE', mutedText: '#B4B4B4', accent: '#FFE0C2', accentText: '#2A1B12', border: '#2A2A2A' },
  },
  {
    id: 'nature-sage',
    nameAr: 'الطبيعة والمريمية (Nature)',
    nameEn: 'Nature Sage',
    light: { mode: 'light', background: '#F8F9F6', surface: '#EDF2EA', text: '#243022', mutedText: '#556651', accent: '#2E7D32', accentText: '#FFFFFF', border: '#D6E2D1' },
    dark: { mode: 'dark', background: '#131A13', surface: '#1B251B', text: '#E8F0E6', mutedText: '#9EB39B', accent: '#66BB6A', accentText: '#0C1E0E', border: '#2A392A' },
  },
  {
    id: 'cosmic-night',
    nameAr: 'ليلة كونية (Cosmic Night)',
    nameEn: 'Cosmic Night',
    light: { mode: 'light', background: '#F5F5FF', surface: '#EBEBFF', text: '#1E1B4B', mutedText: '#5B5694', accent: '#6366F1', accentText: '#FFFFFF', border: '#DAD9FA' },
    dark: { mode: 'dark', background: '#0F0F1A', surface: '#171728', text: '#E2E2F5', mutedText: '#9898BF', accent: '#818CF8', accentText: '#0F0F1A', border: '#272742' },
  },
  {
    id: 'luxury-gold',
    nameAr: 'فخامة تيرار الذهبي (Luxury Gold)',
    nameEn: 'Shadcn Gold Serif',
    light: { mode: 'light', background: '#FCFAF7', surface: '#F5F0E8', text: '#1C1917', mutedText: '#6B6257', accent: '#A16207', accentText: '#FFFFFF', border: '#E5DCCD' },
    dark: { mode: 'dark', background: '#12100E', surface: '#1C1915', text: '#F5EFE6', mutedText: '#A89E8E', accent: '#D4AF37', accentText: '#12100E', border: '#2F2A22' },
  },
  {
    id: 'graphite',
    nameAr: 'جرافيت معماري (Graphite)',
    nameEn: 'Graphite',
    light: { mode: 'light', background: '#F4F4F5', surface: '#FFFFFF', text: '#18181B', mutedText: '#71717A', accent: '#3F3F46', accentText: '#FFFFFF', border: '#E4E4E7' },
    dark: { mode: 'dark', background: '#18181B', surface: '#27272A', text: '#FAFAFA', mutedText: '#A1A1AA', accent: '#D4D4D8', accentText: '#18181B', border: '#3F3F46' },
  },
  {
    id: 'notebook',
    nameAr: 'دفتر ورق دافئ (Notebook)',
    nameEn: 'Notebook Paper',
    light: { mode: 'light', background: '#FBFBF9', surface: '#F3F2EE', text: '#2C2B28', mutedText: '#716F69', accent: '#5A5852', accentText: '#FFFFFF', border: '#E2E0D8' },
    dark: { mode: 'dark', background: '#1D1D1B', surface: '#262623', text: '#EAE9E4', mutedText: '#9E9C95', accent: '#C8C5BA', accentText: '#1D1D1B', border: '#363632' },
  },
  {
    id: 'doom-64',
    nameAr: 'ريترُو تقني (Doom 64)',
    nameEn: 'Doom 64 Retro',
    light: { mode: 'light', background: '#E4E4E4', surface: '#F2F2F2', text: '#1A1A1A', mutedText: '#525252', accent: '#B91C1C', accentText: '#FFFFFF', border: '#C7C7C7' },
    dark: { mode: 'dark', background: '#181818', surface: '#242424', text: '#EDEDED', mutedText: '#A3A3A3', accent: '#EF4444', accentText: '#FFFFFF', border: '#383838' },
  },
];

export function generateTweakcnCss(colors: PageColors, radiusPx: number): string {
  return `:root {
  --background: ${colors.background};
  --foreground: ${colors.text};
  --card: ${colors.surface};
  --card-foreground: ${colors.text};
  --primary: ${colors.accent};
  --primary-foreground: ${colors.accentText};
  --muted-foreground: ${colors.mutedText};
  --border: ${colors.border};
  --radius: ${(radiusPx / 16).toFixed(3)}rem;
}`;
}

// ============================================================================
// 5. Open Color (yeun/open-color) — 13 Families x 10 Shades = 130 Swatches
// ============================================================================
export type OpenColorFamily =
  | 'gray'
  | 'red'
  | 'pink'
  | 'grape'
  | 'violet'
  | 'indigo'
  | 'blue'
  | 'cyan'
  | 'teal'
  | 'green'
  | 'lime'
  | 'yellow'
  | 'orange';

export const OPEN_COLOR_FAMILIES: {
  id: OpenColorFamily;
  nameAr: string;
  nameEn: string;
}[] = [
  { id: 'gray', nameAr: 'رمادي محايد', nameEn: 'Gray' },
  { id: 'red', nameAr: 'أحمر', nameEn: 'Red' },
  { id: 'pink', nameAr: 'وردي', nameEn: 'Pink' },
  { id: 'grape', nameAr: 'عنبي', nameEn: 'Grape' },
  { id: 'violet', nameAr: 'بنفسجي', nameEn: 'Violet' },
  { id: 'indigo', nameAr: 'نيلي', nameEn: 'Indigo' },
  { id: 'blue', nameAr: 'أزرق', nameEn: 'Blue' },
  { id: 'cyan', nameAr: 'سيان', nameEn: 'Cyan' },
  { id: 'teal', nameAr: 'تيل تركواز', nameEn: 'Teal' },
  { id: 'green', nameAr: 'أخضر', nameEn: 'Green' },
  { id: 'lime', nameAr: 'لايم', nameEn: 'Lime' },
  { id: 'yellow', nameAr: 'أصفر', nameEn: 'Yellow' },
  { id: 'orange', nameAr: 'برتقالي', nameEn: 'Orange' },
];

export const OPEN_COLOR_DATA: Record<OpenColorFamily, string[]> = {
  gray: openColorRaw.gray,
  red: openColorRaw.red,
  pink: openColorRaw.pink,
  grape: openColorRaw.grape,
  violet: openColorRaw.violet,
  indigo: openColorRaw.indigo,
  blue: openColorRaw.blue,
  cyan: openColorRaw.cyan,
  teal: openColorRaw.teal,
  green: openColorRaw.green,
  lime: openColorRaw.lime,
  yellow: openColorRaw.yellow,
  orange: openColorRaw.orange,
};

export function buildOpenColorTheme(
  family: OpenColorFamily,
  mode: 'light' | 'dark',
  shadeIndex = 7
): PageColors {
  const shades = OPEN_COLOR_DATA[family];
  const grays = OPEN_COLOR_DATA.gray;
  const accent = shades[Math.max(0, Math.min(9, shadeIndex))];

  if (mode === 'dark') {
    return {
      mode: 'dark',
      background: grays[9],
      surface: grays[8],
      text: grays[0],
      mutedText: grays[4],
      accent,
      accentText: pickAccessibleText(accent, '#FFFFFF', grays[9]),
      border: grays[7],
    };
  }

  return {
    mode: 'light',
    background: '#FFFFFF',
    surface: grays[0],
    text: grays[9],
    mutedText: grays[6],
    accent,
    accentText: pickAccessibleText(accent, '#FFFFFF', grays[9]),
    border: grays[2],
  };
}

// ============================================================================
// 6. Nice Color Palettes (Jam3/nice-color-palettes) — 1000 Curated Palettes
// ============================================================================
export const NICE_PALETTES_1000: string[][] = nicePalettesRaw as string[][];

export function paletteToPageColors(
  fiveColors: string[],
  mode: 'light' | 'dark',
  accentSlot = 0
): PageColors {
  const safe = fiveColors.map(normalizeHex);
  const byLum = [...safe].sort((a, b) => relativeLuminance(a) - relativeLuminance(b));
  const darkest = byLum[0];
  const lightest = byLum[byLum.length - 1];

  // Pick a vibrant or user-selected accent slot
  const chosenRawAccent = safe[((accentSlot % safe.length) + safe.length) % safe.length];

  if (mode === 'light') {
    // Use lightest swatch if sufficiently light, otherwise softly tint toward #FCFBF8
    const bgLum = relativeLuminance(lightest);
    const background = bgLum >= 0.72 ? lightest : mixHex(lightest, '#FAF8F4', 0.85);
    const surface = mixHex(background, '#FFFFFF', 0.65);

    // Ensure dark readable text (>= 7:1 ideally)
    let text = darkest;
    if (contrastRatio(background, text) < 5.5) {
      text = mixHex(darkest, '#141414', 0.78);
    }
    const mutedText = mixHex(text, background, 0.38);
    const border = mixHex(background, text, 0.14);

    // Ensure accent has visible contrast against background
    let accent = chosenRawAccent;
    if (contrastRatio(background, accent) < 2.1) {
      accent = byLum[1] || mixHex(chosenRawAccent, '#111111', 0.45);
    }
    const accentText = pickAccessibleText(accent, '#FFFFFF', '#111111');

    return {
      mode: 'light',
      background,
      surface,
      text,
      mutedText,
      accent,
      accentText,
      border,
    };
  }

  // Dark mode
  const darkLum = relativeLuminance(darkest);
  const background = darkLum <= 0.08 ? darkest : mixHex(darkest, '#0E0E10', 0.82);
  const surface = mixHex(background, '#FFFFFF', 0.07);

  let text = lightest;
  if (contrastRatio(background, text) < 6.0) {
    text = mixHex(lightest, '#F7F5F0', 0.82);
  }
  const mutedText = mixHex(text, background, 0.36);
  const border = mixHex(background, text, 0.16);

  let accent = chosenRawAccent;
  if (contrastRatio(background, accent) < 2.2) {
    accent = byLum[byLum.length - 2] || mixHex(chosenRawAccent, '#FFFFFF', 0.45);
  }
  const accentText = pickAccessibleText(accent, '#FFFFFF', '#111111');

  return {
    mode: 'dark',
    background,
    surface,
    text,
    mutedText,
    accent,
    accentText,
    border,
  };
}
