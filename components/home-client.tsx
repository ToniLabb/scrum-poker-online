"use client";

import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, Check, Clock3, Link2, ShieldCheck, Sparkles, Users } from "lucide-react";
import { ensureAnonymousSession } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useRouter } from "@/i18n/navigation";

export function HomeClient() {
  const router = useRouter();
  const t = useTranslations("Home");
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [loading, setLoading] = useState<"create" | "join" | null>(null);
  const [error, setError] = useState("");

  async function createRoom() {
    setLoading("create");
    setError("");
    try {
      await ensureAnonymousSession();
      const response = await fetch("/api/rooms", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ displayName: name.trim() || "Facilitator" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "No se pudo crear la sala");
      router.push(`/room/${result.code}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ha ocurrido un error");
      setLoading(null);
    }
  }

  function joinRoom(event: FormEvent) {
    event.preventDefault();
    const code = roomCode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    if (!code) return;
    router.push(`/room/${code}`);
  }

  return (
    <main className="noise min-h-screen overflow-hidden">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <Logo className="text-xl" />
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 pt-12 pb-20 lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:pt-24 lg:pb-28">
        <div>
          <h1 className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2 text-sm font-semibold text-[var(--accent-strong)]">
            <Sparkles className="size-4 shrink-0" strokeWidth={2.4} /> {t("badge")}
          </h1>
          <h2 className="max-w-3xl text-5xl leading-[.98] font-black tracking-[-.045em] sm:text-6xl lg:text-7xl">
            {t("heroTitleLine1")}
            <br />
            <span className="text-indigo-400">{t("heroTitleLine2")}</span>
          </h2>
          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">{t("intro")}</p>

          <div className="mt-9 flex flex-col items-start gap-3 text-sm text-slate-300">
            {[t("benefit1"), t("benefit2"), t("benefit3")].map((item) => (
              <span className="flex items-center gap-2" key={item}>
                <span className="grid size-5 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                  <Check className="size-3.5" strokeWidth={2.8} />
                </span>
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mt-14 lg:mt-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 left-1/2 z-0 flex -translate-x-1/2 items-end"
          >
            {["3", "5", "8", "13", "21"].map((value, index) => (
              <span
                className={`-mx-1 grid h-20 w-14 place-items-center rounded-t-xl border border-[var(--border)] text-lg font-black shadow-lg ${
                  value === "8"
                    ? "z-10 -translate-y-2 bg-indigo-500 text-white"
                    : "bg-[var(--panel)] text-[var(--foreground)]"
                }`}
                key={value}
                style={{
                  transform: `rotate(${(index - 2) * 8}deg) translateY(${Math.abs(index - 2) * 4}px)`,
                }}
              >
                {value}
              </span>
            ))}
          </div>
          <Card id="crear-sala" className="relative z-10 overflow-hidden p-6 sm:p-8">
            <div className="absolute -top-24 -right-20 size-64 rounded-full bg-indigo-500/12 blur-3xl" />
            <div className="relative">
              <h2 className="text-2xl font-bold tracking-tight">{t("startTitle")}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">{t("startBody")}</p>
              <label className="mt-7 block text-sm font-medium text-slate-300" htmlFor="name">
                {t("yourName")}
              </label>
              <Input
                id="name"
                className="mt-2"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("namePlaceholder")}
                maxLength={40}
              />
              <Button className="mt-4 w-full" size="lg" onClick={createRoom} disabled={Boolean(loading)}>
                {loading === "create" ? t("creating") : t("create")}
                <ArrowRight className="size-4" />
              </Button>

              <div className="my-6 flex items-center gap-3 text-xs tracking-[.18em] text-slate-600 uppercase">
                <span className="h-px flex-1 bg-white/8" />
                {t("orJoin")}
                <span className="h-px flex-1 bg-white/8" />
              </div>

              <form className="flex gap-2" onSubmit={joinRoom}>
                <Input
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder={t("roomCode")}
                  maxLength={8}
                />
                <Button type="submit" variant="secondary">
                  {t("join")}
                </Button>
              </form>
              {error && (
                <p className="mt-4 text-sm text-rose-400" role="alert">
                  {error}
                </p>
              )}
            </div>
          </Card>
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--feature-band)]">
        <div className="mx-auto grid max-w-7xl gap-px px-6 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          {[
            [Link2, t("featureShare"), t("featureShareBody")],
            [ShieldCheck, t("featureVote"), t("featureVoteBody")],
            [Users, t("featureDiscuss"), t("featureDiscussBody")],
            [Clock3, t("featureMove"), t("featureMoveBody")],
          ].map(([Icon, title, body]) => {
            const FeatureIcon = Icon as typeof Link2;
            return (
              <div className="p-5" key={String(title)}>
                <span className="mb-4 grid size-11 place-items-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-strong)] shadow-sm">
                  <FeatureIcon className="size-5" strokeWidth={2.4} />
                </span>
                <h3 className="font-semibold">{String(title)}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-500">{String(body)}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[.9fr_1.1fr] lg:px-10 lg:py-28">
        <div>
          <p className="text-sm font-bold tracking-[.18em] text-[var(--accent-strong)] uppercase">
            {t("whatEyebrow")}
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{t("whatTitle")}</h2>
        </div>
        <div className="space-y-5 text-base leading-8 text-[var(--muted)]">
          <p>{t("whatP1")}</p>
          <p>{t("whatP2")}</p>
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--feature-band)]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-sm font-bold tracking-[.18em] text-[var(--accent-strong)] uppercase">
              {t("howEyebrow")}
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{t("howTitle")}</h2>
          </div>
          <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              ["01", t("step1Title"), t("step1Body")],
              ["02", t("step2Title"), t("step2Body")],
              ["03", t("step3Title"), t("step3Body")],
              ["04", t("step4Title"), t("step4Body")],
            ].map(([number, title, body]) => (
              <li className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6" key={number}>
                <span className="text-sm font-black text-[var(--accent-strong)]">{number}</span>
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:px-10 lg:py-28">
        <div>
          <p className="text-sm font-bold tracking-[.18em] text-[var(--accent-strong)] uppercase">
            {t("audienceEyebrow")}
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{t("audienceTitle")}</h2>
          <p className="mt-6 max-w-xl leading-8 text-[var(--muted)]">{t("audienceBody")}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            [t("value1Title"), t("value1Body")],
            [t("value2Title"), t("value2Body")],
            [t("value3Title"), t("value3Body")],
            [t("value4Title"), t("value4Body")],
          ].map(([title, body]) => (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5" key={title}>
              <Check className="size-5 text-[var(--accent-strong)]" strokeWidth={2.6} />
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--feature-band)]">
        <div className="mx-auto max-w-4xl px-6 py-20 lg:py-24">
          <p className="text-center text-sm font-bold tracking-[.18em] text-[var(--accent-strong)] uppercase">
            {t("faqEyebrow")}
          </p>
          <h2 className="mt-4 text-center text-3xl font-bold tracking-tight sm:text-4xl">{t("faqTitle")}</h2>
          <div className="mt-10 divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {[
              [t("faq1Q"), t("faq1A")],
              [t("faq2Q"), t("faq2A")],
              [t("faq3Q"), t("faq3A")],
              [t("faq4Q"), t("faq4A")],
              [t("faq5Q"), t("faq5A")],
            ].map(([question, answer]) => (
              <details className="group py-5" key={question}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-semibold">
                  {question}
                  <span className="text-xl text-[var(--accent-strong)] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-3xl pr-10 leading-7 text-[var(--muted)]">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-20 text-center lg:py-28">
        <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">{t("ctaTitle")}</h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[var(--muted)]">{t("ctaBody")}</p>
        <Button asChild className="mt-8" size="lg">
          <a href="#crear-sala">
            {t("cta")} <ArrowRight className="size-4" />
          </a>
        </Button>
      </section>

      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <Logo />
          <p>{t("footer")}</p>
        </div>
      </footer>
    </main>
  );
}
