import type { Division } from "@/types/content";

type Plan = Pick<Division, "audiences" | "capabilities"> & { goal: string; example: string };

const goals = {
  technologies: {
    goal: "Digital systems that local teams can maintain.",
    example: "We aim to help organisations connect their offices, build software around everyday tasks and train staff to maintain the systems they use.",
  },
  academy: {
    goal: "A place to learn by building.",
    example: "Our long-term goal is a computer school in Sierra Leone. We plan to start with practical projects. A learner could build a website for a local shop, test it with the owner and use the feedback to improve it.",
  },
  "computer-lab": {
    goal: "Keep useful computers in service for longer.",
    example: "We plan to create a workshop where students, families and organisations can bring devices for assessment. A school with ageing computers could compare repair and upgrade costs before deciding what to replace.",
  },
  enterprise: {
    goal: "Help founders test an idea before investing in it.",
    example: "We want to pair business mentoring with practical digital tools. A first-time retailer could work through costs, test demand with a small group of customers and set up a simple way to track orders.",
  },
  "real-estate": {
    goal: "Make property decisions easier to understand.",
    example: "We plan to bring property information, viewings and management into one place. A family looking for a home could compare costs, see which documents are available and arrange a viewing before making a decision.",
  },
  construction: {
    goal: "Give clients a clear picture of a build from the start.",
    example: "We intend to work with engineers and construction professionals to help clients plan, budget and follow progress. For a school renovation, that could mean scheduling work around term dates and documenting each completed stage.",
  },
};

const health: Plan = {
  goal: "Help people find reliable health information and local care.",
  example: "We aim to work with health professionals and community organisations in Sierra Leone. One proposed project is a directory where families could check which facilities offer a service, when they open and how to contact them.",
  audiences: ["Individuals and families", "Schools and community groups", "Health workers and clinics"],
  capabilities: [
    {
      title: "Community health education",
      text: "We plan to work with qualified practitioners to explain common health topics in everyday language.",
      services: ["Professionally reviewed learning materials", "Community workshops", "School wellbeing programmes"],
    },
    {
      title: "Digital tools for clinics",
      text: "We want to design tools with clinic staff to make it easier to share service information and coordinate visits.",
      services: ["Local service directories", "Appointment reminders", "Simple scheduling tools"],
    },
  ],
};

const legal: Plan = {
  goal: "Make professional legal support easier to find.",
  example: "We plan to work with qualified legal practitioners to help people prepare for a consultation. A new business owner could learn which questions to ask about a lease and organise the documents a lawyer would need to review.",
  audiences: ["Individuals and families", "Founders and small businesses", "Community organisations"],
  capabilities: [
    {
      title: "Public legal education",
      text: "We aim to develop resources with legal professionals so people can better understand common documents and processes.",
      services: ["Plain-language guides", "Community information sessions", "Consultation preparation checklists"],
    },
    {
      title: "Support for businesses",
      text: "We intend to connect entrepreneurs with qualified practitioners for advice specific to their business.",
      services: ["Business formation guidance", "Contract review by legal professionals", "Referrals to specialist practitioners"],
    },
  ],
};

export function getPlan(slug: string, division?: Division): Plan | undefined {
  if (division) return { ...goals[division.id], audiences: division.audiences, capabilities: division.capabilities };
  if (slug === "health") return health;
  if (slug === "legal") return legal;
}
