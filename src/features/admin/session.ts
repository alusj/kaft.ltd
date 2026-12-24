import { request } from "@/services/community";

/** A signed-in admin. Kept in this browser tab only, so closing the tab signs out. */
export interface Session {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: { id: string; email?: string };
  role: "owner" | "editor";
}
interface TokenReply {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  expires_at?: number;
  user: { id: string; email?: string };
}
const KEY = "kaft-admin-session";

export function savedSession(): Session | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}
export function keepSession(s: Session | null) {
  if (s) sessionStorage.setItem(KEY, JSON.stringify(s));
  else sessionStorage.removeItem(KEY);
}

async function withRole(t: TokenReply): Promise<Session> {
  const roles = await request<{ role: string }[]>("rest/v1/admins?select=role&user_id=eq." + t.user.id, t.access_token);
  const role = roles[0]?.role;
  if (role !== "owner" && role !== "editor")
    throw Error("Editor access required. Ask a KAFT owner to add your email under Admins.");
  return {
    access_token: t.access_token,
    refresh_token: t.refresh_token,
    expires_at: t.expires_at ?? Math.floor(Date.now() / 1000) + (t.expires_in ?? 3600),
    user: { id: t.user.id, email: t.user.email },
    role,
  };
}

export async function signIn(email: string, password: string) {
  return withRole(await request<TokenReply>("auth/v1/token?grant_type=password", "", "POST", { email, password }));
}
export async function renew(s: Session) {
  return withRole(
    await request<TokenReply>("auth/v1/token?grant_type=refresh_token", "", "POST", { refresh_token: s.refresh_token }),
  );
}
export const expiresSoon = (s: Session) => s.expires_at - 60 < Date.now() / 1000;
