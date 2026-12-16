import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/shared/legal-page";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "CookiePolicy" });
  return buildPageMetadata({
    locale,
    href: "/cookies",
    title: `${t("title")} | ScrumPoker`,
    description: t("s1Body"),
    noIndex: true,
  });
}

export default async function CookiesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("CookiePolicy");
  return (
    <LegalPage
      title={t("title")}
      updated={t("updated")}
      sections={[1, 2, 3, 4, 5, 6].map((number) => ({
        title: t(`s${number}Title`),
        body: t(`s${number}Body`),
      }))}
    />
  );
}
