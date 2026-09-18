import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { siteUrl } from "@/lib/site";
import { routing, type Locale } from "@/i18n/routing";
import type { PublicPathname } from "@/lib/seo";

const publicPages: Array<{
  pathname: PublicPathname;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { pathname: "/", changeFrequency: "weekly", priority: 1 },
  { pathname: "/planning-poker", changeFrequency: "monthly", priority: 0.9 },
  { pathname: "/story-points", changeFrequency: "monthly", priority: 0.9 },
  { pathname: "/agile-estimation", changeFrequency: "monthly", priority: 0.85 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const urlFor = (locale: Locale, pathname: PublicPathname) =>
    `${siteUrl}${getPathname({ locale, href: pathname })}`;
  const entries: MetadataRoute.Sitemap = [];

  for (const page of publicPages) {
    const languages = Object.fromEntries(
      routing.locales.map((locale) => [locale, urlFor(locale, page.pathname)]),
    );
    languages["x-default"] = urlFor("en", page.pathname);

    for (const locale of routing.locales) {
      entries.push({
        url: urlFor(locale, page.pathname),
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: { languages },
      });
    }
  }

  return entries;
}
