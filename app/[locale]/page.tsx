import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { HomeClient } from "@/components/home-client";
import { siteUrl } from "@/lib/site";
import type { Locale } from "@/i18n/routing";

const seo = {
  es: {
    title: "Poker Scrum Online Gratis y Sin Registro | Planning Poker",
    description:
      "Poker Scrum online gratis y sin registro. Crea una sala de Planning Poker, comparte el enlace, vota en secreto y revela las estimaciones en tiempo real.",
    ogTitle: "Poker Scrum online gratis y sin registro",
    ogDescription: "Crea una sala gratis, comparte el enlace y estima con tu equipo en tiempo real.",
  },
  en: {
    title: "Free Online Scrum Poker – No Sign-Up | Planning Poker",
    description:
      "Free online Scrum Poker with no sign-up. Create a Planning Poker room, share the link, vote privately and reveal estimates in real time.",
    ogTitle: "Free online Scrum Poker with no sign-up",
    ogDescription: "Create a free room, share the link and estimate with your team in real time.",
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const content = seo[locale];
  const pathname = locale === "en" ? "/" : "/es";
  return {
    title: { absolute: content.title },
    description: content.description,
    alternates: {
      canonical: pathname,
      languages: { es: "/es", en: "/", "x-default": "/" },
    },
    openGraph: {
      type: "website",
      locale: locale === "es" ? "es_ES" : "en_US",
      url: pathname,
      siteName: "PokerScrum",
      title: content.ogTitle,
      description: content.ogDescription,
      images: [
        {
          url: "/brand/pokerscrum-icon-master.png",
          width: 1254,
          height: 1254,
          alt: "PokerScrum online",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: content.ogTitle,
      description: content.ogDescription,
      images: ["/brand/pokerscrum-icon-master.png"],
    },
  };
}

function getStructuredData(locale: Locale) {
  const isSpanish = locale === "es";
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "PokerScrum",
    url: isSpanish ? `${siteUrl}/es` : siteUrl,
    inLanguage: locale,
    description: isSpanish
      ? "Poker Scrum online gratis y sin registro para estimar en tiempo real."
      : "Free online Scrum Poker with no sign-up for real-time estimation.",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    browserRequirements: "JavaScript and a modern web browser",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "EUR",
    },
    featureList: isSpanish
      ? [
          "Planning Poker en tiempo real",
          "Votos secretos",
          "Gratis y sin registro",
          "Roles de votante y observador",
        ]
      : ["Real-time Planning Poker", "Private voting", "Free with no sign-up", "Voter and observer roles"],
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const structuredData = getStructuredData(locale);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <HomeClient />
    </>
  );
}
