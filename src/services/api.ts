/**
 * Minimal data client. Uses Supabase's REST API with the public anon key
 * (safe in the browser when Row Level Security is enabled — see
 * supabase/migrations). Falls back to a generic JSON form endpoint.
 * No secret keys ever live in this bundle.
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/$/, "");
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
const FORM_ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT?.trim();

export type Backend = "supabase" | "endpoint" | "none";

export const backend: Backend =
  SUPABASE_URL && SUPABASE_ANON_KEY ? "supabase" : FORM_ENDPOINT ? "endpoint" : "none";

export type SubmissionErrorCode = "not_configured" | "network" | "server" | "rate_limited" | "rejected";

export class SubmissionError extends Error {
  constructor(message: string, readonly code: SubmissionErrorCode, readonly status?: number) {
    super(message);
  }
}

const TIMEOUT_MS = 15000;

interface PostOptions {
  headers?: Record<string, string>;
  /** Treat HTTP 409 (duplicate) as success, e.g. an existing newsletter subscriber */
  conflictIsSuccess?: boolean;
}

async function post(url: string, body: unknown, { headers = {}, conflictIsSuccess }: PostOptions = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new SubmissionError("Network error", "network");
  } finally {
    clearTimeout(timer);
  }

  if (res.ok || (conflictIsSuccess && res.status === 409)) return;

  // PostgREST returns { code, message, hint, details }; our rate-limit trigger raises P0001 with "rate_limited".
  let detail: { code?: string; message?: string; hint?: string } = {};
  try {
    detail = await res.json();
  } catch {
    /* non-JSON body */
  }
  if (import.meta.env.DEV) {
    console.error(`[forms] ${res.status} from ${url}`, detail);
    if (res.status === 401 || res.status === 403) console.error("[forms] Check VITE_SUPABASE_ANON_KEY and that the RLS policies from supabase/migrations were applied.");
    if (res.status === 404) console.error("[forms] Table not found. Run the SQL files in supabase/migrations.");
  }
  if (detail.message?.includes("rate_limited")) throw new SubmissionError("Too many submissions", "rate_limited", res.status);
  if (res.status === 400 || res.status === 422) throw new SubmissionError("Submission rejected", "rejected", res.status);
  throw new SubmissionError(`Request failed (${res.status})`, "server", res.status);
}

/** Insert a row into a Supabase table, or forward it to the form endpoint. */
export async function insertRecord(table: string, record: Record<string, unknown>, options: { conflictIsSuccess?: boolean } = {}) {
  if (backend === "supabase") {
    return post(`${SUPABASE_URL}/rest/v1/${table}`, record, {
      ...options,
      headers: {
        apikey: SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Prefer: "return=minimal",
      },
    });
  }
  if (backend === "endpoint") {
    return post(FORM_ENDPOINT!, { table, ...record }, options);
  }
  if (import.meta.env.DEV) {
    // Development preview without a backend: simulate a successful submission.
    console.info(`[dev] Simulated submission to "${table}"`, record);
    await new Promise((r) => setTimeout(r, 700));
    return;
  }
  throw new SubmissionError("Form backend is not configured", "not_configured");
}
