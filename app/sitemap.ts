import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    es: `${siteUrl}/es`,
    en: siteUrl,
    "x-default": siteUrl,
  };

  return [
    { url: siteUrl, changeFrequency: "weekly" as const, priority: 1, alternates: { languages } },
    { url: `${siteUrl}/es`, changeFrequency: "weekly" as const, priority: 1, alternates: { languages } },
  ];
}
