import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { routing, type Locale } from "@/i18n/routing";

export default function sitemap(): MetadataRoute.Sitemap {
  const urlFor = (locale: Locale, path = "") => `${siteUrl}${locale === "en" ? "" : `/${locale}`}${path}`;
  const entries: MetadataRoute.Sitemap = [];

  for (const path of ["", "/privacy", "/cookies"] as const) {
    const languages = Object.fromEntries(routing.locales.map((locale) => [locale, urlFor(locale, path)]));
    languages["x-default"] = urlFor("en", path);
    for (const locale of routing.locales) {
      entries.push({
        url: urlFor(locale, path),
        changeFrequency: path ? "yearly" : "weekly",
        priority: path ? 0.2 : 1,
        alternates: { languages },
      });
    }
  }
  return entries;
}
