import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("join"),
    displayName: z.string().trim().min(1).max(40),
    role: z.enum(["voter", "spectator"]),
  }),
  z.object({ action: z.literal("vote"), card: z.string().min(1).max(8) }),
  z.object({
    action: z.literal("story"),
    title: z.string().trim().min(1).max(180),
    description: z.string().trim().max(2000).optional(),
  }),
  z.object({ action: z.literal("reveal") }),
  z.object({ action: z.literal("autoReveal"), enabled: z.boolean() }),
  z.object({
    action: z.literal("timerStart"),
    durationMs: z.union([
      z.literal(30000),
      z.literal(60000),
      z.literal(120000),
      z.literal(180000),
      z.literal(300000),
    ]),
  }),
  z.object({
    action: z.literal("timerSettings"),
    enabled: z.boolean(),
    durationMs: z.union([
      z.literal(30000),
      z.literal(60000),
      z.literal(120000),
      z.literal(180000),
      z.literal(300000),
    ]),
  }),
  z.object({ action: z.enum(["timerPause", "timerResume", "timerReset"]) }),
  z.object({ action: z.literal("reset") }),
  z.object({ action: z.literal("quick") }),
  z.object({ action: z.literal("heartbeat") }),
  z.object({ action: z.literal("leave") }),
]);

interface Context {
  params: Promise<{ code: string }>;
}

async function authenticatedClient(request: Request) {
  const supabase = await createClient(
    request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? undefined,
  );
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}

export async function GET(request: Request, context: Context) {
  const { code } = await context.params;
  const { supabase, user } = await authenticatedClient(request);
  if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });

  const { data, error } = await supabase.rpc("get_room_state", { room_code_input: code.toUpperCase() });
  if (error) {
    const status = error.message.includes("NOT_MEMBER") ? 403 : 404;
    return NextResponse.json({ error: error.message }, { status });
  }
  return NextResponse.json(data);
}

export async function POST(request: Request, context: Context) {
  try {
    const { code } = await context.params;
    const body = actionSchema.parse(await request.json());
    const { supabase, user } = await authenticatedClient(request);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });

    let result;
    switch (body.action) {
      case "join":
        result = await supabase.rpc("join_room", {
          room_code_input: code.toUpperCase(),
          display_name_input: body.displayName,
          role_input: body.role,
        });
        break;
      case "vote":
        result = await supabase.rpc("submit_vote", {
          room_code_input: code.toUpperCase(),
          card_input: body.card,
        });
        break;
      case "story":
        result = await supabase.rpc("set_active_story", {
          room_code_input: code.toUpperCase(),
          title_input: body.title,
          description_input: body.description || null,
        });
        break;
      case "reveal":
        result = await supabase.rpc("reveal_round", { room_code_input: code.toUpperCase() });
        break;
      case "autoReveal":
        result = await supabase.rpc("set_auto_reveal", {
          room_code_input: code.toUpperCase(),
          enabled_input: body.enabled,
        });
        break;
      case "timerStart":
        result = await supabase.rpc("start_room_timer", {
          room_code_input: code.toUpperCase(),
          duration_ms_input: body.durationMs,
        });
        break;
      case "timerSettings":
        result = await supabase.rpc("set_room_timer_preferences", {
          room_code_input: code.toUpperCase(),
          enabled_input: body.enabled,
          duration_ms_input: body.durationMs,
        });
        break;
      case "timerPause":
        result = await supabase.rpc("pause_room_timer", { room_code_input: code.toUpperCase() });
        break;
      case "timerResume":
        result = await supabase.rpc("resume_room_timer", { room_code_input: code.toUpperCase() });
        break;
      case "timerReset":
        result = await supabase.rpc("reset_room_timer", { room_code_input: code.toUpperCase() });
        break;
      case "reset":
        result = await supabase.rpc("reset_round", { room_code_input: code.toUpperCase() });
        break;
      case "quick":
        result = await supabase.rpc("start_quick_round", { room_code_input: code.toUpperCase() });
        break;
      case "heartbeat":
        result = await supabase.rpc("touch_room_presence", { room_code_input: code.toUpperCase() });
        break;
      case "leave":
        result = await supabase.rpc("leave_room", { room_code_input: code.toUpperCase() });
        break;
    }
    if (result.error) throw result.error;
    return NextResponse.json({ ok: true });
  } catch (cause) {
    const message =
      cause instanceof Error
        ? cause.message
        : typeof cause === "object" && cause && "message" in cause
          ? String(cause.message)
          : "No se pudo completar la acción";
    const rateLimited = message.includes("RATE_LIMITED") || message.includes("Too many requests");
    return NextResponse.json({ error: message }, { status: rateLimited ? 429 : 400 });
  }
}
