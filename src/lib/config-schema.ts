import { z } from "zod";
import { isManagedMediaUrl } from "@/lib/media-utils";

const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
const MAX_URL_LENGTH = 2048;

export function isSafeLocalPath(value: string): boolean {
  return (
    value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")
  );
}

export function isTrustedMediaUrl(value: string): boolean {
  if (value === "") {
    return true;
  }
  if (value.length > MAX_URL_LENGTH) {
    return false;
  }
  if (isSafeLocalPath(value)) {
    return true;
  }
  return isManagedMediaUrl(value);
}

function isSafeHttpsUrl(value: string): boolean {
  if (value === "") {
    return true;
  }
  if (value.length > MAX_URL_LENGTH) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const optionalMediaUrlSchema = z
  .string()
  .trim()
  .max(MAX_URL_LENGTH, "URL media terlalu panjang.")
  .refine(
    isTrustedMediaUrl,
    "URL media harus berupa berkas penyimpanan yang diizinkan (Cloudflare R2, Vercel Blob) atau path lokal yang aman."
  );

const optionalExternalHttpsUrlSchema = z
  .string()
  .trim()
  .max(MAX_URL_LENGTH, "URL tautan terlalu panjang.")
  .refine(isSafeHttpsUrl, "URL peta harus berupa tautan https:// yang valid.");

export const themePresetIdSchema = z.enum([
  "botanical-editorial",
  "putih-emas",
  "sage-green",
  "dusty-rose",
  "navy-gold",
  "terracotta",
  "emerald-night",
  "noir-champagne",
  "jawa-sogan",
  "blush-botanical",
  "islami-zamrud",
  "minimalis-monokrom",
  "custom",
]);

export const headingFontSchema = z.enum([
  "Fraunces",
  "Playfair Display",
  "Cormorant Garamond",
  "Lora",
  "DM Serif Display",
  "Cinzel",
  "Plus Jakarta Sans",
]);

export const bodyFontSchema = z.enum([
  "Inter",
  "Plus Jakarta Sans",
  "Lato",
  "Source Sans 3",
  "Nunito Sans",
  "Lora",
]);

export const coverLayoutSchema = z.enum([
  "center",
  "minimal",
  "framed",
  "arch-photo",
  "full-bleed",
  "wax-envelope",
  "editorial-magazine",
]);
export const coverAnimationSchema = z.enum([
  "curtain-lift",
  "split-gate",
  "envelope-unfold",
  "book-flip",
]);
export const heroLayoutSchema = z.enum(["full-photo", "split", "centered"]);
export const heroShapeSchema = z.enum([
  "rounded",
  "square",
  "arch",
  "oval",
  "circle",
]);
export const heroDecorationSchema = z.enum([
  "none",
  "double-frame",
  "floral-corner",
  "soft-glow",
]);
export const galleryTransitionSchema = z.enum([
  "fade",
  "slide",
  "ken-burns",
  "card-depth",
  "curtain",
  "flip-3d",
]);
export const backgroundPatternSchema = z.enum([
  "none",
  "botanical-corners",
  "paper-linen",
  "editorial-frame",
  "kawung-classic",
  "layered-arch",
  "celestial-dots",
  "gunungan-sogan",
  "art-deco-gold",
  "islamic-mihrab",
]);

export const sectionIdSchema = z.enum([
  "hero",
  "mempelai",
  "kisah",
  "acara",
  "galeri",
  "hadiah",
  "rsvp",
  "ucapan",
]);

export const storyItemSchema = z.object({
  id: z.string().trim().min(1).max(40),
  period: z
    .string()
    .trim()
    .min(1, "Periode atau tahun wajib diisi.")
    .max(40, "Periode maksimal 40 karakter."),
  title: z
    .string()
    .trim()
    .min(1, "Judul momen wajib diisi.")
    .max(80, "Judul momen maksimal 80 karakter."),
  description: z
    .string()
    .trim()
    .min(1, "Cerita momen wajib diisi.")
    .max(400, "Cerita momen maksimal 400 karakter."),
  photoUrl: optionalMediaUrlSchema.optional().default(""),
});

export const DEFAULT_STORY_CONFIG = {
  title: "Kisah Kami",
  introText:
    "Setiap langkah dan pertemuan sederhana menjadi awal dari perjalanan panjang menuju hari bahagia kami.",
  items: [
    {
      id: "kisah-1",
      period: "Tahap 1",
      title: "Awal Pertemuan",
      description:
        "Ceritakan secara singkat bagaimana kalian pertama kali bertemu dan saling mengenal.",
      photoUrl: "",
    },
    {
      id: "kisah-2",
      period: "Tahap 2",
      title: "Menjalani Bersama",
      description:
        "Bagikan momen penting yang membuat kalian semakin yakin untuk melangkah bersama.",
      photoUrl: "",
    },
    {
      id: "kisah-3",
      period: "Tahap 3",
      title: "Menuju Pernikahan",
      description:
        "Dengan doa restu kedua keluarga, kami memantapkan hati menuju ikatan pernikahan.",
      photoUrl: "",
    },
  ],
};

export const DEFAULT_RSVP_CONFIG = {
  title: "Konfirmasi Kehadiran",
  introText:
    "Mohon konfirmasi kehadiran Bapak/Ibu/Saudara/i agar kami dapat mempersiapkan penyambutan dengan baik.",
  maxGuests: 5,
};

export const DEFAULT_GUEST_ACCESS_CONFIG = {
  requireRegisteredGuest: true,
  waTemplate: "",
};

export const giftAccountSchema = z.object({
  id: z.string().trim().min(1).max(40),
  bankName: z
    .string()
    .trim()
    .min(1, "Nama bank atau e-wallet wajib diisi.")
    .max(40, "Nama bank/e-wallet maksimal 40 karakter."),
  accountNumber: z
    .string()
    .trim()
    .min(1, "Nomor rekening atau nomor e-wallet wajib diisi.")
    .max(40, "Nomor rekening maksimal 40 karakter."),
  accountHolder: z
    .string()
    .trim()
    .min(1, "Nama pemilik rekening wajib diisi.")
    .max(80, "Nama pemilik maksimal 80 karakter."),
});

export const giftQrisSchema = z.object({
  imageUrl: optionalMediaUrlSchema.optional().default(""),
  label: z
    .string()
    .trim()
    .max(60, "Label QRIS maksimal 60 karakter.")
    .optional()
    .default(""),
});

export const giftShippingSchema = z.object({
  recipientName: z
    .string()
    .trim()
    .max(80, "Nama penerima maksimal 80 karakter.")
    .optional()
    .default(""),
  phone: z
    .string()
    .trim()
    .max(30, "Nomor telepon maksimal 30 karakter.")
    .optional()
    .default(""),
  address: z
    .string()
    .trim()
    .max(300, "Alamat pengiriman maksimal 300 karakter.")
    .optional()
    .default(""),
  note: z
    .string()
    .trim()
    .max(120, "Catatan pengiriman maksimal 120 karakter.")
    .optional()
    .default(""),
});

export const DEFAULT_GIFT_CONFIG = {
  title: "Tanda Kasih",
  introText:
    "Doa restu Bapak/Ibu/Saudara/i merupakan karunia terindah bagi kami. Namun jika berkenan memberikan tanda kasih, dapat disampaikan melalui tautan di bawah ini.",
  buttonLabel: "Kirim Tanda Kasih",
  accounts: [] as Array<z.infer<typeof giftAccountSchema>>,
  qris: {
    imageUrl: "",
    label: "",
  },
  shipping: {
    recipientName: "",
    phone: "",
    address: "",
    note: "",
  },
};

function isValidInstagramInput(value: string): boolean {
  if (!value) {
    return true;
  }
  const cleaned = value
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^(www\.)?instagram\.com\//i, "")
    .split(/[/?#]/)[0]
    ?.replace(/^@+/, "")
    .trim();
  return Boolean(cleaned && /^[A-Za-z0-9._]{1,30}$/.test(cleaned));
}

export const personSchema = z.object({
  nickname: z
    .string()
    .trim()
    .min(1, "Nama panggilan wajib diisi.")
    .max(40, "Nama panggilan maksimal 40 karakter."),
  fullName: z
    .string()
    .trim()
    .min(1, "Nama lengkap wajib diisi.")
    .max(120, "Nama lengkap maksimal 120 karakter."),
  fatherName: z
    .string()
    .trim()
    .max(120, "Nama ayah maksimal 120 karakter."),
  motherName: z
    .string()
    .trim()
    .max(120, "Nama ibu maksimal 120 karakter."),
  photoUrl: optionalMediaUrlSchema,
  showInstagram: z.boolean().optional().default(false),
  instagram: z
    .string()
    .trim()
    .max(60, "Username Instagram maksimal 60 karakter.")
    .refine(
      isValidInstagramInput,
      "Username Instagram hanya boleh berisi huruf, angka, titik, atau garis bawah."
    )
    .optional()
    .default(""),
});

export const eventItemSchema = z.object({
  id: z.string().trim().min(1).max(40),
  title: z
    .string()
    .trim()
    .min(1, "Nama acara wajib diisi.")
    .max(80, "Nama acara maksimal 80 karakter."),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD."),
  timeStart: z
    .string()
    .trim()
    .min(1, "Jam mulai wajib diisi.")
    .max(20, "Jam mulai maksimal 20 karakter."),
  timeEnd: z
    .string()
    .trim()
    .min(1, "Jam selesai wajib diisi.")
    .max(20, "Jam selesai maksimal 20 karakter."),
  timezone: z
    .string()
    .trim()
    .min(1, "Zona waktu wajib diisi.")
    .max(10, "Zona waktu maksimal 10 karakter."),
  venueName: z
    .string()
    .trim()
    .min(1, "Nama tempat wajib diisi.")
    .max(120, "Nama tempat maksimal 120 karakter."),
  venueAddress: z
    .string()
    .trim()
    .min(1, "Alamat lengkap wajib diisi.")
    .max(300, "Alamat maksimal 300 karakter."),
  mapsUrl: optionalExternalHttpsUrlSchema,
  isPrimary: z.boolean().optional().default(false),
});

export const siteConfigSchema = z.object({
  general: z.object({
    eventTitle: z
      .string()
      .trim()
      .min(1, "Judul acara wajib diisi.")
      .max(80, "Judul acara maksimal 80 karakter."),
    eventDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD."),
    eventTimeStart: z
      .string()
      .trim()
      .min(1, "Jam mulai wajib diisi.")
      .max(20, "Jam mulai maksimal 20 karakter."),
    eventTimeEnd: z
      .string()
      .trim()
      .min(1, "Jam selesai wajib diisi.")
      .max(20, "Jam selesai maksimal 20 karakter."),
    eventTimezone: z
      .string()
      .trim()
      .min(1, "Zona waktu wajib diisi.")
      .max(10, "Zona waktu maksimal 10 karakter."),
    venueName: z
      .string()
      .trim()
      .min(1, "Nama tempat wajib diisi.")
      .max(120, "Nama tempat maksimal 120 karakter."),
    venueAddress: z
      .string()
      .trim()
      .min(1, "Alamat lengkap wajib diisi.")
      .max(300, "Alamat maksimal 300 karakter."),
    mapsUrl: optionalExternalHttpsUrlSchema,
    openingText: z
      .string()
      .trim()
      .max(500, "Kalimat pembuka maksimal 500 karakter."),
    closingText: z
      .string()
      .trim()
      .max(500, "Kalimat penutup maksimal 500 karakter."),
  }),
  events: z
    .array(eventItemSchema)
    .max(6, "Maksimal 6 rangkaian acara.")
    .optional()
    .default([]),
  couple: z.object({
    introText: z
      .string()
      .trim()
      .max(300, "Teks pengantar mempelai maksimal 300 karakter."),
    groom: personSchema,
    bride: personSchema,
  }),
  story: z
    .object({
      title: z
        .string()
        .trim()
        .min(1, "Judul kisah wajib diisi.")
        .max(80, "Judul kisah maksimal 80 karakter."),
      introText: z
        .string()
        .trim()
        .max(300, "Teks pengantar kisah maksimal 300 karakter."),
      items: z
        .array(storyItemSchema)
        .max(8, "Maksimal 8 momen kisah."),
    })
    .optional()
    .default(DEFAULT_STORY_CONFIG),
  rsvp: z
    .object({
      title: z
        .string()
        .trim()
        .min(1, "Judul RSVP wajib diisi.")
        .max(80, "Judul RSVP maksimal 80 karakter."),
      introText: z
        .string()
        .trim()
        .max(300, "Teks pengantar RSVP maksimal 300 karakter."),
      maxGuests: z
        .number()
        .int("Batas tamu harus berupa angka bulat.")
        .min(1, "Minimal 1 tamu.")
        .max(10, "Maksimal 10 tamu per konfirmasi."),
    })
    .optional()
    .default(DEFAULT_RSVP_CONFIG),
  guestAccess: z
    .object({
      requireRegisteredGuest: z.boolean().optional().default(true),
      waTemplate: z
        .string()
        .max(1500, "Template pesan WhatsApp maksimal 1.500 karakter.")
        .optional()
        .default(""),
    })
    .optional()
    .default(DEFAULT_GUEST_ACCESS_CONFIG),
  gift: z
    .object({
      title: z
        .string()
        .trim()
        .min(1, "Judul Tanda Kasih wajib diisi.")
        .max(80, "Judul Tanda Kasih maksimal 80 karakter."),
      introText: z
        .string()
        .trim()
        .max(350, "Teks pengantar Tanda Kasih maksimal 350 karakter."),
      buttonLabel: z
        .string()
        .trim()
        .min(1, "Teks tombol wajib diisi.")
        .max(40, "Teks tombol maksimal 40 karakter.")
        .optional()
        .default("Kirim Tanda Kasih"),
      accounts: z
        .array(giftAccountSchema)
        .max(4, "Maksimal 4 rekening atau e-wallet.")
        .optional()
        .default([]),
      qris: giftQrisSchema.optional().default({ imageUrl: "", label: "" }),
      shipping: giftShippingSchema
        .optional()
        .default({ recipientName: "", phone: "", address: "", note: "" }),
    })
    .optional()
    .default(DEFAULT_GIFT_CONFIG),
  media: z.object({
    coverPhotoUrl: optionalMediaUrlSchema.optional().default(""),
    heroPhotoUrl: optionalMediaUrlSchema,
    galleryPhotoUrls: z
      .array(optionalMediaUrlSchema)
      .max(6, "Galeri maksimal 6 foto."),
    musicUrl: optionalMediaUrlSchema,
    musicPreset: z.string().trim().max(60),
  }),
  theme: z.object({
    preset: themePresetIdSchema,
    colors: z.object({
      primary: z.string().regex(hexColorRegex, "Format warna hex tidak valid."),
      secondary: z
        .string()
        .regex(hexColorRegex, "Format warna hex tidak valid."),
      background: z
        .string()
        .regex(hexColorRegex, "Format warna hex tidak valid."),
      text: z.string().regex(hexColorRegex, "Format warna hex tidak valid."),
      accent: z.string().regex(hexColorRegex, "Format warna hex tidak valid."),
    }),
    fonts: z.object({
      heading: headingFontSchema,
      body: bodyFontSchema,
    }),
    layout: z.object({
      cover: coverLayoutSchema,
      coverAnimation: coverAnimationSchema.optional().default("curtain-lift"),
      hero: heroLayoutSchema,
      heroShape: heroShapeSchema.optional().default("rounded"),
      heroDecoration: heroDecorationSchema.optional().default("floral-corner"),
      galleryTransition: galleryTransitionSchema.optional().default("fade"),
      backgroundPattern: backgroundPatternSchema.optional().default("none"),
      ambientMotion: z.boolean().optional().default(true),
    }),
    ornaments: z.boolean(),
  }),
  sections: z
    .array(
      z.object({
        id: sectionIdSchema,
        enabled: z.boolean(),
      })
    )
    .min(1, "Minimal harus ada 1 section.")
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === items.length,
      "Urutan section tidak boleh memiliki ID duplikat."
    )
    .refine(
      (items) => items.some((item) => item.enabled),
      "Minimal 1 section harus dalam keadaan aktif."
    ),
});

export type SiteConfig = z.infer<typeof siteConfigSchema>;
export type EventItem = z.infer<typeof eventItemSchema>;
export type StoryItem = z.infer<typeof storyItemSchema>;
export type GiftAccountItem = z.infer<typeof giftAccountSchema>;
export type ThemeColors = SiteConfig["theme"]["colors"];
export type SectionItem = SiteConfig["sections"][number];
export type SectionId = SectionItem["id"];

export const ALL_SECTION_IDS: ReadonlyArray<SectionId> = [
  "hero",
  "mempelai",
  "kisah",
  "acara",
  "galeri",
  "hadiah",
  "rsvp",
  "ucapan",
];

export function ensureAllSections(sections: SectionItem[]): SectionItem[] {
  const existingIds = new Set(sections.map((item) => item.id));
  const result = [...sections];

  for (const sectionId of ALL_SECTION_IDS) {
    if (!existingIds.has(sectionId)) {
      result.push({ id: sectionId, enabled: true });
    }
  }

  return result;
}

export function getInvitationEvents(config: SiteConfig): EventItem[] {
  if (Array.isArray(config.events) && config.events.length > 0) {
    return config.events;
  }

  return [
    {
      id: "acara-utama",
      title: config.general.eventTitle,
      date: config.general.eventDate,
      timeStart: config.general.eventTimeStart,
      timeEnd: config.general.eventTimeEnd,
      timezone: config.general.eventTimezone,
      venueName: config.general.venueName,
      venueAddress: config.general.venueAddress,
      mapsUrl: config.general.mapsUrl,
      isPrimary: true,
    },
  ];
}

export function syncPrimaryEventToGeneral(
  events: EventItem[],
  general: SiteConfig["general"]
): SiteConfig["general"] {
  const primary = events.find((item) => item.isPrimary) ?? events[0];
  if (!primary) {
    return general;
  }

  return {
    ...general,
    eventTitle: primary.title,
    eventDate: primary.date,
    eventTimeStart: primary.timeStart,
    eventTimeEnd: primary.timeEnd,
    eventTimezone: primary.timezone,
    venueName: primary.venueName,
    venueAddress: primary.venueAddress,
    mapsUrl: primary.mapsUrl,
  };
}

export const SECTION_LABELS: Record<
  SectionId,
  { label: string; description: string }
> = {
  hero: {
    label: "Hero & Hitung Mundur",
    description:
      "Foto utama, nama panggilan mempelai, kalimat pembuka, dan hitung mundur.",
  },
  mempelai: {
    label: "Profil Mempelai",
    description:
      "Teks pengantar, foto, nama lengkap, dan nama orang tua kedua mempelai.",
  },
  kisah: {
    label: "Our Story (Kisah Kami)",
    description:
      "Runtutan perjalanan kisah calon pengantin dalam format linimasa.",
  },
  acara: {
    label: "Detail Acara & Peta",
    description:
      "Rangkaian acara (Akad, Resepsi, Ngunduh Mantu), tanggal, jam, lokasi, dan Google Maps.",
  },
  galeri: {
    label: "Galeri Slideshow",
    description: "Koleksi maksimal 6 foto dalam slideshow interaktif dan lightbox.",
  },
  hadiah: {
    label: "Tanda Kasih (Hadiah)",
    description:
      "Rekening bank/e-wallet, gambar QRIS, dan alamat kirim kado fisik dengan tombol salin.",
  },
  rsvp: {
    label: "Konfirmasi Kehadiran (RSVP)",
    description:
      "Formulir konfirmasi kehadiran tamu beserta perkiraan jumlah tamu yang hadir.",
  },
  ucapan: {
    label: "Ucapan Tamu",
    description: "Kolom doa dan daftar ucapan dari tamu undangan.",
  },
};

export const SITE_CONFIG_ROW_ID = 1;

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  general: {
    eventTitle: "Resepsi Pernikahan",
    eventDate: "2027-01-03",
    eventTimeStart: "09.00",
    eventTimeEnd: "14.00",
    eventTimezone: "WIB",
    venueName: "Koffie Goen Tuntang",
    venueAddress: "Tuntang, Kabupaten Semarang, Jawa Tengah",
    mapsUrl: "https://maps.google.com/?q=Koffie+Goen+Tuntang",
    openingText:
      "Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara resepsi pernikahan kami.",
    closingText:
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Terima kasih.",
  },
  events: [
    {
      id: "resepsi-utama",
      title: "Resepsi Pernikahan",
      date: "2027-01-03",
      timeStart: "09.00",
      timeEnd: "14.00",
      timezone: "WIB",
      venueName: "Koffie Goen Tuntang",
      venueAddress: "Tuntang, Kabupaten Semarang, Jawa Tengah",
      mapsUrl: "https://maps.google.com/?q=Koffie+Goen+Tuntang",
      isPrimary: true,
    },
  ],
  couple: {
    introText:
      "Segala puji bagi Tuhan yang telah mempertemukan dan mempersatukan kami dalam ikatan suci pernikahan.",
    groom: {
      nickname: "Mempelai Pria",
      fullName: "Nama Lengkap Mempelai Pria",
      fatherName: "Bapak Nama Ayah Pria",
      motherName: "Ibu Nama Ibu Pria",
      photoUrl: "",
      showInstagram: false,
      instagram: "",
    },
    bride: {
      nickname: "Mempelai Wanita",
      fullName: "Nama Lengkap Mempelai Wanita",
      fatherName: "Bapak Nama Ayah Wanita",
      motherName: "Ibu Nama Ibu Wanita",
      photoUrl: "",
      showInstagram: false,
      instagram: "",
    },
  },
  story: DEFAULT_STORY_CONFIG,
  rsvp: DEFAULT_RSVP_CONFIG,
  guestAccess: DEFAULT_GUEST_ACCESS_CONFIG,
  gift: DEFAULT_GIFT_CONFIG,
  media: {
    coverPhotoUrl: "",
    heroPhotoUrl: "",
    galleryPhotoUrls: [],
    musicUrl: "",
    musicPreset: "",
  },
  theme: {
    preset: "botanical-editorial",
    colors: {
      primary: "#1F3A32",
      secondary: "#ECEFE9",
      background: "#F7F8F5",
      text: "#17221E",
      accent: "#9A4729",
    },
    fonts: {
      heading: "Fraunces",
      body: "Plus Jakarta Sans",
    },
    layout: {
      cover: "center",
      coverAnimation: "curtain-lift",
      hero: "full-photo",
      heroShape: "rounded",
      heroDecoration: "floral-corner",
      galleryTransition: "fade",
      backgroundPattern: "none",
      ambientMotion: true,
    },
    ornaments: true,
  },
  sections: [
    { id: "hero", enabled: true },
    { id: "mempelai", enabled: true },
    { id: "kisah", enabled: true },
    { id: "acara", enabled: true },
    { id: "galeri", enabled: true },
    { id: "hadiah", enabled: true },
    { id: "rsvp", enabled: true },
    { id: "ucapan", enabled: true },
  ],
};
