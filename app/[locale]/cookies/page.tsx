import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/legal-page";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "CookiePolicy" });
  return { title: t("title") };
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
