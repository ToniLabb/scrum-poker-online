"use client";

import { useState } from "react";
import { Coffee, Eye, RotateCcw, Settings, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RoomState, RoomTheme } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RoundTimer, type TimerCommand } from "@/components/room/round-timer";

interface RoomStats {
  revealedVotes: string[];
  average: string | null;
  mode: string;
  spread: string;
  consensus: boolean;
  votedCount: number;
  votersCount: number;
}

export function PokerTable({
  room,
  stats,
  selectedVote,
  canVote,
  canFacilitate,
  busy,
  error,
  theme,
  onVote,
  onAutoReveal,
  onThemeChange,
  onCommand,
}: {
  room: RoomState;
  stats: RoomStats;
  selectedVote: string | null;
  canVote: boolean;
  canFacilitate: boolean;
  busy: boolean;
  error: string;
  theme: RoomTheme;
  onVote: (card: string) => Promise<void>;
  onAutoReveal: (enabled: boolean) => Promise<unknown>;
  onThemeChange: (theme: RoomTheme) => void;
  onCommand: (
    action:
      | "reveal"
      | "reset"
      | "quick"
      | TimerCommand
      | { action: "timerSettings"; enabled: boolean; durationMs: number },
  ) => Promise<unknown>;
}) {
  const t = useTranslations("Room");

  return (
    <section className="room-theme min-w-0" data-room-theme={theme}>
      <Card className="poker-room relative min-h-[680px] overflow-hidden p-4 text-slate-100 sm:p-7">
        <div className="poker-room-glow absolute top-1/4 left-1/2 size-[520px] -translate-x-1/2 rounded-full blur-[100px]" />
        <div className="relative flex min-h-[630px] flex-col">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-cyan-100/75">
              <Users className="size-4 text-cyan-400" />
              {t("atTable", { count: room.members.length })}
            </div>
            <div className="flex items-center gap-2">
              <Badge className="hidden border-white/15 bg-white/10 text-slate-100 sm:inline-flex">
                {t(`deck_${room.estimationMethod}`)}
              </Badge>
              <Badge className="border-white/15 bg-white/10 text-slate-100">
                {room.story ? t("activeTicket") : t("freeVote")}
              </Badge>
              <RoomSettings
                autoReveal={room.autoReveal}
                timerEnabled={room.timerEnabled}
                timerDurationMs={room.timer.durationMs}
                busy={busy}
                canFacilitate={canFacilitate}
                theme={theme}
                onAutoReveal={onAutoReveal}
                onTimerSettings={(enabled, durationMs) =>
                  onCommand({ action: "timerSettings", enabled, durationMs })
                }
                onThemeChange={onThemeChange}
              />
            </div>
          </div>
          {room.timerEnabled && (
            <RoundTimer
              key={`${room.timer.status}:${room.timer.startedAt ?? "stopped"}:${room.timer.remainingMs}`}
              timer={room.timer}
              canFacilitate={canFacilitate}
              busy={busy}
              onCommand={onCommand}
            />
          )}

          {room.round ? (
            <ActiveRound
              room={room}
              round={room.round}
              stats={stats}
              selectedVote={selectedVote}
              canVote={canVote}
              canFacilitate={canFacilitate}
              busy={busy}
              onVote={onVote}
              onCommand={onCommand}
            />
          ) : (
            <div className="m-auto text-center">
              <h1 className="text-3xl font-bold">{t("tableReady")}</h1>
              {canFacilitate ? (
                <Button className="poker-primary-action mt-5" onClick={() => void onCommand("quick")}>
                  {t("startFree")}
                </Button>
              ) : (
                <p className="mt-3 text-slate-400">{t("waiting")}</p>
              )}
            </div>
          )}
          {error && <p className="mt-5 text-center text-sm text-rose-400">{error}</p>}
        </div>
      </Card>
    </section>
  );
}

function ActiveRound({
  room,
  round,
  stats,
  selectedVote,
  canVote,
  canFacilitate,
  busy,
  onVote,
  onCommand,
}: {
  room: RoomState;
  round: NonNullable<RoomState["round"]>;
  stats: RoomStats;
  selectedVote: string | null;
  canVote: boolean;
  canFacilitate: boolean;
  busy: boolean;
  onVote: (card: string) => Promise<void>;
  onCommand: (action: "reveal" | "reset" | "quick") => Promise<unknown>;
}) {
  const t = useTranslations("Room");
  const revealed = round.status === "revealed";
  const visibleMembers = room.members.slice(0, 20);
  return (
    <>
      <ParticipantRail members={visibleMembers} revealed={revealed} />
      <div className="relative mx-auto mt-5 h-[260px] w-full max-w-[900px] sm:mt-9 sm:h-[440px]">
        <div className="poker-table-surface absolute inset-[10%_2%] rounded-[50%] border-[8px] sm:inset-[13%_8%] sm:border-[10px]">
          <div className="absolute inset-5 rounded-[50%] border border-white/12" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-[18%] text-center">
            <span className="text-[10px] font-bold tracking-[.25em] text-cyan-100/80 uppercase">
              {revealed ? t("results") : t("onTable")}
            </span>
            <h1 className="mt-2 max-w-md text-xl font-bold tracking-tight text-white sm:text-3xl">
              {room.story?.title || t("freeVote")}
            </h1>
            <p className="mt-2 text-xs text-white/75">
              {t("voted", { current: stats.votedCount, total: stats.votersCount })}
            </p>
            {revealed && (
              <div className="mt-5 flex gap-2 sm:gap-4">
                <TableStat
                  label={stats.average === null ? t("mode") : t("average")}
                  value={stats.average ?? stats.mode}
                />
                <TableStat label={t("spread")} value={stats.spread} />
                <TableStat label={t("consensus")} value={stats.consensus ? t("yes") : t("no")} />
              </div>
            )}
          </div>
        </div>
        {visibleMembers.map((member, index, members) => (
          <PokerSeat
            key={member.id}
            member={member}
            index={index}
            total={members.length}
            revealed={revealed}
          />
        ))}
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-2 sm:gap-3">
        {room.deck.map((card) => (
          <VoteCard
            key={card}
            card={card}
            selected={selectedVote === card}
            disabled={!canVote}
            onVote={onVote}
          />
        ))}
      </div>

      <div className="mt-7 flex justify-center">
        {canFacilitate && round.status === "voting" && (
          <Button
            className="poker-primary-action"
            size="lg"
            onClick={() => void onCommand("reveal")}
            disabled={!stats.votedCount || busy}
          >
            <Eye className="size-4" /> {t("reveal")}
          </Button>
        )}
        {canFacilitate && revealed && (
          <Button
            className="poker-primary-action"
            size="lg"
            onClick={() => void onCommand("reset")}
            disabled={busy}
          >
            <RotateCcw className="size-4" /> {t("voteAgain")}
          </Button>
        )}
      </div>
    </>
  );
}

function RoomSettings({
  autoReveal,
  timerEnabled,
  timerDurationMs,
  busy,
  canFacilitate,
  theme,
  onAutoReveal,
  onTimerSettings,
  onThemeChange,
}: {
  autoReveal: boolean;
  timerEnabled: boolean;
  timerDurationMs: number;
  busy: boolean;
  canFacilitate: boolean;
  theme: RoomTheme;
  onAutoReveal: (enabled: boolean) => Promise<unknown>;
  onTimerSettings: (enabled: boolean, durationMs: number) => Promise<unknown>;
  onThemeChange: (theme: RoomTheme) => void;
}) {
  const t = useTranslations("Room");
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={t("settings")}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "flex size-8 items-center justify-center rounded-lg border transition-colors",
          open
            ? "border-white/70 bg-white/20 text-white"
            : "border-white/40 bg-white/10 text-white hover:border-white/70 hover:bg-white/20",
        )}
      >
        <Settings className="size-5 stroke-[2.4]" />
      </button>
      {open && (
        <div className="absolute top-10 right-0 z-20 w-72 rounded-xl border border-white/15 bg-[#11172a] p-3 shadow-2xl shadow-black/50">
          <p className="mb-2 px-1 text-xs font-bold tracking-wider text-slate-400 uppercase">
            {t("settings")}
          </p>
          {canFacilitate && (
            <>
              <div className="space-y-2">
                <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                  <SettingSwitch
                    label={t("autoReveal")}
                    checked={autoReveal}
                    disabled={busy}
                    onChange={(checked) => void onAutoReveal(checked)}
                  />
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                  <SettingSwitch
                    label={t("timer")}
                    checked={timerEnabled}
                    disabled={busy}
                    onChange={(checked) => void onTimerSettings(checked, timerDurationMs)}
                  />
                  {timerEnabled && (
                    <label className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 pt-3 text-xs text-slate-400">
                      <span>{t("timerDuration")}</span>
                      <select
                        value={timerDurationMs}
                        disabled={busy}
                        onChange={(event) => void onTimerSettings(true, Number(event.target.value))}
                        className="rounded-lg border border-white/15 bg-[#171f35] px-2 py-1.5 text-sm font-semibold text-white outline-none focus:border-cyan-300"
                      >
                        {[30000, 60000, 120000, 180000, 300000].map((value) => (
                          <option key={value} value={value}>
                            {value < 60000 ? `${value / 1000} s` : `${value / 60000} min`}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
              </div>
              <div className="my-3 h-px bg-white/10" />
            </>
          )}
          <p className="mb-2 px-1 text-xs font-bold tracking-wider text-slate-400 uppercase">
            {t("appearance")}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(["casino", "minimal"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={theme === option}
                onClick={() => onThemeChange(option)}
                className={cn(
                  "rounded-lg border p-2 text-left text-xs font-semibold transition-colors",
                  theme === option
                    ? "border-white/70 bg-white/15 text-white"
                    : "border-white/10 bg-white/5 text-slate-300 hover:border-white/30 hover:text-white",
                )}
              >
                <span className={cn("theme-swatch mb-2 block h-8 rounded-md", `theme-swatch--${option}`)} />
                {t(`theme${option[0].toUpperCase()}${option.slice(1)}`)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SettingSwitch({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium text-slate-100">
      <span>{label}</span>
      <span className="relative inline-flex">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="h-6 w-11 rounded-full border border-white/15 bg-slate-700 transition peer-checked:border-cyan-300/60 peer-checked:bg-cyan-400/25 peer-disabled:opacity-50" />
        <span className="absolute top-1 left-1 size-4 rounded-full bg-slate-300 shadow-sm transition peer-checked:translate-x-5 peer-checked:bg-cyan-200" />
      </span>
    </label>
  );
}

function VoteCard({
  card,
  selected,
  disabled,
  onVote,
}: {
  card: string;
  selected: boolean;
  disabled: boolean;
  onVote: (card: string) => Promise<void>;
}) {
  return (
    <button
      aria-label={`Votar ${card}`}
      aria-pressed={selected}
      disabled={disabled}
      type="button"
      onClick={() => void onVote(card)}
      className={cn(
        "poker-vote-card group relative flex h-20 w-14 items-center justify-center overflow-hidden rounded-[14px] border text-xl font-black transition-transform duration-150 ease-out will-change-transform sm:h-24 sm:w-16 sm:text-2xl",
        selected
          ? "-translate-y-3 scale-105 rotate-[-2deg] border-cyan-200 bg-gradient-to-br from-cyan-100 via-white to-indigo-200 text-indigo-950 shadow-[0_18px_35px_rgba(34,211,238,.32),inset_0_0_0_2px_rgba(255,255,255,.8)]"
          : "border-indigo-200/80 bg-gradient-to-br from-white via-indigo-50 to-indigo-200 text-indigo-950 shadow-[0_10px_22px_rgba(0,0,0,.28),inset_0_0_0_1px_rgba(255,255,255,.9)] hover:-translate-y-2 hover:border-cyan-200 hover:from-white hover:to-cyan-100 hover:shadow-[0_16px_30px_rgba(99,102,241,.3)] active:scale-95",
        disabled && "cursor-not-allowed opacity-45",
      )}
    >
      <span className="absolute top-1.5 left-2 text-[9px] leading-none text-indigo-500/65 sm:top-2">♠</span>
      <span className="drop-shadow-sm">{card === "coffee" ? <Coffee className="size-6" /> : card}</span>
      <span className="absolute right-2 bottom-1.5 rotate-180 text-[9px] leading-none text-indigo-500/65 sm:bottom-2">
        ♠
      </span>
    </button>
  );
}

function TableStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-14 rounded-lg bg-black/20 px-2 py-1.5">
      <span className="block text-[8px] tracking-wider text-cyan-100/55 uppercase">{label}</span>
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
  const left = 50 + Math.cos(angle) * 42;
  const top = 50 + Math.sin(angle) * 39;
  return (
    <div
      className="absolute z-10 hidden -translate-x-1/2 -translate-y-1/2 flex-col items-center sm:flex"
      style={{ left: `${left}%`, top: `${top}%` }}
    >
      <PlayerCard member={member} revealed={revealed} />
      <span className="mt-1 max-w-24 truncate rounded-full bg-[#080b17]/95 px-2 py-1 text-[10px] font-semibold text-slate-200 shadow">
        {member.displayName}
      </span>
    </div>
  );
}

function ParticipantRail({ members, revealed }: { members: RoomState["members"]; revealed: boolean }) {
  return (
    <div className="mt-6 flex w-full snap-x gap-3 overflow-x-auto px-1 pb-3 sm:hidden">
      {members.map((member) => (
        <div className="flex w-16 shrink-0 snap-start flex-col items-center" key={member.id}>
          <PlayerCard member={member} revealed={revealed} />
          <span className="mt-1 w-full truncate text-center text-[10px] font-semibold text-slate-300">
            {member.displayName}
          </span>
        </div>
      ))}
    </div>
  );
}

function PlayerCard({ member, revealed }: { member: RoomState["members"][number]; revealed: boolean }) {
  return (
    <div
      className={cn(
        "poker-player-card relative grid h-16 w-11 place-items-center overflow-hidden rounded-[9px] border text-lg font-black shadow-xl transition-all",
        revealed && member.vote
          ? "poker-player-card--revealed border-white/90 bg-gradient-to-br from-white via-indigo-50 to-indigo-200 text-indigo-950 shadow-[0_10px_24px_rgba(0,0,0,.35)]"
          : member.hasVoted
            ? "poker-card-back poker-player-card--hidden border-indigo-200/80 text-white shadow-[0_10px_24px_rgba(49,46,129,.55)]"
            : "poker-player-card--empty border-white/25 bg-gradient-to-br from-[#1b2540] to-[#0f172a] text-slate-300",
      )}
    >
      {revealed && member.vote ? (
        member.vote === "coffee" ? (
          <Coffee className="size-4" />
        ) : (
          member.vote
        )
      ) : member.hasVoted ? (
        <span className="relative z-10 grid size-6 place-items-center rounded-full border border-white/45 bg-white/12 text-sm text-white shadow-inner">
          ♠
        </span>
      ) : (
        "?"
      )}
    </div>
  );
}
