// Checks that the website can talk to Supabase and that the database is set up safely.
//   npm run check:backend            read-only checks
//   npm run check:backend -- --write also submits one test inquiry (delete it afterwards)
import { readEnv } from "./env.mjs";

const env = readEnv(process.argv.includes("--dev") ? "development" : "production");
const url = env.VITE_SUPABASE_URL?.trim().replace(/\/$/, "");
const key = env.VITE_SUPABASE_ANON_KEY?.trim();
const write = process.argv.includes("--write");

let failed = 0;
const pass = (msg) => console.log(`  ✓ ${msg}`);
const fail = (msg, hint) => {
  failed++;
  console.log(`  ✗ ${msg}${hint ? `\n      → ${hint}` : ""}`);
};

if (!url || !key) {
  console.log("VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are not set (add them to .env.local).");
  process.exit(1);
}
if (key.startsWith("sb_secret_") || /service_role/.test(Buffer.from(key.split(".")[1] ?? "", "base64url").toString())) {
  console.log("STOP: VITE_SUPABASE_ANON_KEY is a secret (service_role) key. Never put that key in the website. Use the anon / publishable key.");
  process.exit(1);
}

const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
const get = (path) => fetch(`${url}/rest/v1/${path}`, { headers });

console.log(`Checking ${url}\n`);

try {
  const res = await get("news_posts?select=id&limit=1");
  if (res.ok) pass("Connected; published content is readable (0001 applied)");
  else if (res.status === 401) fail("Key rejected", "Copy the anon/public key from Project Settings → API.");
  else if (res.status === 404) fail("news_posts table missing", "Run supabase/migrations/0001_initial_schema.sql.");
  else fail(`Unexpected response ${res.status}`, await res.text());
} catch (e) {
  fail("Could not reach Supabase", `Check VITE_SUPABASE_URL. (${e.message})`);
  process.exit(1);
}

{
  const res = await get("job_openings?select=id&limit=1");
  res.ok ? pass("Job openings table present (0002 applied)") : fail("job_openings not readable", "Run supabase/migrations/0002_news_categories_and_jobs.sql.");
}

{
  const res = await get("inquiries?select=id&limit=1");
  const body = res.ok ? await res.json() : null;
  if (!res.ok) pass("Visitors cannot read submitted inquiries (0003 applied)");
  else if (Array.isArray(body) && body.length === 0) fail("Inquiries are hidden by RLS, but read access was not revoked", "Run supabase/migrations/0003_submission_protection.sql.");
  else fail("DANGER: inquiries are publicly readable", "Enable RLS and run all migrations before going live.");
}

for (const table of ["division_directory", "team_members"]) {
  const res = await get(table + "?select=*&limit=0");
  res.ok ? pass(table + " is connected") : fail(table + " unavailable", String(res.status));
}
const privateRequests = await get("join_requests?select=id&limit=1");
[401, 403].includes(privateRequests.status)
  ? pass("Anonymous reads of join requests denied")
  : fail("Check join request access", String(privateRequests.status));

if (write) {
  const res = await fetch(`${url}/rest/v1/inquiries`, {
    method: "POST",
    headers: { ...headers, Prefer: "return=minimal" },
    body: JSON.stringify({
      type: "general",
      name: "Website connection test",
      email: "connection-test@example.com",
      message: "Automated test from npm run check:backend -- --write. Safe to delete.",
      details: { test: "true" },
      source_path: "/check-backend",
    }),
  });
  res.ok
    ? pass("Test inquiry submitted. Delete it in Table Editor → inquiries (name: Website connection test).")
    : fail(`Test inquiry failed (${res.status})`, await res.text());
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed. Forms will save to this database.");
process.exit(failed ? 1 : 0);
