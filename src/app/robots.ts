import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/marketing";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: [
        "/$",
        "/contoh",
        "/pesan",
        "/syarat-ketentuan",
        "/privasi",
        "/pengembalian-dana",
        "/llms.txt",
        "/opengraph-image",
        "/sitemap.xml",
        "/icon.svg",
        "/apple-icon",
      ],
      disallow: ["/pesan/status", "/"],
    },
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
  };
}
