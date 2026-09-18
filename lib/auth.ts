import { createClient } from "@/lib/supabase/browser";

export async function ensureAnonymousSession() {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session;

  const { data: signedIn, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  if (!signedIn.session) throw new Error("No se pudo crear la sesión anónima");
  return signedIn.session;
}
