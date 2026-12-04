import type { Division } from "@/types/content";
import { AsideNote, DivisionInquiry } from "../DivisionSections";

const opt = (labels: string[]) => labels.map((label) => ({ value: label.toLowerCase().replace(/[^a-z0-9]+/g, "_"), label }));

export function ComputerLabModule({ division }: { division: Division }) {
  return (
    <DivisionInquiry
      division={division}
      id="service-request"
      eyebrow="Service request"
      title="Tell us what's wrong"
      intro="Describe the problem and how you would like to be served. We will get back to you to confirm the next step."
      aside={
        <AsideNote
          title="Before you submit"
          items={[
            "Note the device make and model if you can.",
            "Write down any error messages you see.",
            "If the device still works, back up important files first.",
            "Never share passwords in this form. We will ask in person if needed.",
          ]}
        />
      }
      form={{
        type: "service_request",
        extras: [
          {
            name: "device",
            label: "Device type",
            required: true,
            options: opt(["Laptop", "Desktop computer", "Phone or tablet", "Printer", "Network equipment", "Other device"]),
          },
          {
            name: "issue",
            label: "Problem category",
            required: true,
            options: opt([
              "Won't power on or charge",
              "Slow or freezing",
              "Screen or display",
              "Keyboard, ports or hardware",
              "Software or operating system",
              "Virus or malware",
              "Data recovery or backup",
              "Upgrade or new installation",
              "Network or internet",
              "Other",
            ]),
          },
          {
            name: "device_model",
            label: "Make and model",
            type: "text",
            placeholder: "e.g. HP ProBook 450 G8",
            hint: "Optional",
          },
          {
            name: "service_mode",
            label: "Service option",
            required: true,
            options: opt(["Drop-off", "On-site visit", "Remote assistance", "Not sure"]),
          },
          {
            name: "urgency",
            label: "Urgency",
            options: opt(["Standard", "Urgent"]),
            wide: true,
          },
        ],
        messageLabel: "Describe the problem",
        messagePlaceholder: "What happens, when it started, and anything you have already tried.",
        submitLabel: "Submit request",
        successTitle: "Your service request has been received.",
        successText: "We will contact you to confirm the next step and arrange drop-off, a visit or remote assistance.",
        whatsappIntro: "Hello KAFT Computer Lab,",
      }}
    />
  );
}
