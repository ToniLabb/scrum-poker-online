import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SeoArticle } from "@/components/shared/seo-article";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata, faqJsonLd, webPageJsonLd } from "@/lib/seo";

function homeCtaHref(locale: Locale) {
  const path = getPathname({ locale, href: "/" });
  return path === "/" ? "/#crear-sala" : `${path}#crear-sala`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "StoryPoints" });
  return buildPageMetadata({
    locale,
    href: "/story-points",
    title: t("metaTitle"),
    description: t("metaDescription"),
    ogTitle: t("ogTitle"),
    ogDescription: t("ogDescription"),
  });
}

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("StoryPoints");
  const faqs = [1, 2, 3, 4, 5].map((number) => ({
    question: t(`faq${number}Q`),
    answer: t(`faq${number}A`),
  }));
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      webPageJsonLd({
        locale,
        href: "/story-points",
        title: t("metaTitle"),
        description: t("metaDescription"),
      }),
      faqJsonLd(locale, "/story-points", faqs),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <SeoArticle
        eyebrow={t("eyebrow")}
        title={t("h1")}
        intro={t("intro")}
        ctaLabel={t("cta")}
        ctaHref={homeCtaHref(locale)}
        sections={[
          { title: t("s1Title"), body: t("s1Body") },
          { title: t("s2Title"), body: t("s2Body") },
          { title: t("s3Title"), body: t("s3Body") },
          { title: t("s4Title"), body: t("s4Body"), bullets: [t("s4B1"), t("s4B2"), t("s4B3"), t("s4B4")] },
          { title: t("s5Title"), body: t("s5Body") },
          {
            title: t("s6Title"),
            body: t("s6Body"),
            bullets: [t("s6B1"), t("s6B2"), t("s6B3"), t("s6B4"), t("s6B5"), t("s6B6")],
          },
          { title: t("s7Title"), body: t("s7Body") },
          { title: t("s8Title"), body: t("s8Body") },
          { title: t("s9Title"), body: t("s9Body"), bullets: [t("s9B1"), t("s9B2"), t("s9B3"), t("s9B4")] },
        ]}

        faqEyebrow={t("faqEyebrow")}
        faqTitle={t("faqTitle")}
        faqs={faqs}
        relatedTitle={t("relatedTitle")}
        relatedLinks={[
          { href: "/", label: t("relatedHome"), description: t("relatedHomeBody") },
          { href: "/planning-poker", label: t("relatedPlanning"), description: t("relatedPlanningBody") },
          { href: "/agile-estimation", label: t("relatedAgile"), description: t("relatedAgileBody") },
          {
            href: "/estimation-scales",
            label: "Story Point scales",
            description: "Choose between Fibonacci, T-Shirt Sizes and other relative scales.",
          },
        ]}

        finalCtaTitle={t("finalCtaTitle")}
        finalCtaBody={t("finalCtaBody")}
        finalCtaLabel={t("finalCtaLabel")}
      />
    </>
  );
}
