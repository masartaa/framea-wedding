import { eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { platformSettings, type StoredPlatformSettings } from "@/db/schema";
import { ORDER_WHATSAPP_NUMBER } from "@/lib/marketing";

export const PLATFORM_SETTINGS_CACHE_TAG = "platform-settings";

export const DEFAULT_PLATFORM_SETTINGS: StoredPlatformSettings = {
  originalPrice: 110000,
  promoPrice: 47000,
  promoLabel: "Harga promo saat ini",
  whatsappNumber: ORDER_WHATSAPP_NUMBER,
  paymentChannelMode: "all",
  checkoutEnabled: true,
};

export function normalizeIndonesianWhatsApp(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) {
    return ORDER_WHATSAPP_NUMBER;
  }
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

export function formatWhatsAppDisplay(digits: string): string {
  const normalized = normalizeIndonesianWhatsApp(digits);
  if (normalized.startsWith("62") && normalized.length >= 11) {
    const rest = normalized.slice(2);
    const part1 = rest.slice(0, 3);
    const part2 = rest.slice(3, 7);
    const part3 = rest.slice(7);
    return `+62${part1}-${part2}-${part3}`;
  }
  return `+${normalized}`;
}

export function buildWhatsAppLinkWithNumber(
  whatsappNumber: string,
  message: string
): string {
  const digits = normalizeIndonesianWhatsApp(whatsappNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message.trim())}`;
}

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rp${new Intl.NumberFormat("id-ID").format(safe)}`;
}

export const platformSettingsSchema = z
  .object({
    originalPrice: z.coerce
      .number()
      .int("Harga normal harus berupa bilangan bulat.")
      .min(1000, "Harga normal minimal Rp1.000.")
      .max(50000000, "Harga normal maksimal Rp50.000.000."),
    promoPrice: z.coerce
      .number()
      .int("Harga jual harus berupa bilangan bulat.")
      .min(1000, "Harga jual minimal Rp1.000.")
      .max(50000000, "Harga jual maksimal Rp50.000.000."),
    promoLabel: z
      .string()
      .trim()
      .min(1, "Label promo wajib diisi.")
      .max(60, "Label promo maksimal 60 karakter."),
    whatsappNumber: z
      .string()
      .trim()
      .min(9, "Nomor WhatsApp minimal 9 digit.")
      .max(25, "Nomor WhatsApp terlalu panjang.")
      .transform(normalizeIndonesianWhatsApp)
      .refine(
        (value) => /^62[0-9]{8,14}$/.test(value),
        "Gunakan nomor WhatsApp Indonesia yang valid (misal 0858... atau 62858...)."
      ),
    paymentChannelMode: z.enum(["all", "qris_ewallet"]),
    checkoutEnabled: z.boolean(),
  })
  .refine((data) => data.promoPrice <= data.originalPrice, {
    message: "Harga promo tidak boleh lebih tinggi dari harga normal.",
    path: ["promoPrice"],
  });

export interface PlatformPricingView {
  originalPrice: number;
  promoPrice: number;
  savingsAmount: number;
  discountPercent: number;
  hasDiscount: boolean;
  originalFormatted: string;
  promoFormatted: string;
  savingsFormatted: string;
  discountPercentLabel: string;
  promoLabel: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  paymentChannelMode: "all" | "qris_ewallet";
  checkoutEnabled: boolean;
}

export function toPlatformPricingView(
  settings: StoredPlatformSettings
): PlatformPricingView {
  const originalPrice = Math.max(1000, Math.round(settings.originalPrice));
  const promoPrice = Math.max(
    1000,
    Math.min(originalPrice, Math.round(settings.promoPrice))
  );
  const savingsAmount = Math.max(0, originalPrice - promoPrice);
  const discountPercent =
    originalPrice > 0 && savingsAmount > 0
      ? Math.round((savingsAmount / originalPrice) * 100)
      : 0;
  const whatsappNumber = normalizeIndonesianWhatsApp(settings.whatsappNumber);

  return {
    originalPrice,
    promoPrice,
    savingsAmount,
    discountPercent,
    hasDiscount: savingsAmount > 0,
    originalFormatted: formatRupiah(originalPrice),
    promoFormatted: formatRupiah(promoPrice),
    savingsFormatted: formatRupiah(savingsAmount),
    discountPercentLabel:
      discountPercent > 0 ? `Diskon ${discountPercent}%` : "",
    promoLabel: settings.promoLabel.trim() || DEFAULT_PLATFORM_SETTINGS.promoLabel,
    whatsappNumber,
    whatsappDisplay: formatWhatsAppDisplay(whatsappNumber),
    paymentChannelMode: settings.paymentChannelMode,
    checkoutEnabled: settings.checkoutEnabled,
  };
}

async function fetchPlatformSettingsFromDb(): Promise<StoredPlatformSettings> {
  if (!process.env.DATABASE_URL) {
    return DEFAULT_PLATFORM_SETTINGS;
  }

  try {
    const db = getDb();
    const [row] = await db
      .select({ data: platformSettings.data })
      .from(platformSettings)
      .where(eq(platformSettings.id, 1))
      .limit(1);

    if (!row?.data) {
      return DEFAULT_PLATFORM_SETTINGS;
    }

    const parsed = platformSettingsSchema.safeParse(row.data);
    if (!parsed.success) {
      return DEFAULT_PLATFORM_SETTINGS;
    }

    return parsed.data;
  } catch {
    return DEFAULT_PLATFORM_SETTINGS;
  }
}

const getCachedPlatformSettings = unstable_cache(
  async (): Promise<StoredPlatformSettings> => fetchPlatformSettingsFromDb(),
  ["platform-settings-v1"],
  {
    revalidate: 300,
    tags: [PLATFORM_SETTINGS_CACHE_TAG],
  }
);

export async function getPlatformSettings(): Promise<StoredPlatformSettings> {
  return getCachedPlatformSettings();
}

export async function getPlatformPricingView(): Promise<PlatformPricingView> {
  const settings = await getPlatformSettings();
  return toPlatformPricingView(settings);
}

export async function savePlatformSettings(
  input: StoredPlatformSettings
): Promise<{ settings: StoredPlatformSettings; updatedAt: string }> {
  const parsed = platformSettingsSchema.parse(input);
  const db = getDb();
  const now = new Date();

  await db
    .insert(platformSettings)
    .values({
      id: 1,
      data: parsed,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: platformSettings.id,
      set: {
        data: parsed,
        updatedAt: now,
      },
    });

  return {
    settings: parsed,
    updatedAt: now.toISOString(),
  };
}
