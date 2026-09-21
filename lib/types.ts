import type { EstimationMethod } from "@/lib/estimation-decks";

export type MemberRole = "host" | "moderator" | "voter" | "spectator";
export type RoundStatus = "voting" | "revealed" | "closed";
export type RoomTheme = "casino" | "minimal";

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
  round: { id: string; status: RoundStatus; startedAt: string } | null;
  story: RoomStory | null;
  members: RoomMember[];
}
