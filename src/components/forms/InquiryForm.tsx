import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import {useDirectory} from "@/content/directory";
import { site } from "@/config/site";
import { email, maxLength, minLength, phone, required, validate, type Rule } from "@/lib/validation";
import { whatsappLink } from "@/lib/utils";
import { submitInquiry } from "@/services/inquiries";
import type { InquiryType } from "@/types/content";
import { useFormSubmit } from "./useFormSubmit";

const topicOptions: { value: InquiryType; label: string }[] = [
  { value: "general", label: "General inquiry" },
  { value: "partnership", label: "Partnership" },
  { value: "service_request", label: "Service request" },
  { value: "course", label: "Academy & training" },
  { value: "property", label: "Real estate" },
  { value: "careers", label: "Careers" },
];

export type Option = { value: string; label: string };

/** Division-specific field, saved under `details[name]` */
export interface ExtraField {
  name: string;
  label: string;
  type?: "select" | "text";
  options?: Option[];
  required?: boolean;
  placeholder?: string;
  hint?: string;
  /** Span both columns of the form grid */
  wide?: boolean;
}

export interface InquiryFormProps {
  type?: InquiryType;
  /** Let the visitor choose the inquiry type (used by the general contact form) */
  topicSelect?: boolean;
  showDivision?: boolean;
  defaultDivision?: string;
  showOrganization?: boolean;
  extras?: ExtraField[];
  /** Prefill: `message` and extra field names */
  initialValues?: Record<string, string>;
  messageLabel?: string;
  messagePlaceholder?: string;
  submitLabel?: string;
  successTitle?: string;
  successText?: string;
  /** Hidden context saved with the inquiry, e.g. a property id */
  context?: Record<string, string>;
  /** Opening line for the WhatsApp message */
  whatsappIntro?: string;
}

type Values = Record<string, string>;
const extraKey = (name: string) => `x_${name}`;

export function InquiryForm({
  type = "general",
  topicSelect,
  showDivision,
  defaultDivision = "",
  showOrganization = true,
  extras = [],
  initialValues = {},
  messageLabel = "Message",
  messagePlaceholder = "How can we help?",
  submitLabel = "Send message",
  successTitle = "Thank you — your message has been received.",
  successText = "A member of the KAFT team will review it and respond as soon as possible.",
  context,
  whatsappIntro = "Hello KAFT,",
}: InquiryFormProps) {
  const activeDivisions=useDirectory().filter(d=>d.status==="Active");
  const initial: Values = {
    name: "",
    email: "",
    phone: "",
    organization: "",
    topic: topicSelect ? "" : type,
    division: defaultDivision,
    message: initialValues.message ?? "",
    website: "", // honeypot
    ...Object.fromEntries(extras.map((x) => [extraKey(x.name), initialValues[x.name] ?? ""])),
  };
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Partial<Values>>({});
  const { status, error, run, reset } = useFormSubmit();

  const rules: Partial<Record<string, Rule[]>> = {
    name: [required("Your name"), maxLength(120, "Name")],
    email: [required("Email"), email],
    phone: [phone],
    message: [required(messageLabel), minLength(10, messageLabel), maxLength(4000, messageLabel)],
    ...(topicSelect ? { topic: [required("Inquiry type")] } : {}),
    ...Object.fromEntries(
      extras.map((x) => [extraKey(x.name), [...(x.required ? [required(x.label)] : []), maxLength(200, x.label)]]),
    ),
  };

  const onChange = (name: string, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const labelFor = (x: ExtraField, value: string) => x.options?.find((o) => o.value === value)?.label ?? value;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(values, rules);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (values.website) return; // bot
    const details: Record<string, string> = { ...context };
    for (const x of extras) {
      const v = values[extraKey(x.name)];
      if (v) details[x.name] = labelFor(x, v);
    }
    run(() =>
      submitInquiry({
        type: (values.topic || type) as InquiryType,
        name: values.name,
        email: values.email,
        phone: values.phone,
        organization: values.organization,
        division: values.division,
        message: values.message,
        details,
      }),
    );
  }

  const extraSummary = extras
    .map((x) => (values[extraKey(x.name)] ? `${x.label}: ${labelFor(x, values[extraKey(x.name)])}` : ""))
    .filter(Boolean)
    .join(". ");
  const waHref = whatsappLink(
    site.contact.whatsapp,
    [whatsappIntro, values.name && `my name is ${values.name}.`, extraSummary && `${extraSummary}.`, values.message]
      .filter(Boolean)
      .join(" "),
  );

  if (status === "success") {
    return (
      <div role="status" className="rounded-[6px] border border-line bg-mist p-8">
        <CheckCircle2 className="h-8 w-8 text-electric" aria-hidden="true" />
        <h3 className="mt-4 text-xl font-semibold">{successTitle}</h3>
        <p className="mt-2 text-body">{successText}</p>
        <button
          type="button"
          onClick={() => {
            setValues(initial);
            reset();
          }}
          className="mt-6 text-sm font-semibold text-royal hover:text-electric"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-busy={status === "submitting"}>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Full name" name="name" autoComplete="name" required value={values.name} onChange={onChange} error={errors.name} />
        <TextField label="Email" name="email" type="email" autoComplete="email" required value={values.email} onChange={onChange} error={errors.email} />
        <TextField label="Phone" name="phone" type="tel" autoComplete="tel" value={values.phone} onChange={onChange} error={errors.phone} hint="Optional. Include your country code." />
        {showOrganization && (
          <TextField label="Organization" name="organization" autoComplete="organization" value={values.organization} onChange={onChange} hint="Optional" />
        )}
        {topicSelect && (
          <SelectField label="Inquiry type" name="topic" required options={topicOptions} value={values.topic} onChange={onChange} error={errors.topic} />
        )}
        {showDivision && (
          <SelectField
            label="Related division"
            name="division"
            placeholder="Not sure / general"
            options={activeDivisions.map((d) => ({ value: d.id, label: d.shortName }))}
            value={values.division}
            onChange={onChange}
          />
        )}
        {extras.map((x) => {
          const key = extraKey(x.name);
          const common = {
            label: x.label,
            name: key,
            required: x.required,
            value: values[key],
            onChange,
            error: errors[key],
            hint: x.hint,
            className: x.wide ? "sm:col-span-2" : undefined,
          };
          return x.type === "text" ? (
            <TextField key={key} {...common} placeholder={x.placeholder} />
          ) : (
            <SelectField key={key} {...common} options={x.options ?? []} placeholder={x.placeholder} />
          );
        })}
        <TextAreaField
          className="sm:col-span-2"
          label={messageLabel}
          name="message"
          required
          placeholder={messagePlaceholder}
          value={values.message}
          onChange={onChange}
          error={errors.message}
        />
        {/* Honeypot: hidden from people, tempting for bots */}
        <div className="hidden" aria-hidden="true">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" name="website" value={values.website} onChange={(e) => onChange("website", e.target.value)} />
          </label>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-[4px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={status === "submitting"}>
          {status === "submitting" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending
            </>
          ) : (
            <>
              {submitLabel} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </>
          )}
        </Button>
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-[4px] border border-line px-5 text-sm font-medium text-ink transition-colors hover:border-[#25D366] hover:text-[#128C7E]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Send via WhatsApp
          </a>
        )}
      </div>
      <p className="mt-4 text-xs text-muted">
        By submitting this form you agree to our handling of your information as described in our Privacy Policy.
      </p>
    </form>
  );
}
