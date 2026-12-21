import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./api";
export const connected = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export async function request<T>(path: string, token = "", method = "GET", body?: unknown): Promise<T> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) throw Error("KAFT’s member database is not connected yet.");
  const response = await fetch(SUPABASE_URL + "/" + path, {
    method,
    signal: AbortSignal.timeout(15000),
    headers: {
      apikey: SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(method === "PATCH" ? { Prefer: "return=representation" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok)
    throw Error(
      response.status === 401
        ? "Please sign in again."
        : "Unable to complete the request. Check your details and try again.",
    );
  const result = await response.text();
  const value = result ? JSON.parse(result) : null;
  if (method === "PATCH" && !value.length) throw Error("Change not saved. Check your access.");
  return value;
}
export interface Member {
  id: string;
  name: string;
  position: string;
  division: string;
  category: string;
  bio: string;
  photo: string;
  links: string[];
  skills: string;
  joined: string | null;
  priority: number;
  consent: boolean;
  featured: boolean;
  published: boolean;
  active: boolean;
}
export interface Entry {
  slug: string;
  title: string;
  summary: string;
  status: string;
  lead: string;
  icon: string;
}
export interface JoinRequest {
  id: string;
  name: string;
  email: string;
  division: string;
  answers: Record<string, string>;
  status: string;
  created_at: string;
}
