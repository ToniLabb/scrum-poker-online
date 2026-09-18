import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const createRoomSchema = z.object({
  displayName: z.string().trim().min(1).max(40),
});

export async function POST(request: Request) {
  try {
    const body = createRoomSchema.parse(await request.json());
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return NextResponse.json({ error: "Sesión no válida" }, { status: 401 });

    const { data, error } = await supabase.rpc("create_room", {
      display_name_input: body.displayName,
      room_name_input: "Planning session",
    });
    if (error) throw error;
    return NextResponse.json({ code: data });
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "No se pudo crear la sala";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
