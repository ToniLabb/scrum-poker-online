import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { siteName, siteUrl } from "@/lib/site";

export type PublicPathname =
  | "/"
  | "/privacy"
  | "/cookies"
  | "/planning-poker"
  | "/story-points"
  | "/agile-estimation"
  | "/estimation-scales";

export const openGraphLocales = {
  en: "en_US",
  es: "es_ES",
  pt: "pt_PT",
  de: "de_DE",
  it: "it_IT",
  fr: "fr_FR",
  sv: "sv_SE",
  da: "da_DK",
  nb: "nb_NO",
  fi: "fi_FI",
  is: "is_IS",
} as const;

export function localizedPath(locale: Locale, href: PublicPathname) {
  return getPathname({ locale, href });
}

export function absoluteUrl(locale: Locale, href: PublicPathname) {
  const path = localizedPath(locale, href);
  return path === "/" ? siteUrl : `${siteUrl}${path}`;
}

export function languageAlternates(href: PublicPathname) {
  const languages = Object.fromEntries(
    routing.locales.map((locale) => [locale, localizedPath(locale, href)]),
  ) as Record<string, string>;
  languages["x-default"] = localizedPath("en", href);
  return languages;
}

export function buildPageMetadata({
  locale,
  href,
  title,
  description,
  ogTitle,
  ogDescription,
  noIndex = false,
}: {
  locale: Locale;
  href: PublicPathname;
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  noIndex?: boolean;
}): Metadata {
  const pathname = localizedPath(locale, href);
  const socialTitle = ogTitle ?? title;
  const socialDescription = ogDescription ?? description;

  return {
    title: { absolute: title },
    description,
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
            googleBot: {
              index: false,
              follow: false,
            },
          },
        }
      : {
          alternates: {
            canonical: pathname,
            languages: languageAlternates(href),
          },
        }),
    openGraph: {
      type: "website",
      locale: openGraphLocales[locale],
      url: pathname,
      siteName,
      title: socialTitle,
      description: socialDescription,
      images: [
        {
          url: "/brand/scrum-poker-icon-master.png",
          width: 1254,
          height: 1254,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: ["/brand/scrum-poker-icon-master.png"],
    },
  };
}

export function faqJsonLd(
  locale: Locale,
  href: PublicPathname,
  items: Array<{ question: string; answer: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${absoluteUrl(locale, href)}#faq`,
    inLanguage: locale,
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  };
}

export function webPageJsonLd({
  locale,
  href,
  title,
  description,
}: {
  locale: Locale;
  href: PublicPathname;
  title: string;
  description: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": absoluteUrl(locale, href),
    url: absoluteUrl(locale, href),
    name: title,
    description,
    inLanguage: locale,
    isPartOf: {
      "@type": "WebSite",
      name: siteName,
      url: siteUrl,
    },
  };
}
