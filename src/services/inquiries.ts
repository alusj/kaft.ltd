import type { InquiryType } from "@/types/content";
import { insertRecord } from "./api";

export interface InquiryPayload {
  type: InquiryType;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  subject?: string;
  division?: string;
  message: string;
  /** Free-form extra fields (device type, property id, partner type, ...) */
  details?: Record<string, string>;
}

export function submitInquiry(payload: InquiryPayload) {
  return insertRecord("inquiries", {
    type: payload.type,
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone?.trim() || null,
    organization: payload.organization?.trim() || null,
    subject: payload.subject?.trim() || null,
    division: payload.division || null,
    message: payload.message.trim(),
    details: payload.details ?? {},
    source_path: typeof window !== "undefined" ? window.location.pathname : null,
  });
}

export function subscribeNewsletter(email: string) {
  // Already subscribed (unique email) counts as success; don't reveal who is on the list.
  return insertRecord("newsletter_subscribers", { email: email.trim().toLowerCase() }, { conflictIsSuccess: true });
}
