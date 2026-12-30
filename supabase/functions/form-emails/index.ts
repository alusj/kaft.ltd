// Supabase Edge Function "form-emails": the emails behind every form on the KAFT website.
//
// For each new submission it sends two emails through Resend:
//   1. A branded confirmation to the person who sent the form, from the department that
//      handles it (for example "KAFT Partnerships <partnerships@mail.kaftltd.com>"), with
//      Reply-To set to that department's kaftltd.com inbox, so a reply reaches the team.
//   2. A copy of the full submission to that department's kaftltd.com inbox, with
//      Reply-To set to the sender, so the team can answer with one click.
// Newsletter sign-ups get the confirmation only.
//
// It is called by database triggers (see supabase/migrations/0008_form_emails.sql) with
// {"table": "...", "id": "..."}. It reads the row itself with the project's secret key and
// marks it with emailed_at before sending, so each submission is emailed once, and a call
// that names an old, unknown or already-emailed row sends nothing.
//
// Deploy: Supabase > Edge Functions > Deploy a new function > Via editor, name it
// "form-emails", paste this file, and turn off "Verify JWT".
// Secrets (Edge Functions > Secrets):
//   RESEND_API_KEY   a Resend API key that can send from mail.kaftltd.com (required)
//   READY_INBOXES    optional, comma-separated inbox names that exist in Zoho Mail, e.g.
//                    "info,support,partnerships,careers,academy,community". Departments whose
//                    inbox is not listed fall back to info@kaftltd.com. Default: the five below.

// ── Departments ─────────────────────────────────────────────────────────────────────────

export const SEND_DOMAIN = "mail.kaftltd.com";
export const INBOX_DOMAIN = "kaftltd.com";
export const SITE_URL = "https://kaftltd.com";
/** Zoho Mail aliases that existed when this was written (Dec 30 2026). */
export const DEFAULT_READY_INBOXES = ["info", "support", "partnerships", "careers", "academy"];

export interface Department {
  /** Display name used as the sender name and in the email header */
  name: string;
  /** Local part of the sending address on mail.kaftltd.com */
  sender: string;
  /** Local part of the receiving inbox on kaftltd.com (replies and team copies go here) */
  inbox: string;
  /** Short code used in reference numbers */
  code: string;
  /** What the person sent, as it reads in "We received your ..." */
  label: string;
  /** One or two sentences on what happens next */
  next: string;
  /** Send a copy of the submission to the department inbox */
  teamCopy: boolean;
}

export const departments = {
  info: {
    name: "KAFT Info",
    sender: "info",
    inbox: "info",
    code: "GEN",
    label: "message",
    next: "A member of our team will read your message and get back to you by email.",
    teamCopy: true,
  },
  partnerships: {
    name: "KAFT Partnerships",
    sender: "partnerships",
    inbox: "partnerships",
    code: "PAR",
    label: "partnership inquiry",
    next: "Our partnerships team will review your proposal and contact you to discuss the next steps.",
    teamCopy: true,
  },
  careers: {
    name: "KAFT Careers",
    sender: "careers",
    inbox: "careers",
    code: "CAR",
    label: "expression of interest",
    next: "We keep every expression of interest on file and will contact you when an opening matches your skills.",
    teamCopy: true,
  },
  community: {
    name: "KAFT Community",
    sender: "community",
    inbox: "community",
    code: "JOIN",
    label: "request to join the KAFT community",
    next: "We review every request and will email you once yours has been reviewed. Membership is voluntary and unpaid.",
    teamCopy: true,
  },
  academy: {
    name: "KAFT Academy",
    sender: "academy",
    inbox: "academy",
    code: "ACA",
    label: "registration of interest",
    next: "We'll email you when courses open, with dates and how to enrol.",
    teamCopy: true,
  },
  support: {
    name: "KAFT Computer Lab Support",
    sender: "support",
    inbox: "support",
    code: "SUP",
    label: "service request",
    next: "A technician will review your request and contact you to arrange the next step.",
    teamCopy: true,
  },
  technologies: {
    name: "KAFT Technologies",
    sender: "technologies",
    inbox: "technologies",
    code: "TEC",
    label: "project inquiry",
    next: "Our technology team will review your project and contact you to talk it through.",
    teamCopy: true,
  },
  business: {
    name: "KAFT Entrepreneurship",
    sender: "business",
    inbox: "business",
    code: "BUS",
    label: "request for business support",
    next: "Our business development team will review your request and contact you to discuss how we can help.",
    teamCopy: true,
  },
  realestate: {
    name: "KAFT Real Estate",
    sender: "realestate",
    inbox: "realestate",
    code: "PRO",
    label: "property inquiry",
    next: "Our real estate team will review your inquiry and contact you with details.",
    teamCopy: true,
  },
  construction: {
    name: "KAFT Construction",
    sender: "construction",
    inbox: "construction",
    code: "CON",
    label: "project inquiry",
    next: "Our construction team will review your project and contact you to discuss it.",
    teamCopy: true,
  },
  news: {
    name: "KAFT News",
    sender: "news",
    inbox: "info",
    code: "NEWS",
    label: "newsletter subscription",
    next: "We'll send you occasional news from KAFT. To stop, reply to this email with the word unsubscribe.",
    teamCopy: false,
  },
} satisfies Record<string, Department>;

export type DepartmentKey = keyof typeof departments;

/** Service requests are routed by the division page they came from. */
const serviceRequestByDivision: Record<string, DepartmentKey> = {
  "computer-lab": "support",
  technologies: "technologies",
  enterprise: "business",
  construction: "construction",
  "real-estate": "realestate",
  academy: "academy",
};

export function routeInquiry(type: string, division: string | null | undefined): DepartmentKey {
  switch (type) {
    case "partnership":
      return "partnerships";
    case "careers":
      return "careers";
    case "course":
      return "academy";
    case "property":
      return "realestate";
    case "service_request":
      return serviceRequestByDivision[division ?? ""] ?? "info";
    default:
      return "info";
  }
}

export function inboxFor(dept: Department, ready: string[]): string {
  return `${ready.includes(dept.inbox) ? dept.inbox : "info"}@${INBOX_DOMAIN}`;
}

export function readyInboxes(value: string | undefined): string[] {
  const list = (value ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return list.length ? list : DEFAULT_READY_INBOXES;
}

// ── Helpers ─────────────────────────────────────────────────────────────────────────────

export const escapeHtml = (value: unknown) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Strip line breaks and control characters so user text can't break a header. */
const oneLine = (value: unknown, max = 80) =>
  String(value ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export function reference(dept: Department, id: string): string {
  return `KAFT-${dept.code}-${id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
}

/**
 * The confirmation goes to an address typed into a public form, so it must not carry
 * text the sender wrote (that would let anyone use KAFT to send their words to anyone).
 * The greeting uses the first name only when it is a plain name.
 */
export function greetingName(name: string | null | undefined): string | null {
  const first = String(name ?? "").trim().split(/\s+/)[0] ?? "";
  return /^[\p{L}][\p{L}'’-]{0,29}$/u.test(first) ? first : null;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Freetown",
    timeZoneName: "short",
  });

const humanKey = (key: string) => {
  const spaced = key.replace(/_/g, " ").trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

// ── Email layout ────────────────────────────────────────────────────────────────────────

const LOGO_CID = "kaft-logo";
const navy = "#071A2B";
const gold = "#C8A45D";
const ink = "#0D1B2A";
const body = "#44536A";
const muted = "#6B7A90";
const line = "#E3E8EE";
const mist = "#F4F6F8";

const company = {
  legal: "KAFT Limited",
  number: "SL-2026-127026",
  address: "26A Grassfield, Lumley, Freetown, Sierra Leone",
};

function layout(dept: Department, preheader: string, content: string, footerNote: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(dept.name)}</title></head>
<body style="margin:0;padding:0;background:${mist};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${mist};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid ${line};border-radius:8px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;">
<tr><td style="background:${navy};padding:22px 28px;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="vertical-align:middle;"><img src="cid:${LOGO_CID}" width="44" height="44" alt="KAFT" style="display:block;border:0;border-radius:7px;"></td>
<td style="vertical-align:middle;padding-left:12px;">
<div style="font-size:20px;font-weight:bold;letter-spacing:3px;color:#ffffff;line-height:1;">KAFT</div>
<div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${gold};margin-top:6px;line-height:1;">${escapeHtml(dept.name.replace(/^KAFT\s+/, ""))}</div>
</td></tr></table>
</td></tr>
<tr><td style="height:4px;background:${gold};font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:28px;color:${body};font-size:15px;line-height:1.6;">${content}</td></tr>
<tr><td style="padding:20px 28px;border-top:1px solid ${line};background:${mist};color:${muted};font-size:12px;line-height:1.6;">
<strong style="color:${ink};">${company.legal}</strong> · Company No. ${company.number}<br>${company.address}<br>
<a href="${SITE_URL}" style="color:#145DA0;text-decoration:none;">kaftltd.com</a>${footerNote ? `<br><br>${footerNote}` : ""}
</td></tr>
</table></td></tr></table></body></html>`;
}

// ── Messages ────────────────────────────────────────────────────────────────────────────

export interface Submission {
  table: "inquiries" | "join_requests" | "newsletter_subscribers";
  id: string;
  name: string | null;
  email: string;
  createdAt: string;
  /** Labelled fields for the team copy, in order */
  fields: [string, string][];
  /** The long free text, for the team copy */
  message: string | null;
}

export interface OutgoingEmail {
  from: string;
  to: string[];
  reply_to: string;
  subject: string;
  html: string;
  text: string;
  attachments: { filename: string; content: string; content_id: string }[];
  headers: Record<string, string>;
}

export function confirmationEmail(dept: Department, sub: Submission, ready: string[], logo: string): OutgoingEmail {
  const ref = reference(dept, sub.id);
  const replyTo = inboxFor(dept, ready);
  const first = greetingName(sub.name);
  const hello = first ? `Hello ${first},` : "Hello,";
  const newsletter = sub.table === "newsletter_subscribers";
  const subject = newsletter ? "Welcome to KAFT News" : `We received your ${dept.label} (${ref})`;
  const intro = newsletter
    ? "Thank you for subscribing to news from KAFT Limited."
    : `Thank you for contacting KAFT Limited. We have received your ${dept.label}, and it is now with ${dept.name}.`;
  const received = formatDate(sub.createdAt);

  const content = `
<p style="margin:0 0 16px;color:${ink};font-size:17px;">${escapeHtml(hello)}</p>
<p style="margin:0 0 20px;">${escapeHtml(intro)}</p>
${
  newsletter
    ? ""
    : `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border:1px solid ${line};border-left:4px solid ${gold};border-radius:6px;">
<tr><td style="padding:14px 16px;">
<div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${muted};">Your reference</div>
<div style="font-size:18px;font-weight:bold;color:${ink};margin-top:4px;font-family:'Courier New',monospace;">${ref}</div>
<div style="font-size:13px;color:${muted};margin-top:6px;">Received ${escapeHtml(received)}</div>
</td></tr></table>`
}
<p style="margin:0 0 6px;color:${ink};font-weight:bold;">What happens next</p>
<p style="margin:0 0 20px;">${escapeHtml(dept.next)}</p>
<p style="margin:0 0 20px;">${
    newsletter
      ? `Questions? Reply to this email and it will reach our team at <a href="mailto:${replyTo}" style="color:#145DA0;">${replyTo}</a>.`
      : `Need to add something? Reply to this email and include your reference. Your reply goes straight to ${escapeHtml(dept.name)} at <a href="mailto:${replyTo}" style="color:#145DA0;">${replyTo}</a>.`
  }</p>
<p style="margin:0;">Kind regards,<br><strong style="color:${ink};">${escapeHtml(dept.name)}</strong><br>KAFT Limited</p>`;

  const footerNote = "You are receiving this email because this address was entered on a form at kaftltd.com. If that wasn't you, you can ignore this email.";

  const text = [
    hello,
    "",
    intro,
    ...(newsletter ? [] : ["", `Your reference: ${ref}`, `Received: ${received}`]),
    "",
    "What happens next",
    dept.next,
    "",
    newsletter
      ? `Questions? Reply to this email and it will reach our team at ${replyTo}.`
      : `Need to add something? Reply to this email and include your reference. Your reply goes straight to ${dept.name} at ${replyTo}.`,
    "",
    "Kind regards,",
    dept.name,
    "KAFT Limited",
    "",
    "--",
    `${company.legal} · Company No. ${company.number}`,
    company.address,
    SITE_URL,
    "",
    footerNote,
  ].join("\n");

  return {
    from: `${dept.name} <${dept.sender}@${SEND_DOMAIN}>`,
    to: [sub.email],
    reply_to: replyTo,
    subject,
    html: layout(dept, newsletter ? intro : `Your reference is ${ref}. ${dept.next}`, content, escapeHtml(footerNote)),
    text,
    attachments: [{ filename: "kaft-logo.png", content: logo, content_id: LOGO_CID }],
    headers: { "X-Entity-Ref-ID": `${sub.table}-${sub.id}-confirmation` },
  };
}

export function teamCopyEmail(dept: Department, sub: Submission, ready: string[], logo: string): OutgoingEmail {
  const ref = reference(dept, sub.id);
  const inbox = inboxFor(dept, ready);
  const who = oneLine(sub.name, 60) || sub.email;
  const received = formatDate(sub.createdAt);
  const rows: [string, string][] = [
    ["Reference", ref],
    ["Name", sub.name ?? ""],
    ["Email", sub.email],
    ...sub.fields,
    ["Received", received],
  ].filter(([, v]) => String(v ?? "").trim() !== "") as [string, string][];

  const content = `
<p style="margin:0 0 6px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${muted};">New from the website</p>
<p style="margin:0 0 20px;color:${ink};font-size:18px;font-weight:bold;">${escapeHtml(dept.label.charAt(0).toUpperCase() + dept.label.slice(1))} from ${escapeHtml(who)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 20px;font-size:14px;">
${rows
  .map(
    ([k, v]) =>
      `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid ${line};color:${muted};vertical-align:top;width:34%;">${escapeHtml(k)}</td><td style="padding:8px 0;border-bottom:1px solid ${line};color:${ink};vertical-align:top;white-space:pre-wrap;word-break:break-word;">${escapeHtml(v)}</td></tr>`,
  )
  .join("\n")}
</table>
${
  sub.message
    ? `<p style="margin:0 0 6px;color:${ink};font-weight:bold;">Message</p>
<div style="margin:0 0 20px;padding:14px 16px;background:${mist};border-radius:6px;color:${ink};white-space:pre-wrap;word-break:break-word;">${escapeHtml(sub.message)}</div>`
    : ""
}
<p style="margin:0;color:${muted};font-size:13px;">Reply to this email to answer ${escapeHtml(who)} directly. They already received an automatic confirmation from ${escapeHtml(dept.name)} with reference ${ref}.</p>`;

  const text = [
    `New ${dept.label} from the KAFT website`,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    ...(sub.message ? ["", "Message:", sub.message] : []),
    "",
    `Reply to this email to answer ${who} directly. They already received an automatic confirmation from ${dept.name} with reference ${ref}.`,
  ].join("\n");

  return {
    from: `${dept.name} via website <website@${SEND_DOMAIN}>`,
    to: [inbox],
    reply_to: sub.email,
    subject: `[${dept.name}] New ${dept.label}: ${who} (${ref})`,
    html: layout(dept, `New ${dept.label} from ${who}`, content, ""),
    text,
    attachments: [{ filename: "kaft-logo.png", content: logo, content_id: LOGO_CID }],
    headers: { "X-Entity-Ref-ID": `${sub.table}-${sub.id}-team` },
  };
}

// ── Rows → submissions ──────────────────────────────────────────────────────────────────

// deno-lint-ignore no-explicit-any
type Row = Record<string, any>;

export function fromInquiry(row: Row): { dept: DepartmentKey; sub: Submission } {
  const details = (row.details && typeof row.details === "object" ? row.details : {}) as Record<string, unknown>;
  const fields: [string, string][] = [
    ["Phone", row.phone ?? ""],
    ["Organization", row.organization ?? ""],
    ["Subject", row.subject ?? ""],
    ["Division", row.division ?? ""],
    ...Object.entries(details).map(([k, v]) => [humanKey(k), String(v ?? "")] as [string, string]),
    ["Sent from page", row.source_path ?? ""],
  ];
  return {
    dept: routeInquiry(row.type, row.division),
    sub: { table: "inquiries", id: row.id, name: row.name, email: row.email, createdAt: row.created_at, fields, message: row.message ?? null },
  };
}

export function fromJoinRequest(row: Row): { dept: DepartmentKey; sub: Submission } {
  const answers = (row.answers && typeof row.answers === "object" ? row.answers : {}) as Record<string, unknown>;
  const fields: [string, string][] = [
    ["Division", row.division ?? ""],
    ...Object.entries(answers).map(([k, v]) => [humanKey(k), String(v ?? "")] as [string, string]),
  ];
  return {
    dept: "community",
    sub: { table: "join_requests", id: row.id, name: row.name, email: row.email, createdAt: row.created_at, fields, message: null },
  };
}

export function fromSubscriber(row: Row): { dept: DepartmentKey; sub: Submission } {
  return {
    dept: "news",
    sub: { table: "newsletter_subscribers", id: row.id, name: null, email: row.email, createdAt: row.created_at, fields: [], message: null },
  };
}

const builders = {
  inquiries: fromInquiry,
  join_requests: fromJoinRequest,
  newsletter_subscribers: fromSubscriber,
} as const;

export function buildEmails(table: keyof typeof builders, row: Row, ready: string[], logo = LOGO_PNG_BASE64): OutgoingEmail[] {
  const { dept: key, sub } = builders[table](row);
  const dept: Department = departments[key];
  const emails = [confirmationEmail(dept, sub, ready, logo)];
  if (dept.teamCopy) emails.push(teamCopyEmail(dept, sub, ready, logo));
  return emails;
}

// ── HTTP handler ────────────────────────────────────────────────────────────────────────

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Rows older than this are never emailed (protects past submitters). */
const MAX_AGE_HOURS = 48;

async function handle(req: Request): Promise<Response> {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const env = (name: string) => (globalThis as unknown as { Deno: { env: { get(n: string): string | undefined } } }).Deno.env.get(name);
  const named = (variable: string) => {
    try {
      return JSON.parse(env(variable) ?? "{}").default as string | undefined;
    } catch {
      return undefined;
    }
  };
  const url = env("SUPABASE_URL");
  const secret = named("SUPABASE_SECRET_KEYS") ?? env("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = env("RESEND_API_KEY");
  if (!url || !secret || !resendKey) {
    console.error("form-emails: missing SUPABASE_URL, secret key or RESEND_API_KEY");
    return new Response("Not configured", { status: 500 });
  }
  const service: Record<string, string> = secret.startsWith("sb_")
    ? { apikey: secret, "Content-Type": "application/json" }
    : { apikey: secret, Authorization: `Bearer ${secret}`, "Content-Type": "application/json" };

  // Accepts {"table","id"} from our triggers, or a Supabase Database Webhook payload.
  const payload = await req.json().catch(() => null);
  const table = String(payload?.table ?? "");
  const id = String(payload?.id ?? payload?.record?.id ?? "");
  if (!(table in builders) || !uuid.test(id)) return new Response("Ignored", { status: 200 });

  // Claim the row: only a recent row that has not been emailed yet is returned.
  const since = new Date(Date.now() - MAX_AGE_HOURS * 3600_000).toISOString();
  const rowUrl = `${url}/rest/v1/${table}?id=eq.${id}`;
  const claim = await fetch(`${rowUrl}&emailed_at=is.null&created_at=gte.${encodeURIComponent(since)}`, {
    method: "PATCH",
    headers: { ...service, Prefer: "return=representation" },
    body: JSON.stringify({ emailed_at: new Date().toISOString() }),
  });
  if (!claim.ok) {
    console.error("form-emails: claim failed", claim.status, await claim.text());
    return new Response("Claim failed", { status: 502 });
  }
  const [row] = (await claim.json()) as Row[];
  if (!row) return new Response("Nothing to send", { status: 200 });

  const ready = readyInboxes(env("READY_INBOXES"));
  const emails = buildEmails(table as keyof typeof builders, row, ready);
  let failed = false;
  for (const email of emails) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
        // Resend drops a repeat with the same key for 24 hours, so a retry never doubles up.
        "Idempotency-Key": email.headers["X-Entity-Ref-ID"],
      },
      body: JSON.stringify(email),
    });
    if (!res.ok) {
      failed = true;
      console.error("form-emails: send failed", table, id, res.status, await res.text());
    }
  }
  if (failed) {
    // Release the row so the retry job (every 10 minutes) tries again.
    await fetch(rowUrl, { method: "PATCH", headers: service, body: JSON.stringify({ emailed_at: null }) });
    return new Response("Email failed", { status: 502 });
  }
  return new Response("Sent", { status: 200 });
}

// Started only inside Supabase (Deno); the tests import this file under Node.
const runtime = (globalThis as unknown as { Deno?: { serve(handler: (req: Request) => Promise<Response>): void } }).Deno;
if (runtime) runtime.serve(handle);

// KAFT mark, 96×96 PNG, sent inline (cid:kaft-logo) so it shows without loading remote images.
export const LOGO_PNG_BASE64 = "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";
