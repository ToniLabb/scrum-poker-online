"use client";

import { useState } from "react";
import { Check, ChevronDown, ExternalLink, Heart } from "lucide-react";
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
  const [supportAmount, setSupportAmount] = useState<"3" | "5" | "10" | "custom">("3");
  const [supportSelectOpen, setSupportSelectOpen] = useState(false);
  const supportOptions = [
    { amount: 3 as const, label: "supportCoffee" as const },
    { amount: 5 as const, label: "supportSlice" as const },
    { amount: 10 as const, label: "supportProject" as const },
  ];
  const supportUrl = getSupportUrl(
    supportAmount === "custom" ? undefined : (Number(supportAmount) as 3 | 5 | 10),
  );
  const selectedSupport = supportOptions.find(({ amount }) => String(amount) === supportAmount);
  const selectedSupportLabel = selectedSupport
    ? `${t(selectedSupport.label)} — €${selectedSupport.amount}`
    : t("custom");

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
      <div className="relative mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold tracking-[.18em] text-[var(--accent-strong)] uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-4 text-4xl font-black tracking-[-.04em] text-balance sm:text-5xl">
            {t("title")}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[var(--muted)]">{t("intro")}</p>
        </div>

        <div className="relative mx-auto mt-10 max-w-5xl">
          <article className="surface-card relative z-10 grid overflow-hidden rounded-3xl border border-[var(--accent-border)] bg-[var(--panel)] lg:grid-cols-[minmax(0,1fr)_330px]">
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
                <div>
                  <p className="text-sm font-bold tracking-[.16em] text-[var(--accent-strong)] uppercase">
                    {t("plan")}
                  </p>
                  <div className="mt-2 flex items-end gap-2">
                    <span className="text-5xl font-black tracking-[-.06em]">€0</span>
                    <span className="pb-1 text-base font-semibold text-[var(--muted)]">/ {t("forever")}</span>
                  </div>
                </div>
                <Button asChild size="lg">
                  <a href="#crear-sala">{t("cta")}</a>
                </Button>
              </div>
              <ul className="mt-6 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {FEATURES.map((feature) => (
                  <li className="flex gap-2.5 leading-5" key={feature}>
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                      <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span>{t(feature)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-[var(--border)] bg-[var(--subtle)] p-6 sm:p-8 lg:border-t-0 lg:border-l">
              <div className="flex items-center gap-3">
                <Heart className="size-5 text-[var(--accent-strong)]" aria-hidden="true" />
                <h3 className="text-xl font-bold">{t("supportTitle")}</h3>
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{t("supportBody")}</p>
              <div className="mt-5 text-sm font-semibold">
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={supportSelectOpen}
                  onClick={() => setSupportSelectOpen((open) => !open)}
                  className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-2.5 text-left text-[var(--foreground)] transition outline-none focus-visible:border-[var(--accent-strong)] focus-visible:ring-2 focus-visible:ring-indigo-400/30"
                >
                  <span>{selectedSupportLabel}</span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-[var(--muted)] transition ${supportSelectOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>
                {supportSelectOpen && (
                  <div
                    className="mt-2 space-y-1 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-1.5 shadow-lg"
                    role="listbox"
                    aria-label={t("custom")}
                  >
                    {[
                      ...supportOptions.map(({ amount, label }) => ({
                        value: String(amount) as "3" | "5" | "10",
                        label: `${t(label)} — €${amount}`,
                      })),
                      { value: "custom" as const, label: t("custom") },
                    ].map((option) => (
                      <button
                        type="button"
                        role="option"
                        aria-selected={supportAmount === option.value}
                        key={option.value}
                        onClick={() => {
                          setSupportAmount(option.value);
                          setSupportSelectOpen(false);
                        }}
                        className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition ${
                          supportAmount === option.value
                            ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                            : "hover:bg-[var(--subtle)]"
                        }`}
                      >
                        <span>{option.label}</span>
                        {supportAmount === option.value && (
                          <Check className="size-4 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-3">
                <Button asChild className="w-full justify-between px-4">
                  <a
                    href={supportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      supportAmount === "custom"
                        ? t("customLabel")
                        : t("supportAmountLabel", { amount: Number(supportAmount) })
                    }
                  >
                    <span>{t("supportAction")}</span>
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
