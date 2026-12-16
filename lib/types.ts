import type { EstimationMethod } from "@/lib/estimation-decks";

export type MemberRole = "host" | "moderator" | "voter" | "spectator";
export type RoundStatus = "voting" | "revealed" | "closed";
export type RoomTheme = "casino" | "minimal";
export type TimerStatus = "idle" | "running" | "paused" | "finished";

export interface RoundTimer {
  durationMs: number;
  status: TimerStatus;
  startedAt: string | null;
  remainingMs: number;
}

export interface EstimationHistoryEntry {
  id: string;
  roundId: string;
  ticketId: string | null;
  ticketTitle: string | null;
  finalEstimate: string | null;
  average: number | null;
  minEstimate: string | null;
  maxEstimate: string | null;
  consensus: boolean;
  voterCount: number;
  deckType: EstimationMethod;
  createdAt: string;
}

export interface RoomMember {
  id: string;
  displayName: string;
  role: MemberRole;
  hasVoted: boolean;
  vote: string | null;
}

export interface RoomStory {
  id: string;
  title: string;
  description: string | null;
  finalEstimate: string | null;
  status: "estimating" | "estimated" | "skipped";
}

export interface RoomState {
  id: string;
  code: string;
  name: string;
  version: number;
  currentUserId: string;
  currentMemberId: string;
  currentRole: MemberRole;
  autoReveal: boolean;
  estimationMethod: EstimationMethod;
  deck: string[];
  timerEnabled: boolean;
  timer: RoundTimer;
  history: EstimationHistoryEntry[];
  round: { id: string; status: RoundStatus; startedAt: string } | null;
  story: RoomStory | null;
  members: RoomMember[];
}
