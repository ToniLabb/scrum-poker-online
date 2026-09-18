import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { siteUrl } from "@/lib/site";
import { routing, type Locale } from "@/i18n/routing";

type PublicPathname = "/" | "/privacy" | "/cookies";

export default function sitemap(): MetadataRoute.Sitemap {
  const urlFor = (locale: Locale, pathname: PublicPathname) =>
    `${siteUrl}${getPathname({ locale, href: pathname })}`;
  const entries: MetadataRoute.Sitemap = [];

  for (const pathname of ["/", "/privacy", "/cookies"] as const) {
    const languages = Object.fromEntries(routing.locales.map((locale) => [locale, urlFor(locale, pathname)]));
    languages["x-default"] = urlFor("en", pathname);
    for (const locale of routing.locales) {
      entries.push({
        url: urlFor(locale, pathname),
        changeFrequency: pathname === "/" ? "monthly" : "yearly",
        priority: pathname === "/" ? 1 : 0.2,
        alternates: { languages },
      });
    }
  }
  return entries;
}
