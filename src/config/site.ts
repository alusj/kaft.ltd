/**
 * Central company configuration.
 * Contact details can be overridden with VITE_* environment variables. The defaults
 * below are confirmed from KAFT's official documents (National Investment Board
 * certificates of incorporation and registration, 30 Nov 2026, and the NRA tax
 * clearance certificate). Never add unconfirmed details.
 */
const env = import.meta.env;
const clean = (value: string | undefined) => (value && value.trim() ? value.trim() : null);

export const site = {
  name: "KAFT Limited",
  shortName: "KAFT",
  tagline: "Building Technology. Empowering People. Developing the Future.",
  description:
    "Founded in Sierra Leone, KAFT builds software and digital infrastructure for businesses and institutions. Technology is our first division and the starting point for a company that will bring several professions together.",
  url: clean(env.VITE_SITE_URL)?.replace(/\/$/, "") ?? null,
  foundation: "Founded in Sierra Leone",
  outlook: "Building across Africa and beyond",
  vision:
    "We envision a future in which a business, school or community in Sierra Leone can draw on a team of local experts across disciplines, from software engineering to health and law.",
  mission:
    "Our mission is to build digital tools that people can use and maintain, and to help young people develop practical skills by learning alongside experienced practitioners.",
  /** Official company details, from the National Investment Board certificates. */
  company: {
    legalName: "KAFT Limited",
    companyType: "Private limited company",
    registrationNumber: clean(env.VITE_COMPANY_REGISTRATION_NUMBER) ?? "SL-2026-127026",
    registry: "National Investment Board, Sierra Leone",
    /** ISO date of incorporation */
    incorporated: "2026-11-30",
    registeredOffice: clean(env.VITE_OFFICE_ADDRESS) ?? "26A Grassfield, Lumley, Freetown, Sierra Leone",
    verifyUrl: "https://obrsnib.org/verify",
    founder: "Alusine Sulaiman Kamara",
  },
  contact: {
    email: clean(env.VITE_CONTACT_EMAIL) ?? "kaft.slltd@gmail.com",
    phone: clean(env.VITE_CONTACT_PHONE) ?? "+232 79 722036",
    whatsapp: (clean(env.VITE_WHATSAPP_NUMBER) ?? "23279722036").replace(/\D/g, "") || null,
    address: clean(env.VITE_OFFICE_ADDRESS) ?? "26A Grassfield, Lumley, Freetown, Sierra Leone",
  },
  social: [
    { id: "linkedin", label: "LinkedIn", url: clean(env.VITE_SOCIAL_LINKEDIN) },
    { id: "facebook", label: "Facebook", url: clean(env.VITE_SOCIAL_FACEBOOK) },
    { id: "instagram", label: "Instagram", url: clean(env.VITE_SOCIAL_INSTAGRAM) },
    { id: "x", label: "X", url: clean(env.VITE_SOCIAL_X) },
    { id: "youtube", label: "YouTube", url: clean(env.VITE_SOCIAL_YOUTUBE) },
  ] as const,
} as const;

export const PLACEHOLDER_TEXT = "To be announced";

/** "30 November 2026" */
export const formatLongDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
