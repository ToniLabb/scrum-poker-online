import type { Metadata } from "next";
import { RoomClient } from "@/components/room-client";

export const metadata: Metadata = {
  title: "Sala de estimación · Reveal",
  robots: { index: false, follow: false },
};

export default async function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <RoomClient code={code.toUpperCase()} />;
}
