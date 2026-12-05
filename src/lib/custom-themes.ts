import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { customThemes } from "@/db/schema";
import { siteThemeSchema, type SiteThemeConfig } from "@/lib/config-schema";
import {
  TEMPLATE_BUNDLES,
  type TemplateBundleDefinition,
} from "@/lib/theme-presets";

export interface CustomThemeRecordView {
  id: number;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  isPublished: boolean;
  theme: SiteThemeConfig;
  createdAt: string;
  updatedAt: string;
}

const RESERVED_BUILT_IN_IDS = new Set(TEMPLATE_BUNDLES.map((b) => b.id));

export function normalizeCustomThemeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

export const customThemePayloadSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Slug tema minimal 2 karakter.")
    .max(50, "Slug tema maksimal 50 karakter.")
    .transform(normalizeCustomThemeSlug)
    .refine(
      (value) => /^[a-z0-9][a-z0-9-]{1,49}$/.test(value),
      "Slug hanya boleh huruf kecil, angka, dan tanda hubung."
    )
    .refine(
      (value) => !RESERVED_BUILT_IN_IDS.has(value),
      "Slug ini sudah dipakai oleh template bawaan Framea."
    ),
  name: z
    .string()
    .trim()
    .min(2, "Nama tema wajib diisi (minimal 2 karakter).")
    .max(80, "Nama tema maksimal 80 karakter."),
  category: z
    .string()
    .trim()
    .min(1, "Kategori wajib diisi.")
    .max(60, "Kategori maksimal 60 karakter.")
    .default("Tema Kustom"),
  tagline: z
    .string()
    .trim()
    .max(180, "Deskripsi singkat maksimal 180 karakter.")
    .default(""),
  isPublished: z.boolean().default(false),
  theme: siteThemeSchema,
});

function toRecordView(
  row: typeof customThemes.$inferSelect
): CustomThemeRecordView {
  const parsed = siteThemeSchema.safeParse(row.themeConfig);
  const fallbackTheme = TEMPLATE_BUNDLES[0].theme;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    tagline: row.tagline,
    isPublished: row.isPublished,
    theme: parsed.success ? parsed.data : fallbackTheme,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function customThemeToBundle(
  item: CustomThemeRecordView
): TemplateBundleDefinition {
  return {
    id: item.slug,
    name: item.name,
    category: item.category,
    tagline: item.tagline || "Tema kustom eksklusif Framea.",
    theme: item.theme,
    isCustom: true,
    isPublished: item.isPublished,
    dbId: item.id,
  };
}

export async function listAllCustomThemes(): Promise<CustomThemeRecordView[]> {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(customThemes)
      .orderBy(desc(customThemes.updatedAt));
    return rows.map(toRecordView);
  } catch (error) {
    console.warn("Gagal membaca tabel custom_themes:", error);
    return [];
  }
}

export async function listPublishedCustomThemes(): Promise<
  CustomThemeRecordView[]
> {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(customThemes)
      .where(eq(customThemes.isPublished, true))
      .orderBy(desc(customThemes.updatedAt));
    return rows.map(toRecordView);
  } catch (error) {
    console.warn("Gagal membaca tema kustom terbit:", error);
    return [];
  }
}

export async function getAllTemplateBundles(): Promise<
  TemplateBundleDefinition[]
> {
  const custom = await listPublishedCustomThemes();
  return [...TEMPLATE_BUNDLES, ...custom.map(customThemeToBundle)];
}

export async function findTemplateBundleById(
  templateId: string
): Promise<TemplateBundleDefinition | null> {
  const builtIn = TEMPLATE_BUNDLES.find((item) => item.id === templateId);
  if (builtIn) {
    return builtIn;
  }

  try {
    const db = getDb();
    const [row] = await db
      .select()
      .from(customThemes)
      .where(eq(customThemes.slug, templateId))
      .limit(1);
    if (!row || !row.isPublished) {
      return null;
    }
    return customThemeToBundle(toRecordView(row));
  } catch (error) {
    console.warn("Gagal mencari tema kustom berdasarkan slug:", error);
    return null;
  }
}
