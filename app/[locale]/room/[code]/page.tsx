import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { RoomClient } from "@/components/room-client";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Room" });
  return {
    title: t("joinTitle"),
    robots: { index: false, follow: false },
  };
}

export default async function RoomPage({ params }: { params: Promise<{ code: string; locale: Locale }> }) {
  const { code, locale } = await params;
  setRequestLocale(locale);
  return <RoomClient code={code.toUpperCase()} />;
}
