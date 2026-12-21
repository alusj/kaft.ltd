import { Link, useSearchParams } from "react-router";
import { Seo } from "@/components/seo/Seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { ButtonLink } from "@/components/ui/Button";
import { DivisionsGrid } from "@/features/home/DivisionsGrid";
import { ContactSection } from "@/features/home/ContactSection";
import { partnerTypes } from "@/content/partners";
import { formatLongDate, site } from "@/config/site";
import { BadgeCheck, FileCheck2, Landmark } from "lucide-react";

function LegalPage({ title }: { title: string }) {
  return (
    <>
      <Seo title={title} />
      <PageHeader eyebrow="Legal" title={title} crumbs={[{ label: title }]} />
      <section className="py-20">
        <div className="container-site max-w-3xl">
          <div className="rounded-[6px] border border-dashed border-gold/70 bg-gold-soft p-6 text-[0.95rem] text-[#6f5726]">
            The official {title.toLowerCase()} for KAFT Limited is being finalized and will be published here after legal review.
          </div>
          <CompanyIdentity />
        </div>
      </section>
    </>
  );
}
/** Who operates this website: required context for every legal page. */
function CompanyIdentity() {
  const { company, contact } = site;
  return (
    <div className="mt-10">
      <h2 className="text-xl font-semibold">Who we are</h2>
      <p className="mt-3 leading-relaxed">
        This website is operated by {company.legalName}, a {company.companyType.toLowerCase()} incorporated in Sierra Leone on{" "}
        {formatLongDate(company.incorporated)} and registered with the {company.registry} under company number{" "}
        {company.registrationNumber}. Our registered office is at {company.registeredOffice}.
      </p>
      {contact.email && (
        <p className="mt-3 leading-relaxed">
          Questions about this policy can be sent to{" "}
          <a className="font-semibold text-royal" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          .
        </p>
      )}
    </div>
  );
}

export const PrivacyPage = () => <LegalPage title="Privacy Policy" />;
export const TermsPage = () => <LegalPage title="Terms and Conditions" />;
export const CookiePage = () => <LegalPage title="Cookie Policy" />;

export function DivisionsPage() {
  return (
    <>
      <Seo title="Our Divisions" description="Explore KAFT Technologies and our planned divisions in education, enterprise, construction, real estate, health and law." />
      <PageHeader
        eyebrow="Our Divisions"
        title="Our divisions and future plans."
        intro="See which services are available today and where we intend to grow."
        crumbs={[{ label: "Divisions" }]}
      />
      <DivisionsGrid />
    </>
  );
}

export function PartnershipsPage() {
  const [params] = useSearchParams();
  const investor = params.get("interest") === "investors";
  return (
    <>
      <Seo title="Partnerships" description="Partner with KAFT Limited across technology, education, entrepreneurship, real estate and construction." />
      <PageHeader
        eyebrow="Partnerships"
        title="Partner with KAFT."
        intro="We welcome investors, institutions, companies and entrepreneurs who share a long-term view of development."
        accent="var(--color-gold)"
        crumbs={[{ label: "Partnerships" }]}
      />
      <PartnerCompliance />
      <section id="apply" className="py-20 lg:py-28">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-[1.8rem] font-semibold leading-tight">Partnership inquiry</h2>
            <p className="mt-3 leading-relaxed">Tell us about your organization and the kind of collaboration you have in mind.</p>
            <p className="mt-6 text-sm text-muted">
              Prefer a conversation first? <Link to="/contact" className="font-semibold text-royal">Contact our team</Link>.
            </p>
          </div>
          <div className="rounded-[6px] border border-line bg-white p-6 shadow-[0_30px_60px_-40px_rgb(7_26_43/0.35)] sm:p-10 lg:col-span-8">
            <InquiryForm
              type="partnership"
              key={String(investor)}
              initialValues={investor ? { partner_type: "investors" } : {}}
              showDivision
              extras={[{ name: "partner_type", label: "Partner type", required: true, options: partnerTypes.map((p) => ({ value: p.id, label: p.label })) }]}
              messageLabel="Proposed partnership"
              messagePlaceholder="Describe your organization and the partnership you are proposing."
              submitLabel="Submit inquiry"
            />
          </div>
        </div>
      </section>
    </>
  );
}

const complianceItems = [
  {
    icon: Landmark,
    title: "Registered company",
    text: `Incorporated in Sierra Leone with the National Investment Board, company number ${site.company.registrationNumber}.`,
  },
  {
    icon: FileCheck2,
    title: "Tax compliant",
    text: "Registered with the National Revenue Authority and holding a current tax clearance certificate.",
  },
  {
    icon: BadgeCheck,
    title: "Documents on request",
    text: "Certificates of incorporation, registration and tax clearance are shared with partners and procurement teams on request.",
  },
];

function PartnerCompliance() {
  return (
    <section className="border-b border-line bg-mist py-14" aria-labelledby="compliance-title">
      <div className="container-site">
        <h2 id="compliance-title" className="eyebrow text-muted">
          Registration &amp; compliance
        </h2>
        <ul className="mt-6 grid gap-px overflow-hidden rounded-[6px] border border-line bg-line md:grid-cols-3">
          {complianceItems.map((c) => (
            <li key={c.title} className="bg-white p-7">
              <c.icon className="h-5 w-5 text-electric" strokeWidth={1.6} aria-hidden="true" />
              <h3 className="mt-4 font-semibold">{c.title}</h3>
              <p className="mt-1.5 text-[0.93rem] leading-relaxed">{c.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-muted">
          Check our registration independently at{" "}
          <a href={site.company.verifyUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-royal">
            obrsnib.org/verify
          </a>
          {site.contact.email && (
            <>
              , or request documents from{" "}
              <a href={`mailto:${site.contact.email}?subject=Compliance%20documents%20request`} className="font-semibold text-royal">
                {site.contact.email}
              </a>
            </>
          )}
          .
        </p>
      </div>
    </section>
  );
}

export function ContactPage() {
  return (
    <>
      <Seo title="Contact Us" description="Contact KAFT Limited about services, partnerships, training, property and more." />
      <div className="h-[72px] bg-navy-900" aria-hidden="true" />
      <ContactSection headingLevel="h1" />
    </>
  );
}

export function NotFoundPage() {
  return (
    <>
      <Seo title="Page not found" noIndex />
      <PageHeader eyebrow="404" title="We couldn't find that page." intro="The page may have moved or no longer exists.">
        <ButtonLink to="/" className="mt-8">Back to home</ButtonLink>
      </PageHeader>
    </>
  );
}
