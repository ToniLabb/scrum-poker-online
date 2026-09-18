import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HomeClient } from "@/components/home-client";
import type { Locale } from "@/i18n/routing";
import { absoluteUrl, buildPageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });
  return buildPageMetadata({
    locale,
    href: "/",
    title: t("metaTitle"),
    description: t("metaDescription"),
    ogTitle: t("ogTitle"),
    ogDescription: t("ogDescription"),
  });
}

type FaqItem = { question: string; answer: string };

function getStructuredData(locale: Locale, faqItems: FaqItem[], features: string[], description: string) {
  const pageUrl = absoluteUrl(locale, "/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${pageUrl}#app`,
        name: "ScrumPoker",
        url: pageUrl,
        inLanguage: locale,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        browserRequirements: "Requires JavaScript. Requires HTML5.",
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
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "ScrumPoker",
        inLanguage: locale,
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
  const structuredData = getStructuredData(
    locale,
    faqItems,
    [t("featureShareBody"), t("featureVoteBody"), t("value1Title"), t("value3Body")],
    t("metaDescription"),
  );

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
