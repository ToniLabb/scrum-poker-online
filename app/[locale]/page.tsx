import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HomeClient } from "@/components/home-client";
import { siteUrl } from "@/lib/site";
import type { Locale } from "@/i18n/routing";

const seo = {
  es: {
    title: "ScrumPoker Online Gratis y Sin Registro | Planning Poker",
    description:
      "ScrumPoker online gratis y sin registro. Crea una sala de Planning Poker, comparte el enlace, vota en secreto y revela las estimaciones en tiempo real.",
    ogTitle: "ScrumPoker online gratis y sin registro",
    ogDescription: "Crea una sala gratis, comparte el enlace y estima con tu equipo en tiempo real.",
  },
  en: {
    title: "Free Online ScrumPoker – No Sign-Up | Planning Poker",
    description:
      "Free online ScrumPoker with no sign-up. Create a Planning Poker room, share the link, vote privately and reveal estimates in real time.",
    ogTitle: "Free online ScrumPoker with no sign-up",
    ogDescription: "Create a free room, share the link and estimate with your team in real time.",
  },
  pt: {
    title: "ScrumPoker Online Grátis e Sem Registo | Planning Poker",
    description:
      "ScrumPoker online grátis e sem registo. Crie uma sala de Planning Poker, partilhe a ligação e revele estimativas em tempo real.",
    ogTitle: "ScrumPoker online grátis e sem registo",
    ogDescription: "Crie uma sala grátis, partilhe a ligação e estime com a sua equipa em tempo real.",
  },
  de: {
    title: "ScrumPoker Online Kostenlos Ohne Anmeldung | Planning Poker",
    description:
      "Kostenloses Online-ScrumPoker ohne Anmeldung. Erstelle einen Planning-Poker-Raum, teile den Link und decke Schätzungen in Echtzeit auf.",
    ogTitle: "Kostenloses Online-ScrumPoker ohne Anmeldung",
    ogDescription: "Erstelle einen kostenlosen Raum und schätze mit deinem Team in Echtzeit.",
  },
  it: {
    title: "ScrumPoker Online Gratis Senza Registrazione | Planning Poker",
    description:
      "ScrumPoker online gratis e senza registrazione. Crea una stanza di Planning Poker, condividi il link e rivela le stime in tempo reale.",
    ogTitle: "ScrumPoker online gratis e senza registrazione",
    ogDescription: "Crea una stanza gratuita e stima con il tuo team in tempo reale.",
  },
  fr: {
    title: "ScrumPoker en Ligne Gratuit Sans Inscription | Planning Poker",
    description:
      "ScrumPoker en ligne gratuit et sans inscription. Créez une salle de Planning Poker, partagez le lien et révélez les estimations en temps réel.",
    ogTitle: "ScrumPoker en ligne gratuit sans inscription",
    ogDescription: "Créez une salle gratuite et estimez avec votre équipe en temps réel.",
  },
} as const;

const localePaths = { en: "/", es: "/es", pt: "/pt", de: "/de", it: "/it", fr: "/fr" } as const;
const openGraphLocales = {
  en: "en_US",
  es: "es_ES",
  pt: "pt_PT",
  de: "de_DE",
  it: "it_IT",
  fr: "fr_FR",
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const content = seo[locale];
  const pathname = localePaths[locale];
  return {
    title: { absolute: content.title },
    description: content.description,
    alternates: {
      canonical: pathname,
      languages: { ...localePaths, "x-default": "/" },
    },
    openGraph: {
      type: "website",
      locale: openGraphLocales[locale],
      url: pathname,
      siteName: "ScrumPoker",
      title: content.ogTitle,
      description: content.ogDescription,
      images: [
        {
          url: "/brand/scrum-poker-icon-master.png",
          width: 1254,
          height: 1254,
          alt: "ScrumPoker online",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: content.ogTitle,
      description: content.ogDescription,
      images: ["/brand/scrum-poker-icon-master.png"],
    },
  };
}

type FaqItem = { question: string; answer: string };

function getStructuredData(locale: Locale, faqItems: FaqItem[], features: string[]) {
  const pageUrl = `${siteUrl}${localePaths[locale] === "/" ? "" : localePaths[locale]}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${pageUrl}#app`,
        name: "ScrumPoker",
        url: pageUrl,
        inLanguage: locale,
        description: seo[locale].description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        browserRequirements: "JavaScript and a modern web browser",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "EUR",
        },
        featureList: features,
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        inLanguage: locale,
        mainEntity: faqItems.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: {
            "@type": "Answer",
            text: answer,
          },
        })),
      },
    ],
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const faqItems = [1, 2, 3, 4, 5].map((number) => ({
    question: t(`faq${number}Q`),
    answer: t(`faq${number}A`),
  }));
  const structuredData = getStructuredData(locale, faqItems, [
    t("featureShareBody"),
    t("featureVoteBody"),
    t("value1Title"),
    t("value3Body"),
  ]);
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
