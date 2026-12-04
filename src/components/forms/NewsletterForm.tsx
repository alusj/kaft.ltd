import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { email as emailRule, required } from "@/lib/validation";
import { subscribeNewsletter } from "@/services/inquiries";
import { cn } from "@/lib/utils";
import { useFormSubmit } from "./useFormSubmit";

export function NewsletterForm({ tone = "dark" }: { tone?: "light" | "dark" }) {
  const [value, setValue] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const { status, error, run } = useFormSubmit();
  const dark = tone === "dark";

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const message = required("Email")(value) ?? emailRule(value);
    setFieldError(message);
    if (message) return;
    run(() => subscribeNewsletter(value));
  }

  if (status === "success") {
    return (
      <p role="status" className={cn("flex items-center gap-2 text-[0.95rem]", dark ? "text-white" : "text-ink")}>
        <CheckCircle2 className="h-5 w-5 text-electric" aria-hidden="true" />
        Thank you. You're on the list for KAFT updates.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <label htmlFor="newsletter-email" className="sr-only">Email address</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          placeholder="Your email address"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={!!fieldError}
          aria-describedby={fieldError ? "newsletter-error" : undefined}
          className={cn(
            "h-12 flex-1 rounded-[4px] border px-4 text-[0.95rem] focus:outline-none focus:ring-2 focus:ring-electric/40",
            dark
              ? "border-white/15 bg-white/5 text-white placeholder:text-white/40"
              : "border-line bg-white text-ink placeholder:text-muted",
          )}
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-[4px] bg-electric px-6 text-sm font-medium text-white transition-colors hover:bg-royal disabled:opacity-60"
        >
          {status === "submitting" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {status === "submitting" ? "Subscribing" : "Subscribe"}
          {status !== "submitting" && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
      {(fieldError || error) && (
        <p id="newsletter-error" role="alert" className={cn("mt-2 text-[0.82rem]", dark ? "text-red-300" : "text-red-600")}>
          {fieldError ?? error}
        </p>
      )}
    </form>
  );
}
