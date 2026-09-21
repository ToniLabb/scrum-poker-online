"use client";

import { useLocale, useTranslations } from "next-intl";
import { getPathname, Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Logo } from "@/components/shared/logo";
import { OPEN_COOKIE_SETTINGS_EVENT } from "@/hooks/use-cookie-consent";

export function SiteFooter() {
  const t = useTranslations("Footer");
  const locale = useLocale() as Locale;
  const homePath = getPathname({ locale, href: "/" });
  return (
    <footer className="border-t border-[var(--border)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 text-sm text-[var(--muted)] lg:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            <a
              aria-label="GitHub"
              className="transition hover:text-[var(--accent-strong)]"
              href="https://github.com/ToniLabb"
              rel="noopener noreferrer"
              target="_blank"
            >
              <svg
                className="size-5 transition-transform hover:scale-110"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z"
                  fillRule="evenodd"
                />
              </svg>
            </a>
          </div>
          <div className="flex flex-col gap-5 sm:flex-row sm:gap-10">
            <nav className="flex flex-col gap-2" aria-label={t("resourcesNavigation")}>
              <p className="text-xs font-bold tracking-[.14em] text-[var(--foreground)] uppercase">
                {t("resourcesNavigation")}
              </p>
              <Link className="hover:text-[var(--accent-strong)]" href="/planning-poker">
                {t("planningPoker")}
              </Link>
              <Link className="hover:text-[var(--accent-strong)]" href="/story-points">
                {t("storyPoints")}
              </Link>
              <Link className="hover:text-[var(--accent-strong)]" href="/agile-estimation">
                {t("agileEstimation")}
              </Link>
              <Link className="hover:text-[var(--accent-strong)]" href="/estimation-scales">
                {t("estimationScales")}
              </Link>
              <a
                className="hover:text-[var(--accent-strong)]"
                href={`${homePath === "/" ? "/" : homePath}#pricing`}
              >
                {t("pricing")}
              </a>
            </nav>
            <nav className="flex flex-col gap-2" aria-label={t("legalNavigation")}>
              <p className="text-xs font-bold tracking-[.14em] text-[var(--foreground)] uppercase">
                {t("legalNavigation")}
              </p>
              <Link className="hover:text-[var(--accent-strong)]" href="/privacy">
                {t("privacy")}
              </Link>
              <Link className="hover:text-[var(--accent-strong)]" href="/cookies">
                {t("cookies")}
              </Link>
              <button
                className="w-fit text-left hover:text-[var(--accent-strong)]"
                onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}
                type="button"
              >
                {t("settings")}
              </button>
            </nav>
          </div>
        </div>
        <p>© {new Date().getFullYear()} ScrumPoker</p>
      </div>
    </footer>
  );
}
