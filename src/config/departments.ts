/**
 * Each department's own kaftltd.com address, shown at the bottom of its division page.
 *
 * Mail to kaftltd.com is received by Zoho Mail, and an address only works once it exists
 * there as an alias. Until a department's inbox is listed in `readyInboxes`, its page shows
 * info@kaftltd.com instead, so no visitor writes to an address that bounces.
 * Keep this list in step with READY_INBOXES in supabase/functions/form-emails/index.ts.
 */
export const INBOX_DOMAIN = "kaftltd.com";

/** Zoho Mail aliases that exist (Dec 30 2026). Add a name here once its alias is created. */
export const readyInboxes = ["info", "support", "partnerships", "careers", "academy"];

export interface DepartmentContact {
  /** Who the visitor is writing to, e.g. "KAFT Academy" */
  name: string;
  /** Inbox name on kaftltd.com once it exists in Zoho Mail */
  inbox: string;
}

/** Keyed by division slug (the part after /divisions/). */
export const departmentContacts: Record<string, DepartmentContact> = {
  technologies: { name: "KAFT Technologies", inbox: "technologies" },
  academy: { name: "KAFT Academy", inbox: "academy" },
  "computer-lab": { name: "KAFT Computer Lab Support", inbox: "support" },
  entrepreneurship: { name: "KAFT Entrepreneurship", inbox: "business" },
  "real-estate": { name: "KAFT Real Estate", inbox: "realestate" },
  construction: { name: "KAFT Construction", inbox: "construction" },
  health: { name: "KAFT Health", inbox: "health" },
  legal: { name: "KAFT Legal", inbox: "legal" },
};

export function departmentEmail(slug: string): { name: string; email: string } {
  const contact = departmentContacts[slug];
  const inbox = contact && readyInboxes.includes(contact.inbox) ? contact.inbox : "info";
  return { name: contact?.name ?? "KAFT", email: `${inbox}@${INBOX_DOMAIN}` };
}
