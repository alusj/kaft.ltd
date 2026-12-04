import { NewsletterForm } from "@/components/forms/NewsletterForm";

export function NewsletterBand() {
  return (
    <section className="bg-navy-950 py-16" aria-labelledby="newsletter-title">
      <div className="container-site grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6" data-reveal>
          <p className="eyebrow text-electric">KAFT Updates</p>
          <h2 id="newsletter-title" className="mt-3 text-[1.6rem] font-semibold leading-tight text-white sm:text-[1.9rem]">
            News, programs and opportunities from across KAFT.
          </h2>
        </div>
        <div className="lg:col-span-6" data-reveal style={{ "--reveal-delay": "100ms" } as React.CSSProperties}>
          <NewsletterForm />
          <p className="mt-3 text-xs text-white/40">Occasional updates only. Unsubscribe at any time.</p>
        </div>
      </div>
    </section>
  );
}
