import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./api";
export const connected = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const friendly: Record<string, string> = {
  "23505": "That web address is already used. Choose another.",
  "23514": "One of the values isn’t allowed. Check the form and try again.",
  "42501": "Your account can’t make this change.",
  "42703": "The database needs the latest KAFT setup script before this works.",
  PGRST204: "The database needs the latest KAFT setup script before this works.",
  PGRST202: "The database needs the latest KAFT setup script before this works.",
};
const known: Record<string, string> = {
  owner_only: "Only an owner can manage admins.",
  last_owner: "Keep at least one owner. Make someone else an owner first.",
  invalid_role: "Choose Owner or Editor.",
  rate_limited: "Please wait a few minutes and try again.",
};
export async function request<T>(path: string, token = "", method = "GET", body?: unknown): Promise<T> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) throw Error("KAFT’s member database is not connected yet.");
  const changes = method === "PATCH" || method === "DELETE";
  const response = await fetch(SUPABASE_URL + "/" + path, {
    method,
    signal: AbortSignal.timeout(15000),
    headers: {
      apikey: SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(changes ? { Prefer: "return=representation" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    if (response.status === 401) throw Error("Please sign in again.");
    const detail: { code?: string; message?: string; msg?: string; error_description?: string } = await response
      .json()
      .catch(() => ({}));
    const text = detail.message ?? detail.msg ?? detail.error_description ?? "";
    throw Error(
      known[text] ??
        (detail.code && friendly[detail.code]) ??
        (/invalid login credentials/i.test(text)
          ? "Email or password is incorrect."
          : "Unable to complete the request. Check your details and try again."),
    );
  }
  const result = await response.text();
  const value = result ? JSON.parse(result) : null;
  if (changes && Array.isArray(value) && !value.length) throw Error("Change not saved. Check your access.");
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
  /** Up to 4 more photos (needs setup 0007) */
  photos?: string[];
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
