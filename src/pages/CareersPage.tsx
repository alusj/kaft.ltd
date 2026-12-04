import type { CSSProperties } from "react";
import { BriefcaseBusiness, ChevronDown, Layers, MapPin, Sprout, Target } from "lucide-react";
import { Seo } from "@/components/seo/Seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeading } from "@/components/ui/Section";
import { EmptyState } from "@/components/ui/EmptyState";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { careerAreas, jobOpenings, jobTypeLabels } from "@/content/jobs";
import { getDivision } from "@/content/divisions";
import { formatDate } from "@/content/news";
import type { JobOpening } from "@/types/content";

const reasons = [
  {
    icon: Target,
    title: "Work that matters",
    text: "Contribute to technology, skills, enterprise and infrastructure that create real opportunity.",
  },
  {
    icon: Layers,
    title: "Range across sectors",
    text: "Six divisions mean exposure to different industries, clients and kinds of problems.",
  },
  {
    icon: Sprout,
    title: "Grow with the company",
    text: "Join early and help shape the teams, standards and culture of a growing organization.",
  },
];

export default function CareersPage() {
  return (
    <>
      <Seo title="Careers" description="Build technology, skills and infrastructure with KAFT Limited. View open positions or register your interest." />
      <PageHeader
        eyebrow="Careers"
        title="Build what comes next with us."
        intro="KAFT is growing across technology, education, technical services, business development, real estate and construction. We are looking for capable, committed people."
        crumbs={[{ label: "Careers" }]}
      />

      {/* Why KAFT */}
      <section className="py-20 lg:py-24" aria-labelledby="why-title">
        <div className="container-site">
          <SectionHeading eyebrow="Why KAFT" title={<span id="why-title">A place to do meaningful, practical work.</span>} />
          <ul className="mt-12 grid border-t border-line sm:grid-cols-3">
            {reasons.map((r, i) => (
              <li
                key={r.title}
                data-reveal
                style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
                className="border-line py-10 sm:px-8 sm:first:pl-0 sm:[&:not(:last-child)]:border-r max-sm:border-b"
              >
                <r.icon className="h-6 w-6 text-electric" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-5 text-lg font-semibold">{r.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Open positions */}
      <section id="positions" className="scroll-mt-24 bg-mist py-20 lg:py-24" aria-labelledby="positions-title">
        <div className="container-site">
          <SectionHeading
            align="split"
            eyebrow="Open positions"
            title={<span id="positions-title">Current opportunities</span>}
            intro="Roles are listed here as they open. If nothing fits right now, register your interest below."
          />
          <div className="mt-12">
            {jobOpenings.length > 0 ? (
              <ul className="space-y-4">
                {jobOpenings.map((job) => (
                  <li key={job.id}>
                    <JobCard job={job} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={BriefcaseBusiness}
                title="There are no open positions right now"
                actions={
                  <a
                    href="#interest"
                    className="inline-flex h-10 items-center justify-center rounded-[4px] bg-navy-900 px-4 text-sm font-medium text-white hover:bg-navy-700"
                  >
                    Register your interest
                  </a>
                }
              >
                New roles will be posted here. Register your interest and we will keep your details for future opportunities.
              </EmptyState>
            )}
          </div>
        </div>
      </section>

      {/* Areas */}
      <section className="py-20 lg:py-24" aria-labelledby="areas-title">
        <div className="container-site">
          <SectionHeading
            align="split"
            eyebrow="Areas of work"
            title={<span id="areas-title">Where we expect to build teams</span>}
            intro="As each division grows, these are the kinds of skills and roles we expect to need."
          />
          <ul className="mt-12 grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {careerAreas.map((a) => (
              <li key={a.id} className="bg-white p-6">
                <h3 className="text-[1.02rem] font-semibold">{a.label}</h3>
                <p className="mt-2 text-[0.9rem] leading-relaxed">{a.text}</p>
              </li>
            ))}
            <li className="hidden bg-white sm:block" aria-hidden="true" />
          </ul>
        </div>
      </section>

      {/* Expression of interest */}
      <section id="interest" className="scroll-mt-24 bg-mist py-20 lg:py-28" aria-labelledby="interest-title">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow flex items-center gap-3 text-royal">
              <span className="h-px w-8 bg-current" aria-hidden="true" /> Expression of interest
            </p>
            <h2 id="interest-title" className="mt-5 text-[1.8rem] font-semibold leading-tight">Register your interest</h2>
            <p className="mt-3 leading-relaxed">
              Tell us about yourself and the kind of work you are looking for. To share your CV, include a link to it
              (for example a shared drive or LinkedIn profile).
            </p>
          </div>
          <div className="rounded-[6px] border border-line bg-white p-6 shadow-[0_30px_60px_-40px_rgb(7_26_43/0.35)] sm:p-10 lg:col-span-8">
            <InquiryForm
              type="careers"
              showOrganization={false}
              extras={[
                {
                  name: "area",
                  label: "Area of interest",
                  required: true,
                  options: careerAreas.map((a) => ({ value: a.id, label: a.label })),
                },
                {
                  name: "experience",
                  label: "Experience level",
                  options: [
                    { value: "student", label: "Student or recent graduate" },
                    { value: "early", label: "1–3 years" },
                    { value: "mid", label: "4–9 years" },
                    { value: "senior", label: "10+ years" },
                  ],
                },
                {
                  name: "engagement",
                  label: "Looking for",
                  options: Object.entries(jobTypeLabels).map(([value, label]) => ({ value, label })),
                },
                { name: "location", label: "Current location", type: "text", placeholder: "City, country" },
                {
                  name: "cv_link",
                  label: "Link to CV or profile",
                  type: "text",
                  placeholder: "https://",
                  hint: "Optional. A LinkedIn profile or shared document link.",
                  wide: true,
                },
              ]}
              messageLabel="About you"
              messagePlaceholder="Your skills, experience and what you would like to work on at KAFT."
              submitLabel="Submit interest"
              successTitle="Thank you for your interest in KAFT."
              successText="We have saved your details and will be in touch if a suitable opportunity opens."
              whatsappIntro="Hello KAFT, I'm interested in working with you."
            />
          </div>
        </div>
      </section>
    </>
  );
}

function JobCard({ job }: { job: JobOpening }) {
  const division = job.divisionId ? getDivision(job.divisionId) : null;
  return (
    <details className="group rounded-[6px] border border-line bg-white open:shadow-[0_24px_48px_-32px_rgb(7_26_43/0.35)]">
      <summary className="flex cursor-pointer list-none flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between [&::-webkit-details-marker]:hidden">
        <div>
          {division && <p className="eyebrow text-[0.62rem]" style={{ color: division.accent }}>{division.shortName}</p>}
          <h3 className="mt-1.5 text-lg font-semibold">{job.title}</h3>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden="true" />{job.location}</span>
            <span>{jobTypeLabels[job.type]}</span>
            {job.closingDate && <span>Closes {formatDate(job.closingDate)}</span>}
          </p>
        </div>
        <ChevronDown className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-line p-6">
        <p className="leading-relaxed">{job.summary}</p>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <JobList title="Responsibilities" items={job.responsibilities} />
          <JobList title="Requirements" items={job.requirements} />
        </div>
        <a href="#interest" className="mt-8 inline-flex h-10 items-center rounded-[4px] bg-electric px-4 text-sm font-medium text-white hover:bg-royal">
          Apply for this role
        </a>
      </div>
    </details>
  );
}

function JobList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="eyebrow text-muted">{title}</h4>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[0.93rem]">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}
