import type { SiteConfig, ThemeColors } from "@/lib/config-schema";

export type ThemePresetKey = Exclude<SiteConfig["theme"]["preset"], "custom">;
export type HeadingFontOption = SiteConfig["theme"]["fonts"]["heading"];
export type BodyFontOption = SiteConfig["theme"]["fonts"]["body"];
export type CoverLayoutOption = SiteConfig["theme"]["layout"]["cover"];
export type CoverAnimationOption =
  SiteConfig["theme"]["layout"]["coverAnimation"];
export type HeroLayoutOption = SiteConfig["theme"]["layout"]["hero"];
export type HeroShapeOption = SiteConfig["theme"]["layout"]["heroShape"];
export type HeroDecorationOption =
  SiteConfig["theme"]["layout"]["heroDecoration"];
export type GalleryTransitionOption =
  SiteConfig["theme"]["layout"]["galleryTransition"];
export type BackgroundPatternOption =
  SiteConfig["theme"]["layout"]["backgroundPattern"];

export interface ThemePresetDefinition {
  id: ThemePresetKey;
  name: string;
  description: string;
  isDark?: boolean;
  colors: ThemeColors;
}

export const THEME_PRESETS: ReadonlyArray<ThemePresetDefinition> = [
  {
    id: "botanical-editorial",
    name: "Botanical Editorial",
    description: "Kertas alabaster bersih dengan hijau hutan dalam dan aksen tembaga halus (default).",
    colors: {
      primary: "#1F3A32",
      secondary: "#ECEFE9",
      background: "#F7F8F5",
      text: "#17221E",
      accent: "#9A4729",
    },
  },
  {
    id: "putih-emas",
    name: "Putih & Emas",
    description: "Elegan klasik dengan aksen emas antik.",
    colors: {
      primary: "#856217",
      secondary: "#F5EFE0",
      background: "#FFFFFF",
      text: "#2B2B2B",
      accent: "#735310",
    },
  },
  {
    id: "jawa-sogan",
    name: "Jawa Sogan",
    description: "Krem gading keraton berpadu cokelat kayu sogan hangat.",
    colors: {
      primary: "#633B20",
      secondary: "#EFE4D2",
      background: "#FAF4EA",
      text: "#2C1B12",
      accent: "#73441D",
    },
  },
  {
    id: "emerald-night",
    name: "Midnight Emerald",
    description: "Hijau zamrud malam dengan kilau emas sampanye mewah.",
    isDark: true,
    colors: {
      primary: "#DFBE78",
      secondary: "#1A2D27",
      background: "#12201C",
      text: "#F5EFE4",
      accent: "#E6CA8E",
    },
  },
  {
    id: "noir-champagne",
    name: "Black & Champagne",
    description: "Hitam arang formal ala resepsi malam dengan emas gading.",
    isDark: true,
    colors: {
      primary: "#E0C285",
      secondary: "#231F1D",
      background: "#171514",
      text: "#F7F2EA",
      accent: "#EAD2A0",
    },
  },
  {
    id: "sage-green",
    name: "Sage Green",
    description: "Nuansa hijau natural yang tenang dan modern.",
    colors: {
      primary: "#557057",
      secondary: "#EEF3EE",
      background: "#FAFBF9",
      text: "#263327",
      accent: "#3E5740",
    },
  },
  {
    id: "blush-botanical",
    name: "Gardenia Blush",
    description: "Krem kelopak bunga lembut dengan sentuhan plum mawar.",
    colors: {
      primary: "#7D3B4D",
      secondary: "#F5EAE8",
      background: "#FCF8F7",
      text: "#331F26",
      accent: "#753345",
    },
  },
  {
    id: "dusty-rose",
    name: "Dusty Rose",
    description: "Romantis lembut dengan sentuhan mawar gelap.",
    colors: {
      primary: "#944954",
      secondary: "#F8ECEE",
      background: "#FFFDFD",
      text: "#362528",
      accent: "#7E3944",
    },
  },
  {
    id: "navy-gold",
    name: "Navy & Gold",
    description: "Formal berkelas dengan biru dongker dan emas.",
    colors: {
      primary: "#1F365C",
      secondary: "#EDF1F7",
      background: "#FFFFFF",
      text: "#1B2433",
      accent: "#755512",
    },
  },
  {
    id: "terracotta",
    name: "Terracotta",
    description: "Hangat, intim, dan bernuansa bumi.",
    colors: {
      primary: "#9A4D30",
      secondary: "#F6ECE6",
      background: "#FFFDFB",
      text: "#33251F",
      accent: "#823D23",
    },
  },
  {
    id: "islami-zamrud",
    name: "Islami Zamrud",
    description: "Krem gading hangat dengan hijau zamrud dan emas antik.",
    colors: {
      primary: "#1B4332",
      secondary: "#F3EFE4",
      background: "#FAF6EE",
      text: "#1E2420",
      accent: "#8C6223",
    },
  },
  {
    id: "minimalis-monokrom",
    name: "Monokrom Editorial",
    description: "Putih bersih dan arang hangat untuk fokus foto prewedding.",
    colors: {
      primary: "#1C1917",
      secondary: "#F4F2EE",
      background: "#FFFFFF",
      text: "#1C1917",
      accent: "#57534E",
    },
  },
];

export type TemplateBundleId =
  | "amplop-klasik"
  | "jawa-sogan-klasik"
  | "midnight-emerald"
  | "noir-ballroom"
  | "majalah-editorial"
  | "taman-sage"
  | "gardenia-romantis"
  | "royal-navy"
  | "islami-zamrud"
  | "minimalis-monokrom";

export interface TemplateBundleDefinition {
  id: TemplateBundleId;
  name: string;
  category: string;
  tagline: string;
  theme: SiteConfig["theme"];
}

function getPresetColors(id: ThemePresetKey): ThemeColors {
  const found = THEME_PRESETS.find((item) => item.id === id);
  return found ? { ...found.colors } : { ...THEME_PRESETS[0].colors };
}

export const TEMPLATE_BUNDLES: ReadonlyArray<TemplateBundleDefinition> = [
  {
    id: "amplop-klasik",
    name: "Amplop Segel Klasik",
    category: "Kartu Cetak",
    tagline: "Sampul amplop lipat dengan segel inisial dan tekstur kertas linen.",
    theme: {
      preset: "putih-emas",
      colors: getPresetColors("putih-emas"),
      fonts: {
        heading: "Playfair Display",
        body: "Inter",
      },
      layout: {
        cover: "wax-envelope",
        coverAnimation: "envelope-unfold",
        hero: "full-photo",
        heroShape: "arch",
        heroDecoration: "double-frame",
        galleryTransition: "curtain",
        backgroundPattern: "paper-linen",
        ambientMotion: true,
      },
      ornaments: true,
    },
  },
  {
    id: "jawa-sogan-klasik",
    name: "Jawa Sogan",
    category: "Adat Nusantara",
    tagline: "Nuansa sogan keraton, siluet gunungan, dan bukaan belah pintu.",
    theme: {
      preset: "jawa-sogan",
      colors: getPresetColors("jawa-sogan"),
      fonts: {
        heading: "Cormorant Garamond",
        body: "Lora",
      },
      layout: {
        cover: "framed",
        coverAnimation: "split-gate",
        hero: "centered",
        heroShape: "oval",
        heroDecoration: "double-frame",
        galleryTransition: "ken-burns",
        backgroundPattern: "gunungan-sogan",
        ambientMotion: true,
      },
      ornaments: true,
    },
  },
  {
    id: "midnight-emerald",
    name: "Midnight Emerald",
    category: "Malam Mewah",
    tagline: "Latar hijau zamrud gelap dengan garis Art Deco emas sampanye.",
    theme: {
      preset: "emerald-night",
      colors: getPresetColors("emerald-night"),
      fonts: {
        heading: "Cinzel",
        body: "Nunito Sans",
      },
      layout: {
        cover: "arch-photo",
        coverAnimation: "split-gate",
        hero: "full-photo",
        heroShape: "arch",
        heroDecoration: "double-frame",
        galleryTransition: "ken-burns",
        backgroundPattern: "art-deco-gold",
        ambientMotion: true,
      },
      ornaments: true,
    },
  },
  {
    id: "noir-ballroom",
    name: "Black Champagne",
    category: "Malam Mewah",
    tagline: "Latar hitam arang elegan dengan sampul foto penuh & bintang halus.",
    theme: {
      preset: "noir-champagne",
      colors: getPresetColors("noir-champagne"),
      fonts: {
        heading: "DM Serif Display",
        body: "Plus Jakarta Sans",
      },
      layout: {
        cover: "full-bleed",
        coverAnimation: "curtain-lift",
        hero: "full-photo",
        heroShape: "rounded",
        heroDecoration: "soft-glow",
        galleryTransition: "card-depth",
        backgroundPattern: "celestial-dots",
        ambientMotion: true,
      },
      ornaments: true,
    },
  },
  {
    id: "majalah-editorial",
    name: "Editorial Majalah",
    category: "Modern Bersih",
    tagline: "Tata letak asimetris rata kiri dengan bukaan buku 3D modern.",
    theme: {
      preset: "terracotta",
      colors: getPresetColors("terracotta"),
      fonts: {
        heading: "DM Serif Display",
        body: "Plus Jakarta Sans",
      },
      layout: {
        cover: "editorial-magazine",
        coverAnimation: "book-flip",
        hero: "split",
        heroShape: "square",
        heroDecoration: "soft-glow",
        galleryTransition: "flip-3d",
        backgroundPattern: "editorial-frame",
        ambientMotion: true,
      },
      ornaments: false,
    },
  },
  {
    id: "taman-sage",
    name: "Taman Botani",
    category: "Floral & Alam",
    tagline: "Hijau sage segar dengan bunga mekar, kelopak jatuh, dan buku 3D.",
    theme: {
      preset: "sage-green",
      colors: getPresetColors("sage-green"),
      fonts: {
        heading: "Lora",
        body: "Source Sans 3",
      },
      layout: {
        cover: "arch-photo",
        coverAnimation: "book-flip",
        hero: "full-photo",
        heroShape: "arch",
        heroDecoration: "floral-corner",
        galleryTransition: "ken-burns",
        backgroundPattern: "botanical-corners",
        ambientMotion: true,
      },
      ornaments: true,
    },
  },
  {
    id: "gardenia-romantis",
    name: "Gardenia Blush",
    category: "Floral & Alam",
    tagline: "Amplop segel krem mawar pucat dengan lengkung kubah lembut.",
    theme: {
      preset: "blush-botanical",
      colors: getPresetColors("blush-botanical"),
      fonts: {
        heading: "Cormorant Garamond",
        body: "Lato",
      },
      layout: {
        cover: "wax-envelope",
        coverAnimation: "envelope-unfold",
        hero: "centered",
        heroShape: "oval",
        heroDecoration: "floral-corner",
        galleryTransition: "fade",
        backgroundPattern: "layered-arch",
        ambientMotion: true,
      },
      ornaments: true,
    },
  },
  {
    id: "royal-navy",
    name: "Royal Navy",
    category: "Formal Klasik",
    tagline: "Biru dongker formal berbingkai ganda dengan bukaan belah pintu.",
    theme: {
      preset: "navy-gold",
      colors: getPresetColors("navy-gold"),
      fonts: {
        heading: "Playfair Display",
        body: "Plus Jakarta Sans",
      },
      layout: {
        cover: "framed",
        coverAnimation: "split-gate",
        hero: "full-photo",
        heroShape: "rounded",
        heroDecoration: "double-frame",
        galleryTransition: "curtain",
        backgroundPattern: "kawung-classic",
        ambientMotion: true,
      },
      ornaments: true,
    },
  },
  {
    id: "islami-zamrud",
    name: "Islami Zamrud",
    category: "Islami",
    tagline: "Kubah mihrab gading, aksen hijau zamrud, dan kilau emas antik.",
    theme: {
      preset: "islami-zamrud",
      colors: getPresetColors("islami-zamrud"),
      fonts: {
        heading: "Cormorant Garamond",
        body: "Lora",
      },
      layout: {
        cover: "arch-photo",
        coverAnimation: "split-gate",
        hero: "centered",
        heroShape: "arch",
        heroDecoration: "double-frame",
        galleryTransition: "fade",
        backgroundPattern: "islamic-mihrab",
        ambientMotion: true,
      },
      ornaments: true,
    },
  },
  {
    id: "minimalis-monokrom",
    name: "Editorial Monokrom",
    category: "Minimalis",
    tagline: "Fokus foto prewedding layar penuh dengan tipografi editorial bersih.",
    theme: {
      preset: "minimalis-monokrom",
      colors: getPresetColors("minimalis-monokrom"),
      fonts: {
        heading: "Playfair Display",
        body: "Inter",
      },
      layout: {
        cover: "full-bleed",
        coverAnimation: "curtain-lift",
        hero: "full-photo",
        heroShape: "square",
        heroDecoration: "none",
        galleryTransition: "ken-burns",
        backgroundPattern: "editorial-frame",
        ambientMotion: true,
      },
      ornaments: true,
    },
  },
];

export function detectMatchingTemplateBundle(
  theme: SiteConfig["theme"]
): TemplateBundleId | null {
  for (const bundle of TEMPLATE_BUNDLES) {
    const b = bundle.theme;
    if (
      theme.preset === b.preset &&
      theme.fonts.heading === b.fonts.heading &&
      theme.fonts.body === b.fonts.body &&
      theme.layout.cover === b.layout.cover &&
      (theme.layout.coverAnimation ?? "curtain-lift") ===
        b.layout.coverAnimation &&
      (theme.layout.heroShape ?? "rounded") === b.layout.heroShape &&
      (theme.layout.backgroundPattern ?? "none") ===
        b.layout.backgroundPattern &&
      theme.ornaments === b.ornaments
    ) {
      return bundle.id;
    }
  }
  return null;
}

export interface FontPairingDefinition {
  id: string;
  name: string;
  heading: HeadingFontOption;
  body: BodyFontOption;
}

export const FONT_PAIRINGS: ReadonlyArray<FontPairingDefinition> = [
  {
    id: "botanical-butik",
    name: "Botanical Butik",
    heading: "Fraunces",
    body: "Plus Jakarta Sans",
  },
  {
    id: "klasik-elegan",
    name: "Klasik Elegan",
    heading: "Playfair Display",
    body: "Inter",
  },
  {
    id: "romantis-halus",
    name: "Romantis Halus",
    heading: "Cormorant Garamond",
    body: "Lato",
  },
  {
    id: "editorial-hangat",
    name: "Editorial Hangat",
    heading: "Lora",
    body: "Source Sans 3",
  },
  {
    id: "modern-tegas",
    name: "Modern Tegas",
    heading: "DM Serif Display",
    body: "Plus Jakarta Sans",
  },
  {
    id: "formal-megah",
    name: "Formal Megah",
    heading: "Cinzel",
    body: "Nunito Sans",
  },
  {
    id: "minimalis-bersih",
    name: "Minimalis Bersih",
    heading: "Plus Jakarta Sans",
    body: "Inter",
  },
];

export const HEADING_FONT_OPTIONS: ReadonlyArray<HeadingFontOption> = [
  "Fraunces",
  "Playfair Display",
  "Cormorant Garamond",
  "Lora",
  "DM Serif Display",
  "Cinzel",
  "Plus Jakarta Sans",
];

export const BODY_FONT_OPTIONS: ReadonlyArray<BodyFontOption> = [
  "Inter",
  "Plus Jakarta Sans",
  "Lato",
  "Source Sans 3",
  "Nunito Sans",
  "Lora",
];

export const COVER_LAYOUT_OPTIONS: ReadonlyArray<{
  id: CoverLayoutOption;
  label: string;
  description: string;
}> = [
  {
    id: "wax-envelope",
    label: "Amplop Segel",
    description: "Amplop lipat bertekstur kertas dengan segel inisial mempelai.",
  },
  {
    id: "editorial-magazine",
    label: "Editorial Majalah",
    description: "Tata letak asimetris rata kiri bergaya majalah cetak modern.",
  },
  {
    id: "arch-photo",
    label: "Kubah Foto",
    description: "Bingkai foto lengkung kubah di atas nama mempelai.",
  },
  {
    id: "framed",
    label: "Bingkai Klasik",
    description: "Bingkai ganda formal dengan garis dalam yang tegas.",
  },
  {
    id: "center",
    label: "Kartu Tengah",
    description: "Kartu lembut di tengah dengan garis bingkai halus.",
  },
  {
    id: "minimal",
    label: "Minimalis",
    description: "Bersih tanpa kotak kartu, fokus pada tipografi elegan.",
  },
  {
    id: "full-bleed",
    label: "Foto Penuh",
    description: "Foto utama memenuhi latar sampul dengan gradien lembut.",
  },
];

export const COVER_ANIMATION_OPTIONS: ReadonlyArray<{
  id: CoverAnimationOption;
  label: string;
  description: string;
}> = [
  {
    id: "envelope-unfold",
    label: "Amplop 3D",
    description:
      "Segel terangkat, tutup amplop melipat ke belakang 3D, lalu kartu meluncur keluar.",
  },
  {
    id: "split-gate",
    label: "Pintu Gebyok 3D",
    description:
      "Dua daun pintu sampul berputar terbuka pada engsel kiri dan kanan secara 3D.",
  },
  {
    id: "book-flip",
    label: "Buka Buku 3D",
    description:
      "Lembar sampul berputar terbuka dari tepi kiri seperti membuka kartu cetak fisik.",
  },
  {
    id: "curtain-lift",
    label: "Tirai Naik",
    description: "Sampul terangkat mulus ke atas menyingkap isi undangan.",
  },
];

export const HERO_LAYOUT_OPTIONS: ReadonlyArray<{
  id: HeroLayoutOption;
  label: string;
  description: string;
}> = [
  {
    id: "full-photo",
    label: "Potret Penuh",
    description: "Proporsi foto vertikal 3:4 menonjol di bagian atas.",
  },
  {
    id: "split",
    label: "Proporsional",
    description: "Proporsi foto 4:3 ringkas agar judul segera terlihat.",
  },
  {
    id: "centered",
    label: "Ringkas Tengah",
    description: "Bingkai terpusat yang seimbang dan klasik.",
  },
];

export const HERO_SHAPE_OPTIONS: ReadonlyArray<{
  id: HeroShapeOption;
  label: string;
  description: string;
}> = [
  {
    id: "rounded",
    label: "Sudut Lembut",
    description: "Persegi panjang elegan bersudut melengkung.",
  },
  {
    id: "square",
    label: "Persegi 1:1",
    description: "Kotak simetris modern dan rapi.",
  },
  {
    id: "arch",
    label: "Lengkung Kubah",
    description: "Melengkung di atas (arch), sangat populer untuk undangan.",
  },
  {
    id: "oval",
    label: "Oval Vertikal",
    description: "Bentuk elips vertikal yang lembut dan romantis.",
  },
  {
    id: "circle",
    label: "Lingkaran",
    description: "Bulat penuh 1:1 berfokus pada kedua mempelai.",
  },
];

export const HERO_DECORATION_OPTIONS: ReadonlyArray<{
  id: HeroDecorationOption;
  label: string;
  description: string;
}> = [
  {
    id: "none",
    label: "Polos",
    description: "Bersih tanpa ornamen bingkai tambahan.",
  },
  {
    id: "double-frame",
    label: "Bingkai Ganda",
    description: "Garis bingkai rangkap tipis mengikuti bentuk foto.",
  },
  {
    id: "floral-corner",
    label: "Daun & Bunga",
    description: "Ornamen ranting daun & kelopak halus di sudut bingkai.",
  },
  {
    id: "soft-glow",
    label: "Bingkai Sudut",
    description:
      "Lapisan tonal lembut di belakang foto dengan siku sudut tipis.",
  },
];

export const GALLERY_TRANSITION_OPTIONS: ReadonlyArray<{
  id: GalleryTransitionOption;
  label: string;
  description: string;
}> = [
  {
    id: "fade",
    label: "Crossfade Halus",
    description: "Foto lama memudar pelan bersamaan dengan foto baru muncul.",
  },
  {
    id: "slide",
    label: "Slide Horizontal",
    description: "Foto bergeser mendatar kanan dan kiri seperti album geser.",
  },
  {
    id: "ken-burns",
    label: "Fade + Zoom Pelan",
    description: "Crossfade romantis dengan efek zoom sangat halus.",
  },
  {
    id: "card-depth",
    label: "Slide + Scale",
    description: "Foto masuk dari samping sementara foto lama mengecil lembut.",
  },
  {
    id: "curtain",
    label: "Reveal Tirai Lembut",
    description: "Foto baru tersingkap perlahan seperti membalik lembar album.",
  },
  {
    id: "flip-3d",
    label: "Balik Kartu 3D",
    description: "Foto berputar halus dalam ruang perspektif 3D saat berpindah.",
  },
];

export const BACKGROUND_PATTERN_OPTIONS: ReadonlyArray<{
  id: BackgroundPatternOption;
  label: string;
  description: string;
}> = [
  {
    id: "none",
    label: "Polos",
    description: "Latar bersih tanpa motif tambahan.",
  },
  {
    id: "botanical-corners",
    label: "Ranting Botani Sudut",
    description: "Ilustrasi garis halus daun dan kelopak di sudut undangan.",
  },
  {
    id: "gunungan-sogan",
    label: "Gunungan & Gebyok",
    description: "Siluet kubah gunungan Nusantara dan ukiran sudut tradisional.",
  },
  {
    id: "islamic-mihrab",
    label: "Mihrab & Lentera Islami",
    description: "Bingkai kubah mihrab, bintang delapan sudut, dan lentera fanoos.",
  },
  {
    id: "art-deco-gold",
    label: "Garis Art Deco",
    description: "Bingkai geometris siku berlapis untuk kesan malam formal.",
  },
  {
    id: "paper-linen",
    label: "Serat Kertas Halus",
    description: "Serat kertas organik samar layaknya kartu undangan cetak.",
  },
  {
    id: "editorial-frame",
    label: "Bingkai Garis Ganda",
    description: "Garis bingkai rangkap elegan dengan aksen siku sudut tipis.",
  },
  {
    id: "kawung-classic",
    label: "Motif Kawung Klasik",
    description: "Pola geometris kawung Nusantara tipis sebagai watermark.",
  },
  {
    id: "layered-arch",
    label: "Lengkung Kubah",
    description: "Garis lengkung arch berlapis di bagian atas dan bawah.",
  },
  {
    id: "celestial-dots",
    label: "Titik & Bintang Samar",
    description: "Taburan bintang kecil dan titik halus di sepanjang latar.",
  },
];

export const COLOR_FIELD_META: ReadonlyArray<{
  key: keyof ThemeColors;
  label: string;
  hint: string;
}> = [
  { key: "primary", label: "Warna Utama", hint: "Tombol & garis bingkai" },
  { key: "secondary", label: "Warna Sekunder", hint: "Latar kartu & section" },
  { key: "background", label: "Warna Latar", hint: "Latar utama halaman" },
  { key: "text", label: "Warna Teks", hint: "Judul & paragraf utama" },
  {
    key: "accent",
    label: "Warna Aksen",
    hint: "Label kecil & angka hitung mundur",
  },
];

function parseHexToRgb(hex: string): [number, number, number] | null {
  const match = /^#([0-9A-Fa-f]{6})$/.exec(hex.trim());
  if (!match) {
    return null;
  }
  const value = parseInt(match[1], 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function getRelativeLuminance(hex: string): number | null {
  const rgb = parseHexToRgb(hex);
  if (!rgb) {
    return null;
  }

  const [r, g, b] = rgb.map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hexA: string, hexB: string): number | null {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  if (lumA === null || lumB === null) {
    return null;
  }

  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface ContrastWarning {
  id: string;
  message: string;
  ratio: number;
}

export function getThemeContrastWarnings(
  colors: ThemeColors
): ContrastWarning[] {
  const warnings: ContrastWarning[] = [];

  const textVsBg = getContrastRatio(colors.text, colors.background);
  if (textVsBg !== null && textVsBg < 4.5) {
    warnings.push({
      id: "text-bg",
      ratio: textVsBg,
      message: `Kontras Warna Teks terhadap Warna Latar terlalu rendah (${textVsBg.toFixed(1)}:1, disarankan minimal 4,5:1).`,
    });
  }

  const textVsSecondary = getContrastRatio(colors.text, colors.secondary);
  if (textVsSecondary !== null && textVsSecondary < 4.5) {
    warnings.push({
      id: "text-secondary",
      ratio: textVsSecondary,
      message: `Kontras Warna Teks terhadap Warna Sekunder rendah (${textVsSecondary.toFixed(1)}:1, disarankan minimal 4,5:1).`,
    });
  }

  const primaryVsBg = getContrastRatio(colors.primary, colors.background);
  if (primaryVsBg !== null && primaryVsBg < 4.5) {
    warnings.push({
      id: "primary-bg",
      ratio: primaryVsBg,
      message: `Kontras teks tombol (Warna Latar di atas Warna Utama) rendah (${primaryVsBg.toFixed(1)}:1, standar WCAG AA minimal 4,5:1). Sesuaikan kontras Warna Utama dan Warna Latar.`,
    });
  }

  const accentVsBg = getContrastRatio(colors.accent, colors.background);
  if (accentVsBg !== null && accentVsBg < 4.5) {
    warnings.push({
      id: "accent-bg",
      ratio: accentVsBg,
      message: `Kontras Warna Aksen terhadap Warna Latar rendah (${accentVsBg.toFixed(1)}:1, standar WCAG AA minimal 4,5:1).`,
    });
  }

  const accentVsSecondary = getContrastRatio(colors.accent, colors.secondary);
  if (accentVsSecondary !== null && accentVsSecondary < 4.5) {
    warnings.push({
      id: "accent-secondary",
      ratio: accentVsSecondary,
      message: `Kontras Warna Aksen terhadap Warna Sekunder rendah (${accentVsSecondary.toFixed(1)}:1, standar WCAG AA minimal 4,5:1).`,
    });
  }

  return warnings;
}

export function detectMatchingPreset(
  colors: ThemeColors
): SiteConfig["theme"]["preset"] {
  const normalized = (hex: string) => hex.trim().toUpperCase();
  for (const preset of THEME_PRESETS) {
    if (
      normalized(preset.colors.primary) === normalized(colors.primary) &&
      normalized(preset.colors.secondary) === normalized(colors.secondary) &&
      normalized(preset.colors.background) === normalized(colors.background) &&
      normalized(preset.colors.text) === normalized(colors.text) &&
      normalized(preset.colors.accent) === normalized(colors.accent)
    ) {
      return preset.id;
    }
  }
  return "custom";
}
