import { Link } from "react-router";
import { Logo } from "@/components/brand/Logo";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { companyNav, legalNav } from "@/config/navigation";
import { site } from "@/config/site";
import { useDirectory } from "@/content/directory";
import { divisionPath } from "@/content/divisions";

export function Footer() {
  const socials = site.social.filter((s) => s.url);
  return (
    <footer className="relative overflow-hidden bg-navy-950 text-white/60">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="container-site relative">
        <div className="grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-4">
            <Logo tone="light" />
            <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed">{site.tagline}</p>
            <p className="eyebrow mt-6 text-white/40">
              {site.foundation} · {site.outlook}
            </p>
            {socials.length > 0 && (
              <ul className="mt-8 flex gap-2" aria-label="Social media">
                {socials.map((s) => (
                  <li key={s.id}>
                    <a
                      href={s.url!}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`KAFT on ${s.label}`}
                      className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-white/10 text-white/70 transition-colors hover:border-white/40 hover:text-white"
                    >
                      <SocialIcon id={s.id} className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <FooterColumn title="Divisions" className="lg:col-span-3">
            {useDirectory().map((d) => (
              <FooterLink key={d.id} to={divisionPath(d)}>
                {d.shortName} <small className="text-white/55">· {d.status}</small>
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title="Company" className="lg:col-span-2">
            {companyNav.map((l) => (
              <FooterLink key={l.to} to={l.to}>
                {l.label}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title="Contact" className="lg:col-span-3">
            <li>{site.contact.email ? <a className="hover:text-white" href={`mailto:${site.contact.email}`}>{site.contact.email}</a> : <span className="text-white/40">Email: to be announced</span>}</li>
            <li>{site.contact.phone ? <a className="hover:text-white" href={`tel:${site.contact.phone.replace(/\s/g, "")}`}>{site.contact.phone}</a> : <span className="text-white/40">Phone: to be announced</span>}</li>
            <li>{site.contact.address ?? <span className="text-white/40">Office address: to be announced</span>}</li>
          </FooterColumn>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-6 text-[0.82rem] sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
            <p className="text-white/40">
              {site.company.legalName} · Company No. {site.company.registrationNumber} · Registered in Sierra Leone ·{" "}
              {site.company.registeredOffice}
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalNav.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h2 className="eyebrow text-white/90">{title}</h2>
      <ul className="mt-5 space-y-3 text-[0.92rem]">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="transition-colors hover:text-white">
        {children}
      </Link>
    </li>
  );
}
