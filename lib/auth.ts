import { createClient } from "@/lib/supabase/browser";

export async function ensureAnonymousSession() {
  const supabase = createClient();
  const { data: sessionData } = await supabase.auth.getSession();

  if (sessionData.session) {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (!userError && userData.user) return sessionData.session;
    await supabase.auth.signOut({ scope: "local" });
  }

  const { data: signedIn, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  if (!signedIn.session) throw new Error("No se pudo crear la sesión anónima");
  return signedIn.session;
}
