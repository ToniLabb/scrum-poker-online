"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Check,
  Clipboard,
  Coffee,
  Eye,
  LogOut,
  Plus,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import { ensureAnonymousSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/browser";
import type { RoomState } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";

type Screen = "loading" | "join" | "room" | "missing";

export function RoomClient({ code }: { code: string }) {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>("loading");
  const [room, setRoom] = useState<RoomState | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState<"voter" | "spectator">("voter");
  const [storyTitle, setStoryTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const loadRoom = useCallback(async () => {
    await ensureAnonymousSession();
    const response = await fetch(`/api/rooms/${code}`, { cache: "no-store" });
    if (response.status === 403) {
      setScreen("join");
      return;
    }
    if (response.status === 404) {
      setScreen("missing");
      return;
    }
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "No se pudo cargar la sala");
    setRoom(result);
    setScreen("room");
  }, [code]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      loadRoom().catch((cause) => {
        setError(cause instanceof Error ? cause.message : "Error de conexión");
        setScreen("missing");
      });
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [loadRoom]);

  useEffect(() => {
    if (!room?.id) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`room:${room.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "room_events", filter: `room_id=eq.${room.id}` },
        () => {
          loadRoom().catch(() => undefined);
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [room?.id, loadRoom]);

  async function command(payload: Record<string, unknown>) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/rooms/${code}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "No se pudo completar la acción");
      await loadRoom();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ha ocurrido un error");
    } finally {
      setBusy(false);
    }
  }

  async function join(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    await command({ action: "join", displayName: name, role });
  }

  async function addStory(event: FormEvent) {
    event.preventDefault();
    if (!storyTitle.trim()) return;
    await command({ action: "story", title: storyTitle });
    setStoryTitle("");
  }

  const selectedVote = room?.members.find((member) => member.id === room.currentMemberId)?.vote;
  const canFacilitate = room?.currentRole === "host" || room?.currentRole === "moderator";
  const canVote = room?.currentRole !== "spectator" && room?.round?.status === "voting";
  const revealedVotes = useMemo(
    () => room?.members.map((m) => m.vote).filter((vote): vote is string => Boolean(vote)) ?? [],
    [room],
  );
  const numericVotes = revealedVotes.map(Number).filter(Number.isFinite);
  const average = numericVotes.length
    ? (numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length).toFixed(1).replace(".0", "")
    : "—";
  const consensus = revealedVotes.length > 1 && new Set(revealedVotes).size === 1;

  if (screen === "loading")
    return (
      <Centered>
        <Sparkles className="size-6 animate-pulse text-emerald-400" />
        <p>Preparando la mesa…</p>
      </Centered>
    );
  if (screen === "missing")
    return (
      <Centered>
        <h1 className="text-2xl font-bold">No encontramos esta sala</h1>
        <p className="text-slate-400">Comprueba el código o crea una nueva.</p>
        <Button onClick={() => router.push("/")}>Volver al inicio</Button>
        {error && <p className="text-sm text-rose-400">{error}</p>}
      </Centered>
    );
  if (screen === "join")
    return (
      <main className="noise grid min-h-screen place-items-center px-5">
        <Card className="w-full max-w-md p-7">
          <Logo className="mb-8 text-xl" />
          <Badge>Sala {code}</Badge>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">Únete a la mesa</h1>
          <p className="mt-2 text-slate-400">Solo necesitamos saber cómo llamarte.</p>
          <form className="mt-7 space-y-4" onSubmit={join}>
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre"
              maxLength={40}
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("voter")}
                className={cn(
                  "rounded-xl border p-3 text-left text-sm",
                  role === "voter" ? "border-emerald-400 bg-emerald-400/10" : "border-white/10 bg-white/5",
                )}
              >
                <b className="block">Votar</b>
                <span className="text-xs text-slate-500">Elige cartas</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("spectator")}
                className={cn(
                  "rounded-xl border p-3 text-left text-sm",
                  role === "spectator"
                    ? "border-emerald-400 bg-emerald-400/10"
                    : "border-white/10 bg-white/5",
                )}
              >
                <b className="block">Observar</b>
                <span className="text-xs text-slate-500">Solo lectura</span>
              </button>
            </div>
            <Button className="w-full" size="lg" disabled={busy}>
              {busy ? "Entrando…" : "Entrar en la sala"}
            </Button>
            {error && <p className="text-sm text-rose-400">{error}</p>}
          </form>
        </Card>
      </main>
    );

  if (!room) return null;
  const votedCount = room.members.filter((member) => member.hasVoted).length;
  const votersCount = room.members.filter((member) => member.role !== "spectator").length;

  return (
    <main className="noise min-h-screen">
      <header className="border-b border-white/8 bg-[#07120f]/80 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-7">
          <Logo className="text-lg" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300 hover:bg-white/10"
              onClick={async () => {
                await navigator.clipboard.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            >
              {copied ? <Check className="size-4 text-emerald-400" /> : <Clipboard className="size-4" />}{" "}
              {code}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-5 px-4 py-5 sm:px-7 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="min-w-0">
          <Card className="poker-room relative min-h-[680px] overflow-hidden border-emerald-400/20 bg-[#071411] p-4 text-slate-100 sm:p-7">
            <div className="absolute top-1/4 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-emerald-400/8 blur-[100px]" />
            <div className="relative flex min-h-[630px] flex-col">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm text-emerald-100/70">
                  <Users className="size-4 text-emerald-400" />
                  {room.members.length} en la mesa
                </div>
                <Badge className="border-white/15 bg-white/10 text-slate-100">
                  {room.story ? "Ticket activo" : "Votación libre"}
                </Badge>
              </div>

              {room.round ? (
                <>
                  <div className="relative mx-auto mt-9 h-[350px] w-full max-w-[820px] sm:h-[400px]">
                    <div className="absolute inset-[12%_8%] rounded-[50%] border-[10px] border-[#281d16] bg-[radial-gradient(circle_at_50%_35%,#17684c,#0b3b2d_72%)] shadow-[inset_0_0_0_2px_rgba(255,255,255,.11),inset_0_0_70px_rgba(0,0,0,.45),0_30px_70px_rgba(0,0,0,.45)]">
                      <div className="absolute inset-5 rounded-[50%] border border-emerald-200/10" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center px-[18%] text-center">
                        <span className="text-[10px] font-bold tracking-[.25em] text-emerald-100/75 uppercase">
                          {room.round.status === "revealed" ? "Resultados" : "Sobre la mesa"}
                        </span>
                        <h1 className="mt-2 max-w-md text-xl font-bold tracking-tight text-white sm:text-3xl">
                          {room.story?.title || "Votación libre"}
                        </h1>
                        <p className="mt-2 text-xs text-emerald-50/75">
                          {votedCount} de {votersCount} han votado
                        </p>
                        {room.round.status === "revealed" && (
                          <div className="mt-5 flex gap-2 sm:gap-4">
                            <TableStat label="Media" value={average} />
                            <TableStat label="Votos" value={String(revealedVotes.length)} />
                            <TableStat label="Consenso" value={consensus ? "Sí" : "No"} />
                          </div>
                        )}
                      </div>
                    </div>
                    {room.members.slice(0, 12).map((member, index, members) => (
                      <PokerSeat
                        key={member.id}
                        member={member}
                        index={index}
                        total={members.length}
                        revealed={room.round?.status === "revealed"}
                      />
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap justify-center gap-2 sm:gap-3">
                    {room.deck.map((card) => (
                      <button
                        aria-label={`Votar ${card}`}
                        disabled={!canVote || busy}
                        key={card}
                        onClick={() => command({ action: "vote", card })}
                        className={cn(
                          "group grid h-20 w-14 place-items-center rounded-xl border text-xl font-black transition-all sm:h-24 sm:w-16",
                          selectedVote === card
                            ? "-translate-y-3 rotate-[-2deg] border-emerald-200 bg-emerald-300 text-slate-950 shadow-xl shadow-emerald-400/25"
                            : "border-white/20 bg-slate-900 text-slate-100 hover:-translate-y-2 hover:border-emerald-300/70 hover:bg-slate-800",
                          !canVote && "cursor-not-allowed opacity-45",
                        )}
                      >
                        {card === "coffee" ? <Coffee className="size-5" /> : card}
                      </button>
                    ))}
                  </div>

                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    {canFacilitate && room.round.status === "voting" && (
                      <Button
                        size="lg"
                        onClick={() => command({ action: "reveal" })}
                        disabled={!votedCount || busy}
                      >
                        <Eye className="size-4" />
                        Revelar cartas
                      </Button>
                    )}
                    {canFacilitate && room.round.status === "revealed" && (
                      <Button size="lg" onClick={() => command({ action: "reset" })} disabled={busy}>
                        <RotateCcw className="size-4" />
                        Volver a votar
                      </Button>
                    )}
                  </div>
                </>
              ) : (
                <div className="m-auto text-center">
                  <h1 className="text-3xl font-bold">La mesa está preparada</h1>
                  {canFacilitate ? (
                    <Button className="mt-5" onClick={() => command({ action: "quick" })}>
                      Empezar votación libre
                    </Button>
                  ) : (
                    <p className="mt-3 text-slate-400">Esperando al facilitador…</p>
                  )}
                </div>
              )}
              {error && <p className="mt-5 text-center text-sm text-rose-400">{error}</p>}
            </div>
          </Card>
        </section>

        <aside>
          <Card className="p-4">
            <h2 className="flex items-center gap-2 font-semibold">
              <BarChart3 className="size-4 text-emerald-400" />
              Ticket opcional
            </h2>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Puedes votar sin ticket. Añádelo solo cuando quieras dar contexto a la ronda.
            </p>
            {room.story && (
              <div className="mt-4 rounded-xl border border-emerald-400/15 bg-emerald-400/7 p-3">
                <Badge className="border-emerald-400/20 text-emerald-300">Activa</Badge>
                <p className="mt-2 text-sm leading-6 font-medium">{room.story.title}</p>
              </div>
            )}
            {canFacilitate && (
              <form className="mt-4 space-y-2" onSubmit={addStory}>
                <Input
                  value={storyTitle}
                  onChange={(e) => setStoryTitle(e.target.value)}
                  placeholder="Título o clave del ticket"
                  maxLength={180}
                />
                <Button className="w-full" variant="secondary" disabled={busy}>
                  <Plus className="size-4" />
                  Usar este ticket
                </Button>
              </form>
            )}
            {canFacilitate && room.story && (
              <Button className="mt-2 w-full" variant="ghost" onClick={() => command({ action: "quick" })}>
                Volver a votación libre
              </Button>
            )}
          </Card>
          <Button className="mt-3 w-full text-slate-500" variant="ghost" onClick={() => router.push("/")}>
            <LogOut className="size-4" />
            Salir de la sala
          </Button>
        </aside>
      </div>
    </main>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="noise grid min-h-screen place-items-center px-5">
      <div className="flex max-w-md flex-col items-center gap-5 text-center">{children}</div>
    </main>
  );
}
function TableStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-14 rounded-lg bg-black/20 px-2 py-1.5">
      <span className="block text-[8px] tracking-wider text-emerald-100/45 uppercase">{label}</span>
      <b className="text-sm text-white sm:text-lg">{value}</b>
    </div>
  );
}

function PokerSeat({
  member,
  index,
  total,
  revealed,
}: {
  member: RoomState["members"][number];
  index: number;
  total: number;
  revealed: boolean;
}) {
  const angle = (Math.PI * 2 * index) / Math.max(total, 1) - Math.PI / 2;
  const left = 50 + Math.cos(angle) * 44;
  const top = 50 + Math.sin(angle) * 43;
  return (
    <div
      className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
      style={{ left: `${left}%`, top: `${top}%` }}
    >
      <div
        className={cn(
          "grid h-14 w-10 place-items-center rounded-lg border text-lg font-black shadow-lg transition-all",
          member.hasVoted
            ? "border-emerald-200/50 bg-emerald-300 text-slate-950"
            : "border-white/25 bg-[#111a2e] text-slate-300",
        )}
      >
        {revealed && member.vote ? (
          member.vote === "coffee" ? (
            <Coffee className="size-4" />
          ) : (
            member.vote
          )
        ) : member.hasVoted ? (
          <Check className="size-4" />
        ) : (
          "?"
        )}
      </div>
      <span className="mt-1 max-w-24 truncate rounded-full bg-[#07120f]/95 px-2 py-1 text-[10px] font-semibold text-slate-200 shadow">
        {member.displayName}
      </span>
    </div>
  );
}
