"use client";

import { useTranslations } from "next-intl";
import { SiteHeader } from "@/components/shared/site-header";
import { SiteFooter } from "@/components/shared/site-footer";
import { HomeHero } from "@/components/home/home-hero";
import { HomeContent } from "@/components/home/home-content";
import { FaqSection } from "@/components/shared/faq-section";
import { CtaSection } from "@/components/shared/cta-section";

export function HomeClient() {
  const t = useTranslations("Home");
  const faqs = [1, 2, 3, 4, 5].map((number) => ({
    question: t(`faq${number}Q`),
    answer: t(`faq${number}A`),
  }));

  return (
    <main className="noise min-h-screen overflow-hidden">
      <SiteHeader />
      <HomeHero />
      <HomeContent />
      <FaqSection eyebrow={t("faqEyebrow")} title={t("faqTitle")} items={faqs} pokerDecor />
      <CtaSection title={t("ctaTitle")} body={t("ctaBody")} label={t("cta")} href="#crear-sala" pokerDecor />
      <SiteFooter />
    </main>
  );
}
