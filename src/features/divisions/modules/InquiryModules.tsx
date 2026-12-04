import type { Division } from "@/types/content";
import { AsideNote, DivisionInquiry } from "../DivisionSections";

const opt = (labels: string[]) => labels.map((label) => ({ value: label.toLowerCase().replace(/[^a-z0-9]+/g, "_"), label }));

export function TechnologiesModule({ division }: { division: Division }) {
  return (
    <DivisionInquiry
      division={division}
      id="inquiry"
      eyebrow="Start a project"
      title="Tell us what you want to build"
      intro="Share a few details about your project or technology challenge and our team will follow up to discuss scope."
      aside={
        <AsideNote
          title="Helpful to include"
          items={[
            "What problem the project should solve",
            "Who will use it, and roughly how many people",
            "Any existing systems it needs to work with",
            "Deadlines or important dates",
          ]}
        />
      }
      form={{
        type: "service_request",
        extras: [
          {
            name: "service_area",
            label: "Service area",
            required: true,
            options: opt(division.capabilities.map((c) => c.title).concat("Not sure yet")),
          },
          {
            name: "timeline",
            label: "Timeline",
            options: opt(["As soon as possible", "Within 1–3 months", "Within 3–6 months", "Exploring options"]),
          },
        ],
        messageLabel: "Project details",
        messagePlaceholder: "Describe your project, goals and any requirements you already know.",
        submitLabel: "Send project inquiry",
        whatsappIntro: "Hello KAFT Technologies,",
      }}
    />
  );
}

export function EnterpriseModule({ division }: { division: Division }) {
  return (
    <DivisionInquiry
      division={division}
      id="inquiry"
      eyebrow="Business support"
      title="Let's talk about your business"
      intro="Whether you have an idea or an established company, tell us where you are and what kind of support would help most."
      form={{
        type: "service_request",
        extras: [
          {
            name: "stage",
            label: "Business stage",
            required: true,
            options: opt(["Idea stage", "Early-stage startup", "Operating and growing", "Established business"]),
          },
          {
            name: "support",
            label: "Support needed",
            required: true,
            options: opt(division.capabilities.flatMap((c) => c.services)),
          },
          { name: "sector", label: "Industry or sector", type: "text", placeholder: "e.g. agriculture, retail, education", wide: true },
        ],
        messageLabel: "About your business",
        messagePlaceholder: "What does your business do, and what are you hoping to achieve?",
        submitLabel: "Request support",
        whatsappIntro: "Hello KAFT Business Development,",
      }}
    />
  );
}

export function ConstructionModule({ division }: { division: Division }) {
  return (
    <DivisionInquiry
      division={division}
      id="inquiry"
      eyebrow="Project inquiry"
      title="Discuss your project"
      intro="Tell us about the site, the type of work and where your project stands. We will follow up to understand the scope in more detail."
      aside={
        <AsideNote
          title="Helpful to include"
          items={[
            "Site location and approximate size",
            "Whether you already have drawings or permits",
            "Your preferred start date",
            "An indicative budget, if known",
          ]}
        />
      }
      form={{
        type: "service_request",
        extras: [
          {
            name: "project_type",
            label: "Project type",
            required: true,
            options: opt([
              "Residential construction",
              "Commercial construction",
              "Renovation",
              "Civil works",
              "Infrastructure",
              "Building maintenance",
              "Project management or consulting",
              "Partnership",
            ]),
          },
          {
            name: "project_stage",
            label: "Project stage",
            options: opt(["Idea or early planning", "Design ready", "Permits in place, ready to build", "Underway, need support"]),
          },
          { name: "site_location", label: "Site location", type: "text", placeholder: "Town, district or area", wide: true },
        ],
        messageLabel: "Project details",
        messagePlaceholder: "Describe the work, the site and your timeline.",
        submitLabel: "Send project inquiry",
        whatsappIntro: "Hello KAFT Construction,",
      }}
    />
  );
}
