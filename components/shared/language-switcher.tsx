"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useLocale } from "next-intl";
import { useParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

const languages: Array<{ locale: Locale; flag: string; label: string }> = [
  { locale: "en", flag: "🇬🇧", label: "English" },
  { locale: "es", flag: "🇪🇸", label: "Español" },
  { locale: "pt", flag: "🇵🇹", label: "Português" },
  { locale: "de", flag: "🇩🇪", label: "Deutsch" },
  { locale: "it", flag: "🇮🇹", label: "Italiano" },
  { locale: "fr", flag: "🇫🇷", label: "Français" },
  { locale: "sv", flag: "🇸🇪", label: "Svenska" },
  { locale: "da", flag: "🇩🇰", label: "Dansk" },
  { locale: "nb", flag: "🇳🇴", label: "Norsk" },
  { locale: "fi", flag: "🇫🇮", label: "Suomi" },
  { locale: "is", flag: "🇮🇸", label: "Íslenska" },
];

export function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const params = useParams<{ code?: string }>();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = languages.find((language) => language.locale === locale) ?? languages[0];

  useEffect(() => {
    function close(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function select(nextLocale: Locale) {
    if (pathname === "/room/[code]" && params.code) {
      router.replace({ pathname, params: { code: params.code } }, { locale: nextLocale });
    } else {
      router.replace(
        pathname as "/" | "/privacy" | "/cookies" | "/planning-poker" | "/story-points" | "/agile-estimation",
        { locale: nextLocale },
      );
    }
    setOpen(false);
  }

  return (
    <div className="relative z-[60]" ref={ref}>
      <button
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select language"
        className="flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--subtle)] px-2.5 text-[var(--foreground)] transition hover:brightness-110 sm:min-w-32 sm:justify-start sm:px-3"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        <span className="text-lg leading-none">{current.flag}</span>
        <span className="hidden flex-1 text-left text-sm font-semibold sm:block">{current.label}</span>
        <ChevronDown
          className={`absolute right-0.5 bottom-0.5 size-2.5 text-[var(--muted)] transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          className="absolute top-full right-0 z-[70] mt-2 flex w-12 flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--panel)] p-1 shadow-2xl backdrop-blur-xl sm:w-44"
          role="listbox"
        >
          {languages.map((language) => (
            <button
              aria-selected={locale === language.locale}
              aria-label={language.label}
              className={`flex h-10 w-full items-center justify-center gap-3 rounded-lg px-2 text-lg transition sm:justify-start ${
                locale === language.locale
                  ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                  : "text-[var(--foreground)] hover:bg-[var(--subtle)]"
              }`}
              key={language.locale}
              onClick={() => select(language.locale)}
              role="option"
              type="button"
            >
              <span>{language.flag}</span>
              <span className="hidden flex-1 text-left text-sm font-medium sm:block">{language.label}</span>
              {locale === language.locale && <Check className="hidden size-4 sm:block" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
