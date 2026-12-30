// Checks the form-emails function's routing and email content without sending anything.
//   npm run test:emails   (Node 22.6+, which can load TypeScript directly)
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildEmails,
  routeInquiry,
  readyInboxes,
  greetingName,
  DEFAULT_READY_INBOXES,
} from "../supabase/functions/form-emails/index.ts";

const ready = DEFAULT_READY_INBOXES;
const id = "1a2b3c4d-0000-4000-8000-000000000000";
const created_at = "2026-12-30T07:15:00Z";
const inquiry = (extra = {}) => ({
  id, created_at, type: "general", name: "Aminata Sesay", email: "aminata@example.com", phone: "+232 76 000000",
  organization: null, subject: null, division: null, message: "Secret message text that must stay with the team.",
  details: {}, source_path: "/contact", ...extra,
});

test("each form type goes to its department", () => {
  assert.equal(routeInquiry("general", null), "info");
  assert.equal(routeInquiry("partnership", null), "partnerships");
  assert.equal(routeInquiry("careers", null), "careers");
  assert.equal(routeInquiry("course", "academy"), "academy");
  assert.equal(routeInquiry("property", "real-estate"), "realestate");
  assert.equal(routeInquiry("service_request", "computer-lab"), "support");
  assert.equal(routeInquiry("service_request", "technologies"), "technologies");
  assert.equal(routeInquiry("service_request", "enterprise"), "business");
  assert.equal(routeInquiry("service_request", "construction"), "construction");
  assert.equal(routeInquiry("service_request", null), "info");
  assert.equal(routeInquiry("something-else", null), "info");
});

test("partnership: confirmation from KAFT Partnerships, copy to the partnerships inbox", () => {
  const [confirm, team] = buildEmails("inquiries", inquiry({ type: "partnership", details: { partner_type: "investors" } }), ready);
  assert.equal(confirm.from, "KAFT Partnerships <partnerships@mail.kaftltd.com>");
  assert.deepEqual(confirm.to, ["aminata@example.com"]);
  assert.equal(confirm.reply_to, "partnerships@kaftltd.com");
  assert.equal(confirm.subject, "We received your partnership inquiry (KAFT-PAR-1A2B3C)");
  assert.match(confirm.html, /Hello Aminata,/);
  assert.deepEqual(team.to, ["partnerships@kaftltd.com"]);
  assert.equal(team.reply_to, "aminata@example.com");
  assert.match(team.html, /Partner type/);
  assert.match(team.text, /Secret message text/);
});

test("the confirmation never repeats what the sender wrote", () => {
  const [confirm] = buildEmails("inquiries", inquiry({ name: "Win cash at spam.example now" }), ready);
  assert.doesNotMatch(confirm.html + confirm.text, /Secret message text/);
  assert.doesNotMatch(confirm.html + confirm.text, /spam\.example/);
  assert.match(confirm.text, /^Hello Win,$/m);
  const [odd] = buildEmails("inquiries", inquiry({ name: "www.spam.example" }), ready);
  assert.match(odd.text, /^Hello,$/m);
  assert.equal(greetingName("<b>Bob</b>"), null);
  assert.equal(greetingName("Fatmata"), "Fatmata");
  assert.equal(greetingName("O’Brien-Kamara"), "O’Brien-Kamara");
});

test("the team copy escapes HTML and keeps subjects on one line", () => {
  const [, team] = buildEmails("inquiries", inquiry({ name: "Eve\r\nBcc: x@example.com <script>" , message: "<img src=x onerror=alert(1)> hello there" }), ready);
  assert.doesNotMatch(team.html, /<script>|<img src=x/);
  assert.match(team.html, /&lt;img src=x/);
  assert.doesNotMatch(team.subject, /[\r\n]/);
});

test("departments without a Zoho inbox yet fall back to info@", () => {
  const [confirm, team] = buildEmails("inquiries", inquiry({ type: "property", division: "real-estate" }), ready);
  assert.equal(confirm.from, "KAFT Real Estate <realestate@mail.kaftltd.com>");
  assert.equal(confirm.reply_to, "info@kaftltd.com");
  assert.deepEqual(team.to, ["info@kaftltd.com"]);
  const [later] = buildEmails("inquiries", inquiry({ type: "property", division: "real-estate" }), readyInboxes("info,realestate"));
  assert.equal(later.reply_to, "realestate@kaftltd.com");
});

test("join requests come from KAFT Community with the answers in the team copy", () => {
  const row = { id, created_at, name: "Mohamed Bangura", email: "mo@example.com", division: "Technologies",
    answers: { Skills: "React", Motivation: "Learn", "Learning goals": "Ship" } };
  const [confirm, team] = buildEmails("join_requests", row, readyInboxes("info,community"));
  assert.equal(confirm.from, "KAFT Community <community@mail.kaftltd.com>");
  assert.equal(confirm.subject, "We received your request to join the KAFT community (KAFT-JOIN-1A2B3C)");
  assert.deepEqual(team.to, ["community@kaftltd.com"]);
  assert.match(team.html, /Learning goals/);
});

test("newsletter sign-ups get a welcome and no team copy", () => {
  const emails = buildEmails("newsletter_subscribers", { id, created_at, email: "news@example.com" }, ready);
  assert.equal(emails.length, 1);
  assert.equal(emails[0].from, "KAFT News <news@mail.kaftltd.com>");
  assert.equal(emails[0].subject, "Welcome to KAFT News");
  assert.equal(emails[0].reply_to, "info@kaftltd.com");
});

test("every email carries the inline logo and a unique idempotency id", () => {
  const emails = buildEmails("inquiries", inquiry(), ready);
  for (const e of emails) {
    assert.equal(e.attachments[0].content_id, "kaft-logo");
    assert.match(e.html, /cid:kaft-logo/);
    assert.ok(e.attachments[0].content.length > 1000);
  }
  assert.notEqual(emails[0].headers["X-Entity-Ref-ID"], emails[1].headers["X-Entity-Ref-ID"]);
});
