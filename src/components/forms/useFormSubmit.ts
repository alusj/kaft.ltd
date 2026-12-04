import { useState } from "react";
import { SubmissionError, type SubmissionErrorCode } from "@/services/api";

export type SubmitStatus = "idle" | "submitting" | "success" | "error";

const messages: Record<SubmissionErrorCode, string> = {
  not_configured: "Online submissions are not available yet. Please reach us directly using the contact details on this page.",
  network: "We couldn't reach the server. Check your connection and try again.",
  rate_limited: "We've received several messages from this email address recently. Please try again later.",
  rejected: "Some of the information couldn't be accepted. Please check your entries and try again.",
  server: "Something went wrong while sending your message. Please try again.",
};

/** Shared submit lifecycle (loading, success, error message) for all forms. */
export function useFormSubmit() {
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  async function run(task: () => Promise<void>) {
    setStatus("submitting");
    setError(null);
    try {
      await task();
      setStatus("success");
    } catch (err) {
      setStatus("error");
      const code = err instanceof SubmissionError ? err.code : "server";
      setError(messages[code]);
    }
  }

  return { status, error, run, reset: () => setStatus("idle") };
}
