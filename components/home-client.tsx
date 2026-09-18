"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Clock3, Link2, ShieldCheck, Sparkles, Users } from "lucide-react";
import { ensureAnonymousSession } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";

export function HomeClient() {
  const router = useRouter();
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
        body: JSON.stringify({ displayName: name.trim() || "Facilitador" }),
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
          <span className="hidden text-sm text-slate-400 sm:block">
            Gratis · Sin registro · En tiempo real
          </span>
          <ThemeToggle />
        </div>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 pt-12 pb-20 lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:pt-24 lg:pb-28">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2 text-sm font-semibold text-[var(--accent-strong)]">
            <Sparkles className="size-4" strokeWidth={2.4} /> Planning poker sin fricción
          </div>
          <h1 className="max-w-3xl text-5xl leading-[.98] font-black tracking-[-.045em] sm:text-6xl lg:text-7xl">
            Estimad juntos.
            <br />
            <span className="text-emerald-400">Revelad a la vez.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">
            Una sala clara para discutir historias, votar en secreto y encontrar consenso. Comparte un enlace
            y empieza en segundos.
          </p>

          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300">
            {["Sin cuentas", "Votos privados", "Móvil y escritorio"].map((item) => (
              <span className="flex items-center gap-2" key={item}>
                <span className="grid size-5 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                  <Check className="size-3.5" strokeWidth={2.8} />
                </span>
                {item}
              </span>
            ))}
          </div>
        </div>

        <Card className="relative overflow-hidden p-6 sm:p-8">
          <div className="absolute -top-24 -right-20 size-64 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="relative">
            <h2 className="text-2xl font-bold tracking-tight">Empieza una sesión</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Tú facilitas. El equipo solo necesita el enlace.
            </p>
            <label className="mt-7 block text-sm font-medium text-slate-300" htmlFor="name">
              Tu nombre
            </label>
            <Input
              id="name"
              className="mt-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Marta"
              maxLength={40}
            />
            <Button className="mt-4 w-full" size="lg" onClick={createRoom} disabled={Boolean(loading)}>
              {loading === "create" ? "Creando sala…" : "Crear sala gratis"}
              <ArrowRight className="size-4" />
            </Button>

            <div className="my-6 flex items-center gap-3 text-xs tracking-[.18em] text-slate-600 uppercase">
              <span className="h-px flex-1 bg-white/8" />o únete
              <span className="h-px flex-1 bg-white/8" />
            </div>

            <form className="flex gap-2" onSubmit={joinRoom}>
              <Input
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="Código de sala"
                maxLength={8}
              />
              <Button type="submit" variant="secondary">
                Entrar
              </Button>
            </form>
            {error && (
              <p className="mt-4 text-sm text-rose-400" role="alert">
                {error}
              </p>
            )}
          </div>
        </Card>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--feature-band)]">
        <div className="mx-auto grid max-w-7xl gap-px px-6 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          {[
            [Link2, "Comparte", "Una URL y todo el equipo dentro."],
            [ShieldCheck, "Vota", "Las cartas permanecen ocultas."],
            [Users, "Discute", "Los extremos hacen visible el contexto."],
            [Clock3, "Avanza", "Temporizador y rondas sin esperas."],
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
    </main>
  );
}
