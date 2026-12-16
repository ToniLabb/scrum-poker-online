"use client";
import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RoundTimer as TimerState } from "@/lib/types";
import { effectiveTimerStatus, timerRemainingMs } from "@/lib/round-timer";
import { cn } from "@/lib/utils";
export type TimerCommand =
  { action: "timerStart"; durationMs: number } | { action: "timerPause" | "timerResume" | "timerReset" };

export function RoundTimer({
  timer,
  canFacilitate,
  busy,
  onCommand,
}: {
  timer: TimerState;
  canFacilitate: boolean;
  busy: boolean;
  onCommand: (command: TimerCommand) => Promise<unknown>;
}) {
  const t = useTranslations("Room");
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (timer.status !== "running") return;
    const tick = () => setNow(Date.now());
    const firstTick = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 250);
    return () => {
      window.clearTimeout(firstTick);
      window.clearInterval(interval);
    };
  }, [timer.status, timer.startedAt]);
  const clockReady = timer.status !== "running" || now !== null;
  const clockNow = now ?? (timer.startedAt ? new Date(timer.startedAt).getTime() : 0);
  const remaining = timerRemainingMs(timer, clockNow);
  const status = effectiveTimerStatus(timer, clockNow);
  const display = useMemo(() => {
    const seconds = Math.ceil(remaining / 1000);
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  }, [remaining]);
  return (
    <div className="mt-3 flex justify-center">
      <div
        className={cn(
          "timer-player flex min-w-44 items-center justify-center gap-3 rounded-xl px-4 py-2",
          status === "finished" && "timer-player--finished",
        )}
      >
        <output
          aria-live={status === "finished" ? "polite" : "off"}
          aria-label={status === "finished" ? t("timesUp") : t("timer")}
          className="min-w-24 text-center font-mono text-2xl font-black tracking-tight text-white tabular-nums"
        >
          {clockReady ? display : "--:--"}
        </output>
        {canFacilitate && status === "idle" && (
          <button
            type="button"
            aria-label={t("resumeTimer")}
            disabled={busy}
            className="timer-player__control"
            onClick={() => void onCommand({ action: "timerStart", durationMs: timer.durationMs })}
          >
            <Play className="size-4 fill-current" />
          </button>
        )}
        {canFacilitate && status === "running" && (
          <button
            type="button"
            aria-label={t("pauseTimer")}
            disabled={busy}
            className="timer-player__control"
            onClick={() => void onCommand({ action: "timerPause" })}
          >
            <Pause className="size-4 fill-current" />
          </button>
        )}
        {canFacilitate && status === "paused" && (
          <button
            type="button"
            aria-label={t("resumeTimer")}
            disabled={busy}
            className="timer-player__control"
            onClick={() => void onCommand({ action: "timerResume" })}
          >
            <Play className="size-4 fill-current" />
          </button>
        )}
        {canFacilitate && status === "finished" && (
          <button
            type="button"
            aria-label={t("resetTimer")}
            disabled={busy}
            className="timer-player__control"
            onClick={() => void onCommand({ action: "timerReset" })}
          >
            <RotateCcw className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}
