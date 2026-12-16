"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ensureAnonymousSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/browser";
import type { MemberRole, RoomState } from "@/lib/types";
import { isSpecialCard } from "@/lib/estimation-decks";

export type RoomScreen = "loading" | "join" | "room" | "missing";
export type RoomCommand =
  | { action: "join"; displayName: string; role: Extract<MemberRole, "voter" | "spectator"> }
  | { action: "story"; title: string }
  | { action: "autoReveal"; enabled: boolean }
  | { action: "timerStart"; durationMs: number }
  | { action: "timerSettings"; enabled: boolean; durationMs: number }
  | { action: "timerPause" | "timerResume" | "timerReset" }
  | { action: "reveal" | "reset" | "quick" };

const fallbackError = "Ha ocurrido un error";

async function parseResponse(response: Response) {
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || fallbackError);
  return result;
}

export function useRoom(code: string) {
  const t = useTranslations("Room");
  const [screen, setScreen] = useState<RoomScreen>("loading");
  const [room, setRoom] = useState<RoomState | null>(null);
  const [busy, setBusy] = useState(false);
  const [pendingVote, setPendingVote] = useState<string | null>(null);
  const [error, setError] = useState("");
  const voteRequestId = useRef(0);
  const pendingVoteRef = useRef<string | null>(null);

  useEffect(() => {
    pendingVoteRef.current = pendingVote;
  }, [pendingVote]);

  const loadRoom = useCallback(async () => {
    await ensureAnonymousSession();
    const response = await fetch(`/api/rooms/${code}`, { cache: "no-store" });
    if (response.status === 403) return setScreen("join");
    if (response.status === 404) return setScreen("missing");

    const nextRoom = (await parseResponse(response)) as RoomState;
    const confirmedVote = nextRoom.members.find((member) => member.id === nextRoom.currentMemberId)?.vote;
    if (
      pendingVoteRef.current &&
      (nextRoom.round?.status !== "voting" || confirmedVote === pendingVoteRef.current)
    ) {
      pendingVoteRef.current = null;
      setPendingVote(null);
    }
    setRoom(() => {
      const optimisticVote = pendingVoteRef.current;
      if (!optimisticVote || nextRoom.round?.status !== "voting") return nextRoom;
      return {
        ...nextRoom,
        members: nextRoom.members.map((member) =>
          member.id === nextRoom.currentMemberId
            ? { ...member, hasVoted: true, vote: member.vote ?? optimisticVote }
            : member,
        ),
      };
    });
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
        () => void loadRoom().catch(() => undefined),
      )
      .subscribe();
    return () => void supabase.removeChannel(channel);
  }, [room?.id, loadRoom]);

  useEffect(() => {
    if (!room?.id) return;
    const heartbeat = () => {
      if (document.visibilityState !== "visible") return;
      void fetch(`/api/rooms/${code}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "heartbeat" }),
        keepalive: true,
      });
    };
    heartbeat();
    const interval = window.setInterval(heartbeat, 45_000);
    document.addEventListener("visibilitychange", heartbeat);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", heartbeat);
    };
  }, [code, room?.id]);

  const canFacilitate = room?.currentRole === "host" || room?.currentRole === "moderator";
  const canVote = room?.currentRole !== "spectator" && room?.round?.status === "voting";
  const serverVote = room?.members.find((member) => member.id === room.currentMemberId)?.vote ?? null;
  const selectedVote = pendingVote ?? serverVote;

  const command = useCallback(
    async (payload: RoomCommand) => {
      setBusy(true);
      setError("");
      try {
        const response = await fetch(`/api/rooms/${code}`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        });
        await parseResponse(response);
        if (["reset", "reveal", "quick"].includes(payload.action)) {
          pendingVoteRef.current = null;
          setPendingVote(null);
        }
        await loadRoom();
        return true;
      } catch (cause) {
        const message = cause instanceof Error ? cause.message : fallbackError;
        setError(message.includes("ROOM_FULL") ? t("roomFull") : message);
        return false;
      } finally {
        setBusy(false);
      }
    },
    [code, loadRoom, t],
  );

  const vote = useCallback(
    async (card: string) => {
      if (!canVote || selectedVote === card) return;
      const previousVote = selectedVote;
      const requestId = ++voteRequestId.current;
      setError("");
      pendingVoteRef.current = card;
      setPendingVote(card);
      setRoom((current) =>
        current
          ? {
              ...current,
              members: current.members.map((member) =>
                member.id === current.currentMemberId ? { ...member, hasVoted: true, vote: card } : member,
              ),
            }
          : current,
      );

      try {
        const response = await fetch(`/api/rooms/${code}`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "vote", card }),
        });
        await parseResponse(response);
        void loadRoom();
      } catch (cause) {
        if (requestId !== voteRequestId.current) return;
        pendingVoteRef.current = null;
        setPendingVote(null);
        setRoom((current) =>
          current
            ? {
                ...current,
                members: current.members.map((member) =>
                  member.id === current.currentMemberId
                    ? { ...member, hasVoted: Boolean(previousVote), vote: previousVote }
                    : member,
                ),
              }
            : current,
        );
        setError(cause instanceof Error ? cause.message : fallbackError);
      }
    },
    [canVote, code, loadRoom, selectedVote],
  );

  const leave = useCallback(async () => {
    try {
      await fetch(`/api/rooms/${code}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "leave" }),
        keepalive: true,
      });
    } catch {
      // Cleanup still removes abandoned membership after heartbeats stop.
    }
  }, [code]);

  const stats = useMemo(() => {
    const votes =
      room?.members.map((member) => member.vote).filter((value): value is string => Boolean(value)) ?? [];
    const estimations = votes.filter((value) => !isSpecialCard(value));
    const numericVotes = estimations.map(Number).filter(Number.isFinite);
    const frequencies = estimations.reduce<Record<string, number>>((counts, value) => {
      counts[value] = (counts[value] ?? 0) + 1;
      return counts;
    }, {});
    const highestFrequency = Math.max(0, ...Object.values(frequencies));
    const modes = Object.entries(frequencies)
      .filter(([, count]) => count === highestFrequency)
      .map(([value]) => value);
    const ordinalValues = room?.deck.filter((value) => !isSpecialCard(value)) ?? [];
    const indexes = estimations.map((value) => ordinalValues.indexOf(value)).filter((value) => value >= 0);
    return {
      revealedVotes: votes,
      average:
        room?.estimationMethod !== "tshirt" && numericVotes.length
          ? (numericVotes.reduce((total, value) => total + value, 0) / numericVotes.length)
              .toFixed(1)
              .replace(".0", "")
          : null,
      mode: modes.length === 1 ? modes[0] : "—",
      spread:
        indexes.length > 1
          ? `${ordinalValues[Math.min(...indexes)]}–${ordinalValues[Math.max(...indexes)]}`
          : indexes.length === 1
            ? ordinalValues[indexes[0]]
            : "—",
      consensus: votes.length > 1 && new Set(votes).size === 1,
      votedCount: room?.members.filter((member) => member.hasVoted).length ?? 0,
      votersCount: room?.members.filter((member) => member.role !== "spectator").length ?? 0,
    };
  }, [room]);

  return { screen, room, busy, error, canFacilitate, canVote, selectedVote, stats, command, vote, leave };
}
