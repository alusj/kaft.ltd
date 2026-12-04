/**
 * Central company configuration.
 * Values come from VITE_* environment variables so they can be changed
 * without touching components. Missing values render as neutral placeholders —
 * never fill these with unconfirmed details.
 */
const env = import.meta.env;
const clean = (value: string | undefined) => (value && value.trim() ? value.trim() : null);

export const site = {
  name: "KAFT Limited",
  shortName: "KAFT",
  tagline: "Building Technology. Empowering People. Developing the Future.",
  description:
    "KAFT Limited is a diversified African company bringing together technology, education, entrepreneurship, infrastructure, real estate, and construction to create meaningful opportunities and sustainable solutions.",
  url: clean(env.VITE_SITE_URL)?.replace(/\/$/, "") ?? null,
  foundation: "Founded in Sierra Leone",
  outlook: "Building across Africa and beyond",
  vision:
    "To build an organization that uses technology, education, innovation, infrastructure, and entrepreneurship to create opportunities and contribute to economic and technological development.",
  mission:
    "To provide technology-driven solutions, develop practical skills, support businesses, build digital infrastructure, and participate in sustainable development.",
  /** Official company details. Shown as "To be announced" until set. */
  company: {
    legalName: "KAFT Limited",
    registrationNumber: clean(env.VITE_COMPANY_REGISTRATION_NUMBER),
    registeredOffice: clean(env.VITE_OFFICE_ADDRESS),
  },
  contact: {
    email: clean(env.VITE_CONTACT_EMAIL),
    phone: clean(env.VITE_CONTACT_PHONE),
    whatsapp: clean(env.VITE_WHATSAPP_NUMBER)?.replace(/\D/g, "") || null,
    address: clean(env.VITE_OFFICE_ADDRESS),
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
