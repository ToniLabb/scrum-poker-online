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
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly" as const, priority: 0.2 },
    { url: `${siteUrl}/cookies`, changeFrequency: "yearly" as const, priority: 0.2 },
    { url: `${siteUrl}/es/privacy`, changeFrequency: "yearly" as const, priority: 0.2 },
    { url: `${siteUrl}/es/cookies`, changeFrequency: "yearly" as const, priority: 0.2 },
  ];
}
