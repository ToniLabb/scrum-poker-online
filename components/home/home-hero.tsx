"use client";

import { FormEvent } from "react";
import { ArrowRight, Coffee, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRoomEntry } from "@/hooks/use-room-entry";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ESTIMATION_METHODS, getDeck } from "@/lib/estimation-decks";

export function HomeHero() {
  const t = useTranslations("Home");
  const entry = useRoomEntry();

  function join(event: FormEvent) {
    event.preventDefault();
    entry.joinRoom();
  }

  return (
    <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 pt-12 pb-20 lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:pt-24 lg:pb-28">
      <div>
        <p className="dev-badge mb-6 inline-flex items-center gap-2 border bg-[var(--accent-soft)] px-3.5 py-2 text-sm font-semibold text-[var(--accent-strong)]">
          <Sparkles className="size-4 shrink-0" strokeWidth={2.4} /> {t("badge")}
        </p>
        <h1 className="max-w-3xl font-black">
          <span className="block text-5xl leading-[.96] tracking-[-.045em] text-balance sm:max-w-[13ch] sm:text-6xl lg:text-[4.25rem]">
            {t("heroTitleLine1")}
          </span>
          <span className="mt-4 block text-3xl leading-tight tracking-[-.035em] text-indigo-400 sm:text-4xl lg:text-[2.5rem]">
            {t("heroTitleLine2")}
          </span>
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">{t("intro")}</p>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-slate-300">
          {[t("benefit1"), t("benefit2"), t("benefit3")].map((item) => (
            <span className="mac-browser-tab inline-flex items-center gap-2.5 px-3.5 py-2.5" key={item}>
              <span className="mac-window-dot" aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="relative mt-14 lg:mt-10">
        <DecorativeCards />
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
              value={entry.name}
              onChange={(event) => entry.setName(event.target.value)}
              placeholder={t("namePlaceholder")}
              maxLength={40}
            />
            <label className="mt-5 block text-sm font-medium text-slate-300" htmlFor="estimation-method">
              {t("estimationMethod")}
            </label>
            <select
              id="estimation-method"
              className="mt-2 h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--subtle)] px-3 text-sm text-[var(--foreground)] transition outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
              value={entry.estimationMethod}
              onChange={(event) =>
                entry.setEstimationMethod(event.target.value as typeof entry.estimationMethod)
              }
            >
              {ESTIMATION_METHODS.map((method) => (
                <option key={method} value={method}>
                  {t(`deck_${method}`)}
                </option>
              ))}
            </select>
            <p className="mt-2 truncate text-xs text-slate-500" aria-live="polite">
              {getDeck(entry.estimationMethod).values.join(" · ")}
            </p>
            <Button
              className="mt-4 w-full"
              size="lg"
              onClick={() => void entry.createRoom()}
              disabled={entry.creating}
            >
              {entry.creating ? t("creating") : t("create")} <ArrowRight className="size-4" />
            </Button>
            <div className="my-6 flex items-center gap-3 text-xs tracking-[.18em] text-slate-600 uppercase">
              <span className="h-px flex-1 bg-white/8" />
              {t("orJoin")}
              <span className="h-px flex-1 bg-white/8" />
            </div>
            <form className="flex gap-2" onSubmit={join}>
              <Input
                value={entry.roomCode}
                onChange={(event) => entry.setRoomCode(event.target.value.toUpperCase())}
                placeholder={t("roomCode")}
                maxLength={8}
              />
              <Button type="submit" variant="secondary">
                {t("join")}
              </Button>
            </form>
            {entry.error && (
              <p className="mt-4 text-sm text-rose-400" role="alert">
                {entry.error}
              </p>
            )}
          </div>
        </Card>
      </div>
    </section>
  );
}

function DecorativeCards() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-16 left-1/2 z-0 flex -translate-x-1/2 items-end"
    >
      {["3", "5", "coffee", "13", "21"].map((value, index) => (
        <span
          className={`-mx-1 grid h-20 w-14 place-items-center rounded-t-xl border border-[var(--border)] text-lg font-black shadow-lg ${value === "coffee" ? "z-10 -translate-y-2 bg-indigo-500 text-white" : "bg-[var(--panel)] text-[var(--foreground)]"}`}
          key={value}
          style={{ transform: `rotate(${(index - 2) * 8}deg) translateY(${Math.abs(index - 2) * 4}px)` }}
        >
          {value === "coffee" ? <Coffee className="size-6" strokeWidth={2.5} /> : value}
        </span>
      ))}
    </div>
  );
}
