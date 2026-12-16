import type { RoundTimer } from "@/lib/types";

export function timerRemainingMs(timer: RoundTimer, now = Date.now()) {
  if (timer.status === "finished") return 0;
  if (timer.status !== "running" || !timer.startedAt) return Math.max(0, timer.remainingMs);
  return Math.max(0, timer.remainingMs - (now - new Date(timer.startedAt).getTime()));
}

export function effectiveTimerStatus(timer: RoundTimer, now = Date.now()) {
  return timer.status === "running" && timerRemainingMs(timer, now) === 0 ? "finished" : timer.status;
}
