import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { siteUrl } from "@/lib/site";
import { routing, type Locale } from "@/i18n/routing";
import type { PublicPathname } from "@/lib/seo";

const publicPages: Array<{
  pathname: PublicPathname;
  lastModified: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
  images?: string[];
}> = [
  {
    pathname: "/",
    lastModified: "2026-09-18",
    changeFrequency: "weekly",
    priority: 1,
    images: [`${siteUrl}/brand/readme-hero.png`],
  },
  {
    pathname: "/planning-poker",
    lastModified: "2026-09-18",
    changeFrequency: "monthly",
    priority: 0.9,
  },
  {
    pathname: "/story-points",
    lastModified: "2026-09-18",
    changeFrequency: "monthly",
    priority: 0.9,
  },
  {
    pathname: "/agile-estimation",
    lastModified: "2026-09-18",
    changeFrequency: "monthly",
    priority: 0.85,
  },
  {
    pathname: "/estimation-scales",
    lastModified: "2026-09-21",
    changeFrequency: "monthly",
    priority: 0.9,
  },
  {
    pathname: "/privacy",
    lastModified: "2026-09-18",
    changeFrequency: "yearly",
    priority: 0.3,
  },
  {
    pathname: "/cookies",
    lastModified: "2026-09-18",
    changeFrequency: "yearly",
    priority: 0.3,
  },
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
        lastModified: page.lastModified,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: { languages },
        ...(page.images ? { images: page.images } : {}),
      });
    }
  }

  return entries;
}
