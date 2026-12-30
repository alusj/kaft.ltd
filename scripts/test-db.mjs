// Runs supabase/migrations in an in-memory Postgres (PGlite) that mimics
// Supabase's roles, then checks the security rules from a visitor's point of view.
//   npm run test:db
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
let failed = 0;
const ok = (name) => console.log(`  ✓ ${name}`);
const bad = (name, detail) => {
  failed++;
  console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
};

async function expectOk(name, sql, params) {
  try {
    const r = await db.query(sql, params);
    ok(name);
    return r;
  } catch (e) {
    bad(name, e.message);
  }
}
async function expectFail(name, sql, params, match) {
  try {
    await db.query(sql, params);
    bad(name, "was allowed");
  } catch (e) {
    if (!match || e.message.includes(match) || e.code === match) ok(name);
    else bad(name, `failed for the wrong reason: ${e.message}`);
  }
}
const asRole = (role, sub = null) =>
  db.exec(`reset role; select set_config('request.jwt.claim.sub', '${sub ?? ""}', false); set role ${role};`);

// Supabase-like environment
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema public, auth to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`);

// pg_net isn't bundled with PGlite: record the calls it would make instead.
await db.exec(`
  create schema net;
  create table net.calls (url text, body jsonb);
  create function net.http_post(url text, body jsonb, headers jsonb, timeout_milliseconds int) returns bigint
    language sql as $$ insert into net.calls values (url, body); select 1::bigint $$;
`);

console.log("Applying migrations");
const dir = "supabase/migrations";
for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
  // gen_random_uuid() is built into Postgres 13+; pgcrypto isn't bundled with PGlite.
  const sql = readFileSync(`${dir}/${file}`, "utf8").replace(/create extension[^;]+;/gi, "");
  try {
    await db.exec(sql);
    ok(file);
  } catch (e) {
    bad(file, e.message);
    process.exit(1);
  }
}

await db.exec(`insert into public.form_email_settings (function_url) values ('https://example.supabase.co/functions/v1/form-emails')`);

// Mirrors what the website sends: only the provided columns, so defaults (id, status, created_at) apply.
const insertSql = (row) =>
  `insert into public.inquiries (${Object.keys(row).join(", ")}) values (${Object.keys(row).map((_, i) => `$${i + 1}`).join(", ")})`;
const inquiry = (email, extra = {}) => ({ type: "general", name: "Test", email, message: "Hello, this is a test message.", ...extra });
const submit = (name, row, expect = "ok", match) =>
  expect === "ok" ? expectOk(name, insertSql(row), Object.values(row)) : expectFail(name, insertSql(row), Object.values(row), match);

console.log("\nVisitor (anon) — inquiries");
await asRole("anon");
await submit("can submit an inquiry", inquiry("a@example.com", { details: JSON.stringify({ device: "Laptop" }) }));
await expectFail("cannot read inquiries", "select * from public.inquiries", [], "permission denied");
await expectFail("cannot update inquiries", "update public.inquiries set status = 'closed'", [], "permission denied");
await expectFail("cannot delete inquiries", "delete from public.inquiries", [], "permission denied");
await submit("rejects an invalid email", inquiry("not-an-email"), "fail", "inquiries_email_format");
await submit("rejects a too-short message", inquiry("b@example.com", { message: "short" }), "fail", "inquiries_message_check");
await submit("rejects an unknown inquiry type", inquiry("c@example.com", { type: "hack" }), "fail", "inquiries_type_check");
await submit("rejects oversized details", inquiry("c@example.com", { details: JSON.stringify({ x: "y".repeat(6000) }) }), "fail", "inquiries_details_size");
await submit("status sent by a visitor is ignored", inquiry("d@example.com", { status: "closed" }));
for (let i = 0; i < 3; i++) await db.query(insertSql(inquiry("A@Example.com ")), Object.values(inquiry("A@Example.com ")));
await submit("5th inquiry from one email in an hour is allowed (case-insensitive)", inquiry("a@example.com"));
await submit("6th inquiry from one email in an hour is blocked", inquiry("a@example.com"), "fail", "rate_limited");

console.log("\nVisitor (anon) — newsletter");
await expectOk("can subscribe", "insert into public.newsletter_subscribers (email) values ($1)", ["news@example.com"]);
await expectFail("duplicate (any case) is rejected as a conflict", "insert into public.newsletter_subscribers (email) values ($1)", [" NEWS@example.com"], "duplicate key");
await expectFail("cannot read subscribers", "select * from public.newsletter_subscribers", [], "permission denied");

console.log("\nVisitor (anon) — published content");
await db.exec("reset role");
await db.exec(`
  insert into public.news_posts (slug, title, published) values ('live', 'Live', true), ('draft', 'Draft', false);
  insert into public.job_openings (slug, title, location, type, published, closing_date)
    values ('open', 'Open', 'X', 'full-time', true, current_date + 7), ('closed', 'Closed', 'X', 'full-time', true, current_date - 1);
  insert into public.projects (slug, title, category, division, published, verified)
    values ('v', 'Verified', 'technology', 'technologies', true, true), ('u', 'Unverified', 'technology', 'technologies', true, false);
`);
await asRole("anon");
const news = await db.query("select slug from public.news_posts");
news.rows.length === 1 && news.rows[0].slug === "live" ? ok("sees only published news") : bad("news visibility", JSON.stringify(news.rows));
const jobs = await db.query("select slug from public.job_openings");
jobs.rows.length === 1 && jobs.rows[0].slug === "open" ? ok("sees only open jobs") : bad("job visibility", JSON.stringify(jobs.rows));
const proj = await db.query("select slug from public.projects");
proj.rows.length === 1 && proj.rows[0].slug === "v" ? ok("sees only verified projects") : bad("project visibility", JSON.stringify(proj.rows));
await expectFail("cannot publish news", "insert into public.news_posts (slug, title, published) values ('x', 'x', true)", [], "row-level security");
await expectFail("cannot make themselves an admin", "insert into public.admins (user_id) values (gen_random_uuid())", [], "row-level security");

console.log("\nSigned-in users");
await db.exec("reset role");
const adminId = "11111111-1111-1111-1111-111111111111";
const userId = "22222222-2222-2222-2222-222222222222";
await db.exec(`insert into auth.users values ('${adminId}'), ('${userId}'); insert into public.admins (user_id, role) values ('${adminId}', 'owner');`);
await asRole("authenticated", userId);
const asUser = await db.query("select count(*)::int as n from public.inquiries");
asUser.rows[0].n === 0 ? ok("ordinary signed-in user sees no inquiries") : bad("non-admin read inquiries", `${asUser.rows[0].n} rows`);
await asRole("authenticated", adminId);
const asAdmin = await db.query("select count(*)::int as n, bool_and(status = 'new') as all_new from public.inquiries");
asAdmin.rows[0].n > 0 ? ok(`admin sees all inquiries (${asAdmin.rows[0].n})`) : bad("admin read inquiries");
asAdmin.rows[0].all_new ? ok("every submitted inquiry was stored with status 'new'") : bad("status override");
await expectOk("admin can update an inquiry's status", "update public.inquiries set status = 'in_review' where email = 'd@example.com'");
await db.exec("reset role");

const joinSQL = `insert into public.join_requests(name,email,division,answers,consent)
 values('Test Member','member@example.org','Health','{"Skills":"Writing","Learning goals":"Editing","Motivation":"Mentoring"}',true)`;
await asRole("anon");
await expectOk("visitor can request membership", joinSQL);
await expectFail("duplicate joins throttled",joinSQL,[],"rate_limited");
await expectFail("visitor cannot list requests","select * from public.join_requests",[],"42501");
await expectFail("visitor cannot publish members","insert into public.team_members(name) values ('Fake')",[],"42501");
await asRole("authenticated",userId);
if((await db.query("select * from public.join_requests")).rows.length) bad("request leaked");
await expectFail("ordinary account cannot create profiles","insert into public.team_members(name) values ('Fake')",[],"42501");
await asRole("authenticated",adminId);
await expectOk("editor can approve","update public.join_requests set status='Approved'");
await expectOk("approval is idempotent","update public.join_requests set status='Approved'");
if((await db.query("select * from public.team_members where name='Test Member' and not published")).rows.length!==1)bad("approval must create one private profile");
await expectFail("publication requires consent","update public.team_members set published=true",[],"23514");
await expectOk("publish with consent","update public.team_members set published=true,consent=true where name='Test Member'");
await expectOk("editor can add divisions","insert into public.division_directory(slug,title,summary,icon,status) values ('health','Health','Wellbeing','health','Coming soon')");
await asRole("anon");
if((await db.query("select name from public.team_members")).rows.length!==1)bad("team visibility");else ok("only published profiles are public");
await db.exec("reset role");

console.log("\nForm emails");
await asRole("anon");
await expectOk("visitor can still submit when emails are on", insertSql(inquiry("mail@example.com", { emailed_at: "2026-01-01T00:00:00Z" })), Object.values(inquiry("mail@example.com", { emailed_at: "2026-01-01T00:00:00Z" })));
await expectFail("visitor cannot read the email settings", "select * from public.form_email_settings", [], "permission denied");
await expectFail("visitor cannot trigger the retry job", "select public.retry_form_emails()", [], "permission denied");
await expectFail("visitor cannot call the email request directly", "select public.request_form_email('inquiries', gen_random_uuid())", [], "permission denied");
await db.exec("reset role");
{
  const sent = (await db.query("select emailed_at from public.inquiries where email = 'mail@example.com'")).rows[0];
  sent && sent.emailed_at === null ? ok("emailed_at sent by a visitor is ignored") : bad("emailed_at sent by a visitor is ignored", JSON.stringify(sent));
  const counts = (await db.query(`select
      (select count(*) from public.inquiries)::int as inquiries,
      (select count(*) from net.calls where body->>'table' = 'inquiries')::int as inquiry_calls,
      (select count(*) from public.join_requests)::int as joins,
      (select count(*) from net.calls where body->>'table' = 'join_requests')::int as join_calls,
      (select count(*) from net.calls where body->>'table' = 'newsletter_subscribers')::int as news_calls,
      (select count(*) from public.newsletter_subscribers)::int as subscribers`)).rows[0];
  counts.inquiries > 0 && counts.inquiries === counts.inquiry_calls ? ok(`each new inquiry asks for its emails (${counts.inquiry_calls})`) : bad("each new inquiry asks for its emails", JSON.stringify(counts));
  counts.joins > 0 && counts.joins === counts.join_calls ? ok("each join request asks for its emails") : bad("each join request asks for its emails", JSON.stringify(counts));
  counts.subscribers === counts.news_calls ? ok("each newsletter sign-up asks for its email") : bad("each newsletter sign-up asks for its email", JSON.stringify(counts));
  const call = (await db.query("select url, body from net.calls limit 1")).rows[0];
  call?.url.endsWith("/functions/v1/form-emails") && Object.keys(call.body).sort().join() === "id,table"
    ? ok("the request carries only the table and the row id")
    : bad("the request carries only the table and the row id", JSON.stringify(call));
  await db.exec("delete from net.calls; update public.inquiries set created_at = now() - interval '5 minutes', emailed_at = null; update public.inquiries set emailed_at = now() where email = 'a@example.com'");
  const retried = (await db.query("select public.retry_form_emails() as n")).rows[0].n;
  const pending = (await db.query("select count(*)::int as n from public.inquiries where emailed_at is null")).rows[0].n;
  retried >= pending && pending > 0 ? ok(`retry asks again for rows not yet emailed (${retried})`) : bad("retry asks again for rows not yet emailed", `${retried} vs ${pending}`);
  await db.exec("delete from net.calls; update public.inquiries set created_at = now() - interval '3 days'");
  const old = (await db.query("select public.retry_form_emails() as n")).rows[0].n;
  old === 0 ? ok("retry leaves rows older than a day alone") : bad("retry leaves rows older than a day alone", String(old));
  await db.exec("delete from public.form_email_settings");
  await asRole("anon");
  await expectOk("submissions still work with no function address set", insertSql(inquiry("nourl@example.com")), Object.values(inquiry("nourl@example.com")));
  await db.exec("reset role");
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll database checks passed.");
process.exit(failed ? 1 : 0);
