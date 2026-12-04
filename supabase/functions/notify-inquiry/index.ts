// Supabase Edge Function: emails the KAFT team when a new inquiry arrives.
//
// Triggered by a Database Webhook (INSERT on public.inquiries). Runs on
// Supabase's servers, so the email API key never reaches the browser.
//
// Secrets (set with `supabase secrets set ...`):
//   RESEND_API_KEY   API key from resend.com
//   NOTIFY_TO        Comma-separated recipient addresses, e.g. info@your-domain
//   NOTIFY_FROM      Verified sender, e.g. "KAFT Website <website@your-domain>"
//   WEBHOOK_SECRET   Random string; also added as the x-webhook-secret header on the webhook

interface InquiryRecord {
  id: string;
  type: string;
  name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  division: string | null;
  message: string;
  details: Record<string, string> | null;
  source_path: string | null;
  created_at: string;
}

const typeLabels: Record<string, string> = {
  general: "General inquiry",
  partnership: "Partnership",
  service_request: "Service request",
  property: "Real estate",
  course: "Academy",
  careers: "Careers",
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const secret = Deno.env.get("WEBHOOK_SECRET");
  if (!secret || req.headers.get("x-webhook-secret") !== secret) {
    return new Response("Unauthorized", { status: 401 });
  }

  const payload = await req.json().catch(() => null);
  const record = payload?.record as InquiryRecord | undefined;
  if (payload?.type !== "INSERT" || payload?.table !== "inquiries" || !record) {
    return new Response("Ignored", { status: 200 });
  }

  const apiKey = Deno.env.get("RESEND_API_KEY");
  const to = Deno.env.get("NOTIFY_TO")?.split(",").map((s) => s.trim()).filter(Boolean);
  const from = Deno.env.get("NOTIFY_FROM");
  if (!apiKey || !to?.length || !from) {
    console.error("notify-inquiry: missing RESEND_API_KEY, NOTIFY_TO or NOTIFY_FROM");
    return new Response("Not configured", { status: 500 });
  }

  const label = typeLabels[record.type] ?? record.type;
  const lines = [
    `New ${label.toLowerCase()} from the KAFT website`,
    "",
    `Name: ${record.name}`,
    `Email: ${record.email}`,
    record.phone && `Phone: ${record.phone}`,
    record.organization && `Organization: ${record.organization}`,
    record.division && `Division: ${record.division}`,
    ...Object.entries(record.details ?? {}).map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`),
    record.source_path && `Sent from page: ${record.source_path}`,
    `Received: ${new Date(record.created_at).toUTCString()}`,
    "",
    "Message:",
    record.message,
    "",
    `Inquiry ID: ${record.id}`,
  ].filter((l) => l !== null && l !== undefined && l !== false) as string[];

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to,
      reply_to: record.email,
      subject: `[KAFT website] ${label}: ${record.name}`,
      text: lines.join("\n"),
    }),
  });

  if (!res.ok) {
    console.error("notify-inquiry: email send failed", res.status, await res.text());
    return new Response("Email failed", { status: 502 });
  }
  return new Response("Sent", { status: 200 });
});
