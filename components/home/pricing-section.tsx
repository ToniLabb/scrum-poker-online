"use client";

import { Check, Coffee, ExternalLink, Heart, Pizza, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { getSupportUrl } from "@/lib/support";

const FEATURES = [
  "featureRooms",
  "featureRealtime",
  "featureVoting",
  "featureDecks",
  "featureRoles",
  "featureTickets",
  "featureAutoReveal",
  "featureTimer",
  "featureHistory",
  "featureStats",
  "featureThemes",
  "featureResponsive",
  "featureNoCard",
] as const;

export function PricingSection() {
  const t = useTranslations("Pricing");
  const supportOptions = [
    { amount: 3 as const, label: "supportCoffee" as const, Icon: Coffee },
    { amount: 5 as const, label: "supportSlice" as const, Icon: Pizza },
    { amount: 10 as const, label: "supportProject" as const, Icon: Heart },
  ];

  return (
    <section
      id="pricing"
      className="relative isolate scroll-mt-4 overflow-hidden border-y border-[var(--border)] bg-[var(--feature-band)]"
    >
      <div
        aria-hidden="true"
        className="absolute top-1/3 left-[-10rem] size-80 rounded-full bg-indigo-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute right-[-10rem] bottom-12 size-80 rounded-full bg-cyan-400/10 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold tracking-[.18em] text-[var(--accent-strong)] uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-4 text-4xl font-black tracking-[-.04em] text-balance sm:text-5xl">
            {t("title")}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[var(--muted)]">{t("intro")}</p>
        </div>

        <div className="relative mx-auto mt-12 max-w-5xl">
          <PricingDecor />
          <article className="surface-card relative z-10 mx-auto max-w-md overflow-hidden rounded-3xl border border-[var(--accent-border)] bg-[var(--panel)]">
            <div className="p-7 sm:p-10">
              <p className="text-center text-sm font-bold tracking-[.16em] text-[var(--accent-strong)] uppercase">
                {t("plan")}
              </p>
              <div className="mt-5 flex flex-wrap items-end justify-center gap-x-3 gap-y-1 text-center">
                <span className="text-6xl font-black tracking-[-.06em] sm:text-7xl">€0</span>
                <span className="pb-2 text-lg font-semibold text-[var(--muted)]">/ {t("forever")}</span>
              </div>
              <ul className="mt-8 space-y-4 border-t border-[var(--border)] pt-8">
                {FEATURES.map((feature) => (
                  <li className="flex gap-3 leading-6" key={feature}>
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                      <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span>{t(feature)}</span>
                  </li>
                ))}
              </ul>
              <Button asChild className="mt-9 w-full" size="lg">
                <a href="#crear-sala">{t("cta")}</a>
              </Button>
            </div>

            <div className="border-t border-[var(--border)] bg-[var(--subtle)] p-7 sm:p-10">
              <div className="flex items-center gap-3">
                <Heart className="size-5 text-[var(--accent-strong)]" aria-hidden="true" />
                <h3 className="text-xl font-bold">{t("supportTitle")}</h3>
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{t("supportBody")}</p>
              <div className="mt-6 grid grid-cols-1 gap-3">
                {supportOptions.map(({ amount, label, Icon }) => (
                  <Button asChild variant="secondary" className="w-full justify-between px-4" key={amount}>
                    <a
                      href={getSupportUrl(amount)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t("supportAmountLabel", { amount })}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <Icon className="size-4 shrink-0 text-[var(--accent-strong)]" aria-hidden="true" />
                        <span>{t(label)}</span>
                      </span>
                      <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </Button>
                ))}
                <Button asChild variant="secondary" className="w-full justify-between px-4">
                  <a
                    href={getSupportUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("customLabel")}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Sparkles className="size-4 shrink-0 text-[var(--accent-strong)]" aria-hidden="true" />
                      <span>{t("custom")}</span>
                    </span>
                    <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </Button>
              </div>
              <p className="mt-5 text-sm leading-6 text-[var(--muted)]">{t("supportNote")}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function PricingDecor() {
  const cards = [
    { value: "3", suit: "♠", position: "left-8 top-16 -rotate-12" },
    { value: "8", suit: "♦", position: "left-20 bottom-20 rotate-8" },
    { value: "13", suit: "♣", position: "right-5 top-24 rotate-12" },
    { value: "?", suit: "♥", position: "right-20 bottom-16 -rotate-8" },
  ];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
      {cards.map((card) => (
        <span
          className={`surface-card absolute flex h-36 w-24 flex-col justify-between rounded-2xl border border-[var(--accent-border)] bg-[var(--panel)] p-3 text-xl font-black text-[var(--accent-strong)] opacity-55 shadow-xl ${card.position}`}
          key={`${card.value}-${card.suit}`}
        >
          <span>{card.value}</span>
          <span className="self-center text-3xl">{card.suit}</span>
          <span className="rotate-180 self-end">{card.value}</span>
        </span>
      ))}
    </div>
  );
}
