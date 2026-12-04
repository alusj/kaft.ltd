import type { ReactNode } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { SectionHeading } from "@/components/ui/Section";
import { PLACEHOLDER_TEXT, site } from "@/config/site";
import { whatsappLink } from "@/lib/utils";

export function ContactSection({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const { email, phone, address, whatsapp } = site.contact;
  const wa = whatsappLink(whatsapp, "Hello KAFT, I would like to make an inquiry.");
  const socials = site.social.filter((s) => s.url);

  return (
    <section id="contact" className="bg-mist py-24 lg:py-32" aria-labelledby="contact-title">
      <div className="container-site grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading
            eyebrow="Contact"
            as={headingLevel}
            title={headingLevel === "h1" ? <span id="contact-title">Let's talk.</span> : <span id="contact-title">Let's talk about what you're building.</span>}
            intro="Send us a message about a service, a partnership, training, property or anything else. We read every inquiry."
          />
          <dl className="mt-10 space-y-6">
            <ContactItem icon={<Mail className="h-5 w-5" />} label="Email">
              {email ? <a href={`mailto:${email}`} className="hover:text-royal">{email}</a> : <Pending />}
            </ContactItem>
            <ContactItem icon={<Phone className="h-5 w-5" />} label="Phone">
              {phone ? <a href={`tel:${phone.replace(/\s/g, "")}`} className="hover:text-royal">{phone}</a> : <Pending />}
            </ContactItem>
            <ContactItem icon={<MessageCircle className="h-5 w-5" />} label="WhatsApp">
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="font-medium text-[#128C7E] hover:underline">
                  Chat with us on WhatsApp
                </a>
              ) : (
                <Pending />
              )}
            </ContactItem>
            <ContactItem icon={<MapPin className="h-5 w-5" />} label="Office">
              {address ?? <Pending />}
            </ContactItem>
          </dl>
          {socials.length > 0 && (
            <ul className="mt-10 flex gap-2" aria-label="Social media">
              {socials.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`KAFT on ${s.label}`}
                    className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-line bg-white text-body hover:border-royal hover:text-royal"
                  >
                    <SocialIcon id={s.id} className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-[6px] border border-line bg-white p-6 shadow-[0_30px_60px_-40px_rgb(7_26_43/0.35)] sm:p-10 lg:col-span-7" data-reveal>
          <InquiryForm topicSelect showDivision />
        </div>
      </div>
    </section>
  );
}

function ContactItem({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-line bg-white text-royal" aria-hidden="true">
        {icon}
      </span>
      <div>
        <dt className="eyebrow text-muted">{label}</dt>
        <dd className="mt-1 text-[0.98rem] text-ink">{children}</dd>
      </div>
    </div>
  );
}

function Pending() {
  return <span className="text-muted">{PLACEHOLDER_TEXT}</span>;
}
