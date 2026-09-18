import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import "../globals.css";
import { routing } from "@/i18n/routing";
import { siteName, siteUrl } from "@/lib/site";
import { CookieConsent } from "@/components/cookie-consent";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ScrumPoker",
    template: `%s | ${siteName}`,
  },
  applicationName: siteName,
  verification: {
    google: "LrvdBTxyl61g4xROUcyU5LyGYJkTq63yjY6yyI6ldBM",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  const cookieStore = await cookies();
  const themeCookie = cookieStore.get("scrum-poker-theme")?.value;
  const initialTheme = themeCookie === "light" ? "light" : themeCookie === "dark" ? "dark" : undefined;

  return (
    <html
      data-theme={initialTheme}
      lang={locale}
      style={initialTheme ? { colorScheme: initialTheme } : undefined}
      suppressHydrationWarning
    >
      <head />
      <body suppressHydrationWarning>
        <NextIntlClientProvider messages={messages}>
          {children}
          <CookieConsent />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
