"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useRoom } from "@/hooks/use-room";
import { JoinRoom, LoadingRoom, MissingRoom } from "@/components/room/room-states";
import { PokerTable } from "@/components/room/poker-table";
import { RoomHeader } from "@/components/room/room-header";
import { TicketPanel } from "@/components/room/ticket-panel";
import { EstimationHistory } from "@/components/room/estimation-history";
import type { RoomTheme } from "@/lib/types";

export function RoomClient({ code }: { code: string }) {
  const router = useRouter();
  const roomState = useRoom(code);
  const { screen, room, busy, error, command } = roomState;
  const [roomTheme, setRoomTheme] = useState<RoomTheme>("casino");

  useEffect(() => {
    const savedTheme = localStorage.getItem("scrum-poker-room-theme");
    if (["casino", "minimal"].includes(savedTheme ?? "")) {
      const timeout = window.setTimeout(() => setRoomTheme(savedTheme as RoomTheme), 0);
      return () => window.clearTimeout(timeout);
    }
  }, []);

  const changeRoomTheme = (theme: RoomTheme) => {
    setRoomTheme(theme);
    localStorage.setItem("scrum-poker-room-theme", theme);
  };
  const goHome = () => router.push("/");
  const leaveRoom = async () => {
    await roomState.leave();
    goHome();
  };

  if (screen === "loading") return <LoadingRoom />;
  if (screen === "missing") return <MissingRoom error={error} onBack={goHome} />;
  if (screen === "join") {
    return (
      <JoinRoom
        code={code}
        busy={busy}
        error={error}
        onJoin={(displayName, role) => command({ action: "join", displayName, role })}
      />
    );
  }
  if (!room) return null;

  return (
    <main className="noise min-h-screen">
      <RoomHeader code={code} />
      <div className="mx-auto grid max-w-[1500px] gap-5 px-4 py-5 sm:px-7 lg:grid-cols-[minmax(0,1fr)_300px]">
        <PokerTable
          room={room}
          stats={roomState.stats}
          selectedVote={roomState.selectedVote}
          canVote={roomState.canVote}
          canFacilitate={roomState.canFacilitate}
          busy={busy}
          error={error}
          theme={roomTheme}
          onVote={roomState.vote}
          onAutoReveal={(enabled) => command({ action: "autoReveal", enabled })}
          onThemeChange={changeRoomTheme}
          onCommand={(value) => command(typeof value === "string" ? { action: value } : value)}
        />
        <div>
          <TicketPanel
            story={room.story}
            canFacilitate={roomState.canFacilitate}
            busy={busy}
            onAdd={(title) => command({ action: "story", title })}
            onFreeVote={() => command({ action: "quick" })}
            onLeave={leaveRoom}
          />
          <EstimationHistory entries={room.history} />
        </div>
      </div>
    </main>
  );
}
