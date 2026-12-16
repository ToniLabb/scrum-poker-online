"use client";

import { ArrowRight, Check, Clock3, Link2, ShieldCheck, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PricingSection } from "@/components/home/pricing-section";

export function HomeContent() {
  const t = useTranslations("Home");
  return (
    <>
      <FeatureBand />
      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[.9fr_1.1fr] lg:px-10 lg:py-28">
        <div>
          <Eyebrow>{t("whatEyebrow")}</Eyebrow>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{t("whatTitle")}</h2>
        </div>
        <div className="space-y-5 text-base leading-8 text-[var(--muted)]">
          <p>{t("whatP1")}</p>
          <p>{t("whatP2")}</p>
        </div>
      </section>
      <HowItWorks />
      <EstimationScales />
      <TopicCards />
      <Audience />
      <PricingSection />
      <Resources />
    </>
  );
}

function EstimationScales() {
  const t = useTranslations("Home");
  const scales = ["Fibonacci", "Modified Fibonacci", "T-Shirt Sizes", "Powers of 2", "Linear 1–10"];
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
      <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
        <div>
          <Eyebrow>{t("scalesEyebrow")}</Eyebrow>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{t("scalesTitle")}</h2>
          <p className="mt-4 max-w-2xl leading-8 text-[var(--muted)]">{t("scalesBody")}</p>
        </div>
        <Link
          className="inline-flex items-center gap-2 font-semibold text-[var(--accent-strong)] hover:underline"
          href="/estimation-scales"
        >
          {t("scalesLink")} <ArrowRight className="size-4" />
        </Link>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        {scales.map((scale) => (
          <span
            className="surface-card rounded-xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-sm font-semibold"
            key={scale}
          >
            {scale}
          </span>
        ))}
      </div>
    </section>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm font-bold tracking-[.18em] text-[var(--accent-strong)] uppercase">{children}</p>
  );
}

function FeatureBand() {
  const t = useTranslations("Home");
  const items = [
    [Link2, t("featureShare"), t("featureShareBody")],
    [ShieldCheck, t("featureVote"), t("featureVoteBody")],
    [Users, t("featureDiscuss"), t("featureDiscussBody")],
    [Clock3, t("featureMove"), t("featureMoveBody")],
  ] as const;
  return (
    <section className="border-y border-[var(--border)] bg-[var(--feature-band)]">
      <div className="feature-flow mx-auto grid max-w-7xl gap-8 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6 lg:px-10 lg:py-20">
        {items.map(([Icon, title, body]) => (
          <div
            className="feature-flow__item relative flex flex-col items-center px-3 py-5 text-center"
            key={title}
          >
            <span className="mb-5 grid size-14 place-items-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-strong)] shadow-sm lg:size-16">
              <Icon className="size-6 lg:size-7" strokeWidth={2.2} />
            </span>
            <h2 className="text-lg font-bold lg:text-xl">{title}</h2>
            <p className="mt-2 max-w-64 text-sm leading-6 text-slate-500 lg:text-base">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const t = useTranslations("Home");
  const steps = [1, 2, 3, 4, 5].map((number) => ({
    number: String(number).padStart(2, "0"),
    title: t(`step${number}Title`),
    body: t(`step${number}Body`),
  }));
  return (
    <section className="border-y border-[var(--border)] bg-[var(--feature-band)]">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
        <div className="max-w-2xl">
          <Eyebrow>{t("howEyebrow")}</Eyebrow>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{t("howTitle")}</h2>
        </div>
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step) => (
            <li
              className="surface-card group rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6"
              key={step.number}
            >
              <span className="step-card relative grid h-12 w-9 place-items-center text-xs font-black text-[var(--accent-strong)] transition-transform duration-200 group-hover:-translate-y-1 group-hover:-rotate-2">
                {step.number}
              </span>
              <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function TopicCards() {
  const t = useTranslations("Home");
  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-6 py-20 lg:grid-cols-2 lg:px-10 lg:py-28">
      {[
        [t("vsTitle"), t("vsBody"), t("vsLink"), "/planning-poker"],
        [t("fibTitle"), t("fibBody"), t("fibLink"), "/story-points"],
      ].map(([title, body, label, href]) => (
        <div
          className="surface-card rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-8"
          key={href}
        >
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
          <p className="mt-4 leading-8 text-[var(--muted)]">{body}</p>
          <Link
            className="mt-6 inline-flex items-center gap-2 font-semibold text-[var(--accent-strong)] hover:underline"
            href={href as "/planning-poker" | "/story-points"}
          >
            {label} <ArrowRight className="size-4" />
          </Link>
        </div>
      ))}
    </section>
  );
}

function Audience() {
  const t = useTranslations("Home");
  return (
    <section className="border-y border-[var(--border)] bg-[var(--feature-band)]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:px-10 lg:py-24">
        <div>
          <Eyebrow>{t("audienceEyebrow")}</Eyebrow>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{t("remoteTitle")}</h2>
          <p className="mt-6 max-w-xl leading-8 text-[var(--muted)]">{t("remoteBody")}</p>
          <p className="mt-4 max-w-xl leading-8 text-[var(--muted)]">{t("audienceBody")}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[1, 2, 3, 4, 5, 6].map((number) => (
            <div
              className="surface-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5"
              key={number}
            >
              <Check className="size-5 text-[var(--accent-strong)]" strokeWidth={2.6} />
              <h3 className="mt-4 font-bold">{t(`value${number}Title`)}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{t(`value${number}Body`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Resources() {
  const t = useTranslations("Home");
  const resources = [
    ["/planning-poker", t("resourcePlanning"), t("resourcePlanningBody")],
    ["/story-points", t("resourceStory"), t("resourceStoryBody")],
    ["/agile-estimation", t("resourceAgile"), t("resourceAgileBody")],
    ["/estimation-scales", t("resourceScales"), t("resourceScalesBody")],
  ] as const;
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-28">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("resourcesTitle")}</h2>
        <p className="mt-4 leading-8 text-[var(--muted)]">{t("resourcesBody")}</p>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {resources.map(([href, title, body]) => (
          <Link
            className="resource-fold surface-card relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 transition hover:-translate-y-0.5 hover:border-[var(--accent-border)]"
            href={href}
            key={href}
          >
            <h3 className="text-lg font-bold">{title}</h3>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{body}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-strong)]">
              <ArrowRight className="size-4" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
