import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/marketing";

const MARKETING_LAST_MODIFIED = new Date("2026-12-24T00:00:00.000Z");
const LEGAL_LAST_MODIFIED = new Date("2026-06-01T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_ORIGIN}/`,
      lastModified: MARKETING_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_ORIGIN}/contoh`,
      lastModified: MARKETING_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_ORIGIN}/pesan`,
      lastModified: MARKETING_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_ORIGIN}/syarat-ketentuan`,
      lastModified: LEGAL_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${SITE_ORIGIN}/privasi`,
      lastModified: LEGAL_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${SITE_ORIGIN}/pengembalian-dana`,
      lastModified: LEGAL_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];
}
