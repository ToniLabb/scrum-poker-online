import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { ESTIMATION_METHODS } from "@/lib/estimation-decks";

const createRoomSchema = z.object({
  displayName: z.string().trim().min(1).max(40),
  estimationMethod: z.enum(ESTIMATION_METHODS).default("fibonacci"),
});

export async function POST(request: Request) {
  try {
    const body = createRoomSchema.parse(await request.json());
    const supabase = await createClient(
      request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? undefined,
    );
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return NextResponse.json({ error: "Sesión no válida" }, { status: 401 });

    const { data, error } = await supabase.rpc("create_room", {
      display_name_input: body.displayName,
      room_name_input: "Planning session",
      estimation_method_input: body.estimationMethod,
    });
    if (error) throw error;
    return NextResponse.json({ code: data });
  } catch (cause) {
    const message =
      cause instanceof Error
        ? cause.message
        : typeof cause === "object" && cause && "message" in cause
          ? String(cause.message)
          : "No se pudo crear la sala";
    const rateLimited = message.includes("RATE_LIMITED") || message.includes("Too many requests");
    return NextResponse.json({ error: message }, { status: rateLimited ? 429 : 400 });
  }
}
