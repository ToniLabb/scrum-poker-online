"use client";

import { FormEvent, useState } from "react";
import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import type { MemberRole } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/shared/logo";

export function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="noise grid min-h-screen place-items-center px-5">
      <div className="flex max-w-md flex-col items-center gap-5 text-center">{children}</div>
    </main>
  );
}

export function LoadingRoom() {
  const t = useTranslations("Room");
  return (
    <Centered>
      <Sparkles className="size-6 animate-pulse text-indigo-400" />
      <p>{t("loading")}</p>
    </Centered>
  );
}

export function MissingRoom({ error, onBack }: { error: string; onBack: () => void }) {
  const t = useTranslations("Room");

  return (
    <Centered>
      <div className="relative flex max-w-md flex-col items-center text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute top-8 h-44 w-44 rounded-full bg-indigo-500/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute top-16 h-36 w-36 translate-x-8 rounded-full bg-cyan-400/15 blur-3xl"
        />

        {/* 404 Card */}
        <div className="relative mb-8 rotate-3 rounded-[22px] border border-indigo-300/35 bg-gradient-to-br from-[#1e1b4b] via-[#0f172a] to-[#082f49] px-10 py-8 shadow-[0_28px_60px_rgba(49,46,129,0.35),0_0_0_1px_rgba(165,180,252,0.12),inset_0_1px_0_rgba(255,255,255,0.12)]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-2 rounded-[16px] border border-white/10"
          />
          <span className="relative block text-left text-xl font-black tracking-tight text-cyan-200 drop-shadow-[0_0_12px_rgba(34,211,238,0.35)]">
            4
          </span>

          <span className="relative my-3 block text-6xl text-indigo-200 drop-shadow-[0_0_18px_rgba(129,140,248,0.45)]">
            ♠
          </span>

          <span className="relative block rotate-180 text-left text-xl font-black tracking-tight text-cyan-200 drop-shadow-[0_0_12px_rgba(34,211,238,0.35)]">
            4
          </span>
        </div>

        <h1 className="relative text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
          {t("foldedTitle")}
        </h1>

        <p className="relative mt-3 max-w-sm text-sm leading-6 text-[var(--muted)] sm:text-base">
          {t("foldedBody")}
        </p>

        <Button
          className="relative mt-7 bg-gradient-to-r from-indigo-500 to-violet-500 shadow-[0_12px_28px_rgba(99,102,241,0.35)] hover:from-indigo-400 hover:to-violet-400"
          onClick={onBack}
        >
          ♠ {t("backToTable")}
        </Button>

        {error && (
          <details className="relative mt-6 text-xs text-[var(--muted)]">
            <summary className="cursor-pointer text-indigo-500/90 hover:text-indigo-400">
              {t("technicalDetails")}
            </summary>
            <p className="mt-2 rounded-lg border border-[var(--border)] bg-[var(--subtle)] px-3 py-2 text-left text-[var(--muted)]">
              {error}
            </p>
          </details>
        )}
      </div>
    </Centered>
  );
}

type JoinRole = Extract<MemberRole, "voter" | "spectator">;

export function JoinRoom({
  code,
  busy,
  error,
  onJoin,
}: {
  code: string;
  busy: boolean;
  error: string;
  onJoin: (name: string, role: JoinRole) => Promise<unknown>;
}) {
  const t = useTranslations("Room");
  const [name, setName] = useState("");
  const [role, setRole] = useState<JoinRole>("voter");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim()) void onJoin(name.trim(), role);
  }

  return (
    <main className="noise grid min-h-screen place-items-center px-5">
      <Card className="w-full max-w-md p-7">
        <Logo className="mb-8 text-xl" />
        <Badge>Sala {code}</Badge>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">{t("joinTitle")}</h1>
        <p className="mt-2 text-slate-400">{t("joinBody")}</p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
          <Input
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t("yourName")}
            maxLength={40}
          />
          <div className="grid grid-cols-2 gap-2">
            {(["voter", "spectator"] as const).map((option) => (
              <button
                className={cn(
                  "rounded-xl border p-3 text-left text-sm",
                  role === option ? "border-indigo-400 bg-indigo-400/10" : "border-white/10 bg-white/5",
                )}
                key={option}
                onClick={() => setRole(option)}
                type="button"
              >
                <b className="block">{t(option === "voter" ? "voteRole" : "watchRole")}</b>
                <span className="text-xs text-slate-500">
                  {t(option === "voter" ? "voteRoleBody" : "watchRoleBody")}
                </span>
              </button>
            ))}
          </div>
          <Button className="w-full" size="lg" disabled={busy}>
            {busy ? t("entering") : t("enter")}
          </Button>
          {error && <p className="text-sm text-rose-400">{error}</p>}
        </form>
      </Card>
    </main>
  );
}
