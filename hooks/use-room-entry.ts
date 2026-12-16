"use client";

import { useState } from "react";
import { ensureAnonymousSession } from "@/lib/auth";
import { useRouter } from "@/i18n/navigation";
import type { EstimationMethod } from "@/lib/estimation-decks";

export function useRoomEntry() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [estimationMethod, setEstimationMethod] = useState<EstimationMethod>("fibonacci");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  async function createRoom() {
    setCreating(true);
    setError("");
    try {
      await ensureAnonymousSession();
      const response = await fetch("/api/rooms", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ displayName: name.trim() || "Facilitator", estimationMethod }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "No se pudo crear la sala");
      router.push({ pathname: "/room/[code]", params: { code: result.code } });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ha ocurrido un error");
      setCreating(false);
    }
  }

  function joinRoom() {
    const code = roomCode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    if (code) router.push({ pathname: "/room/[code]", params: { code } });
  }

  return {
    name,
    setName,
    roomCode,
    setRoomCode,
    estimationMethod,
    setEstimationMethod,
    creating,
    error,
    createRoom,
    joinRoom,
  };
}
