import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json(405, { error: "Metodo non consentito." });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");

    // Supabase's current server-side key is provided as a JSON map.
    // The "default" secret key has service_role privileges and bypasses RLS.
    const rawSecretKeys = Deno.env.get("SUPABASE_SECRET_KEYS");
    let serviceRoleKey: string | undefined;

    try {
      const secretKeys = rawSecretKeys ? JSON.parse(rawSecretKeys) : {};
      serviceRoleKey = secretKeys.default;
    } catch (error) {
      console.error("SUPABASE_SECRET_KEYS non è un JSON valido:", error);
    }

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      console.error("Configurazione mancante:", {
        hasSupabaseUrl: Boolean(supabaseUrl),
        hasAnonKey: Boolean(anonKey),
        hasDefaultSecretKey: Boolean(serviceRoleKey),
      });
      return json(500, { error: "Configurazione server incompleta: chiave segreta Supabase non disponibile." });
    }

    const authHeader = req.headers.get("Authorization") || "";
    const jwt = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!jwt) {
      return json(401, { error: "Autenticazione richiesta." });
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Diagnostica temporanea: legge il ruolo PostgreSQL e i permessi effettivi.
    const { data: permissionDiagnostics, error: diagnosticsError } = await adminClient
      .rpc("debug_admin_delete_permissions");
    console.log("admin-delete-user permission diagnostics:", {
      data: permissionDiagnostics,
      error: diagnosticsError?.message ?? null,
    });

    const { data: authData, error: authError } = await authClient.auth.getUser(jwt);
    if (authError || !authData.user) {
      return json(401, { error: "Sessione non valida." });
    }

    const callerId = authData.user.id;
    const { data: callerRole, error: callerRoleError } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", callerId)
      .eq("role", "admin")
      .maybeSingle();

    if (callerRoleError) {
      console.error("Errore verifica ruolo amministratore:", callerRoleError);
      return json(500, { error: "Impossibile verificare i permessi amministratore." });
    }

    if (!callerRole) {
      return json(403, { error: "Solo l'amministratore può eliminare account." });
    }

    let body: { userId?: string };
    try {
      body = await req.json();
    } catch {
      return json(400, { error: "Richiesta non valida." });
    }

    const targetId = body.userId;
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!targetId || !uuidPattern.test(targetId)) {
      return json(400, { error: "ID utente non valido." });
    }

    if (targetId === callerId) {
      return json(403, { error: "Non puoi eliminare il tuo account amministratore." });
    }

    const [
      { data: targetRole, error: targetRoleError },
      { data: targetProfile, error: targetProfileError },
    ] = await Promise.all([
      adminClient
        .from("user_roles")
        .select("role")
        .eq("user_id", targetId)
        .eq("role", "admin")
        .maybeSingle(),
      adminClient
        .from("profiles")
        .select("role")
        .eq("id", targetId)
        .maybeSingle(),
    ]);

    if (targetRoleError || targetProfileError) {
      console.error("Errore verifica account da eliminare:", targetRoleError || targetProfileError);
      return json(500, { error: "Impossibile verificare il ruolo dell'account da eliminare." });
    }

    if (targetRole || targetProfile?.role === "admin") {
      return json(403, { error: "Gli account amministratore sono protetti e non possono essere eliminati." });
    }

    const cleanup = async (
      label: string,
      operation: PromiseLike<{ error: { message: string } | null }>,
    ) => {
      const { error } = await operation;
      if (error) {
        throw new Error("Pulizia " + label + ": " + error.message);
      }
    };

    // Recupera le immagini associate alle giocate dell'utente.
    const { data: userPlays, error: playsReadError } = await adminClient
      .from("plays")
      .select("image_path")
      .eq("user_id", targetId);

    if (playsReadError) {
      throw new Error("Lettura giocate: " + playsReadError.message);
    }

    const imagePaths = (userPlays || [])
      .map((item) => item.image_path)
      .filter((path): path is string => typeof path === "string" && path.length > 0);

    if (imagePaths.length > 0) {
      const { error } = await adminClient.storage.from("giocate").remove(imagePaths);
      if (error) {
        throw new Error("Eliminazione immagini: " + error.message);
      }
    }

    // Elimina i dati collegati prima del profilo e dell'account Auth.
    await cleanup("giocate", adminClient.from("plays").delete().eq("user_id", targetId));
    await cleanup("pronostici", adminClient.from("predictions").delete().eq("expert_id", targetId));
    await cleanup("cuori", adminClient.from("likes").delete().eq("user_id", targetId));
    await cleanup("cuori alle giocate", adminClient.from("play_likes").delete().eq("user_id", targetId));
    await cleanup("visualizzazioni", adminClient.from("play_views").delete().eq("user_id", targetId));
    await cleanup("visitatori invitati", adminClient.from("invited_visitors").delete().eq("user_id", targetId));
    await cleanup("notifiche", adminClient.from("push_subscriptions").delete().eq("user_id", targetId));
    await cleanup(
      "seguiti",
      adminClient
        .from("tipster_follows")
        .delete()
        .or(`follower_id.eq.${targetId},tipster_id.eq.${targetId}`),
    );
    await cleanup(
      "richieste tipster",
      adminClient
        .from("tipster_requests")
        .delete()
        .or(`user_id.eq.${targetId},reviewed_by.eq.${targetId}`),
    );
    await cleanup(
      "codici d'invito",
      adminClient.from("invite_codes").update({ redeemed_by: null }).eq("redeemed_by", targetId),
    );
    await cleanup("ruoli", adminClient.from("user_roles").delete().eq("user_id", targetId));
    await cleanup("profilo", adminClient.from("profiles").delete().eq("id", targetId));

    const { error: authDeleteError } = await adminClient.auth.admin.deleteUser(targetId);
    if (authDeleteError) {
      throw new Error("Eliminazione account Auth: " + authDeleteError.message);
    }

    return json(200, { success: true });
  } catch (error) {
    console.error("admin-delete-user failed:", error);
    return json(500, {
      error: error instanceof Error ? error.message : "Errore durante l'eliminazione dell'account.",
    });
  }
});
