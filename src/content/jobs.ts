import type { JobOpening } from "@/types/content";

/** Open positions only. Remove a role once it closes. */
export const jobOpenings: JobOpening[] = [];

export const jobTypeLabels: Record<JobOpening["type"], string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  contract: "Contract",
  internship: "Internship",
  volunteer: "Volunteer",
};

/** Fields KAFT expects to build teams in, one per division plus shared functions. */
export const careerAreas = [
  { id: "technology", label: "Software, networks & IT", text: "Developers, network engineers, IT support and security specialists." },
  { id: "training", label: "Training & education", text: "Instructors and program coordinators for KAFT Academy." },
  { id: "technical", label: "Technical services", text: "Computer and device technicians for repairs and maintenance." },
  { id: "business", label: "Business development", text: "Consultants, analysts and people who help businesses grow." },
  { id: "property", label: "Real estate", text: "Property, sales and property management professionals." },
  { id: "construction", label: "Construction & projects", text: "Project managers, site supervisors and engineering partners." },
  { id: "operations", label: "Operations & administration", text: "Finance, administration, marketing and customer support." },
];
