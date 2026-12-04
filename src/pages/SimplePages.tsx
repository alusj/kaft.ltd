import { Link } from "react-router";
import { Seo } from "@/components/seo/Seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { ButtonLink } from "@/components/ui/Button";
import { DivisionsGrid } from "@/features/home/DivisionsGrid";
import { ContactSection } from "@/features/home/ContactSection";
import { partnerTypes } from "@/content/partners";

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
        </div>
      </section>
    </>
  );
}
export const PrivacyPage = () => <LegalPage title="Privacy Policy" />;
export const TermsPage = () => <LegalPage title="Terms and Conditions" />;
export const CookiePage = () => <LegalPage title="Cookie Policy" />;

export function DivisionsPage() {
  return (
    <>
      <Seo title="Our Divisions" description="Six KAFT divisions spanning technology, education, technical services, entrepreneurship, real estate and construction." />
      <PageHeader
        eyebrow="Our Divisions"
        title="Six focused divisions. One long-term mission."
        intro="Technology, education, technical services, entrepreneurship, real estate and construction — organized to work independently and together."
        crumbs={[{ label: "Divisions" }]}
      />
      <DivisionsGrid />
    </>
  );
}

export function PartnershipsPage() {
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
