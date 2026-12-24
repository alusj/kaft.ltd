// Supabase Edge Function: lets a KAFT owner give a new person admin access from the
// website, when that person has no sign-in account yet. It creates the account with a
// temporary password the owner chooses and adds the person to public.admins.
//
// Only signed-in owners can use it: the caller's own session is checked here.
// Deploy: Supabase > Edge Functions > Deploy a new function > Via editor,
// name it "admin-create-account", paste this file, and turn off "Verify JWT"
// (this code checks the caller itself, which works with the new API keys too).

const url = Deno.env.get("SUPABASE_URL")!;
const named = (variable: string) => {
  try {
    return JSON.parse(Deno.env.get(variable) ?? "{}").default as string | undefined;
  } catch {
    return undefined;
  }
};
const secret = named("SUPABASE_SECRET_KEYS") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const publishable = named("SUPABASE_PUBLISHABLE_KEYS") ?? Deno.env.get("SUPABASE_ANON_KEY")!;
// New secret keys go on the apikey header only; legacy service_role keys also on Authorization.
const service: Record<string, string> = secret.startsWith("sb_")
  ? { apikey: secret, "Content-Type": "application/json" }
  : { apikey: secret, Authorization: `Bearer ${secret}`, "Content-Type": "application/json" };

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "method_not_allowed" });

  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return reply(401, { error: "sign_in" });
  const me = await fetch(`${url}/auth/v1/user`, { headers: { apikey: publishable, Authorization: `Bearer ${token}` } });
  if (!me.ok) return reply(401, { error: "sign_in" });
  const { id } = await me.json();
  const roles = await fetch(`${url}/rest/v1/admins?select=role&user_id=eq.${encodeURIComponent(id)}`, { headers: service });
  if (!roles.ok || (await roles.json())[0]?.role !== "owner") return reply(403, { error: "owner_only" });

  const input = await req.json().catch(() => ({}));
  const email = String(input.email ?? "").trim().toLowerCase();
  const password = String(input.password ?? "");
  const role = String(input.role ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return reply(400, { error: "email" });
  if (password.length < 10 || password.length > 72) return reply(400, { error: "password" });
  if (role !== "owner" && role !== "editor") return reply(400, { error: "role" });

  const created = await fetch(`${url}/auth/v1/admin/users`, {
    method: "POST",
    headers: service,
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  if (created.status === 422 || created.status === 409) return reply(409, { error: "exists" });
  if (!created.ok) return reply(502, { error: "create_failed" });
  const user = await created.json();

  const added = await fetch(`${url}/rest/v1/admins?on_conflict=user_id`, {
    method: "POST",
    headers: { ...service, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ user_id: user.id, role }),
  });
  if (!added.ok) return reply(502, { error: "role_failed" });
  return reply(200, { ok: true });
});
