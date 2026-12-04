import { site } from "@/config/site";

const focus = [
  { index: "01", title: "Technology ecosystem", text: "Expanding access to software, connectivity and the digital infrastructure modern economies depend on." },
  { index: "02", title: "Education & skills", text: "Equipping people with practical technology skills that lead to employment, enterprise and innovation." },
  { index: "03", title: "Entrepreneurship", text: "Helping founders and small businesses plan, digitize and grow into durable enterprises." },
  { index: "04", title: "Infrastructure", text: "Contributing to the buildings, property and physical systems that development is built on." },
];

export function Vision() {
  return (
    <section className="relative overflow-hidden bg-navy-900 py-24 text-white lg:py-32" aria-labelledby="vision-title">
      <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -bottom-60 -left-40 h-[560px] w-[560px] rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, rgb(200 164 93 / 0.35), transparent 65%)" }}
        aria-hidden="true"
      />
      <div className="container-site relative">
        <p data-reveal className="eyebrow flex items-center gap-3 text-gold">
          <span className="h-px w-8 bg-current" aria-hidden="true" />
          Our Vision
        </p>
        <h2
          id="vision-title"
          data-reveal
          className="mt-6 max-w-5xl text-[1.9rem] font-medium leading-[1.18] text-white sm:text-[2.5rem] lg:text-[3.1rem]"
        >
          {site.vision}
        </h2>

        <div className="mt-16 grid gap-10 border-t border-white/10 pt-12 lg:grid-cols-12">
          <div className="lg:col-span-4" data-reveal>
            <h3 className="eyebrow text-white/50">Our Mission</h3>
            <p className="mt-4 text-[1.05rem] leading-relaxed text-white/80">{site.mission}</p>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-[6px] bg-white/10 sm:grid-cols-2 lg:col-span-8">
            {focus.map((f, i) => (
              <li
                key={f.title}
                data-reveal
                style={{ "--reveal-delay": `${i * 70}ms` } as React.CSSProperties}
                className="bg-navy-900 p-7 transition-colors hover:bg-navy-800"
              >
                <span className="font-mono text-xs text-electric">{f.index}</span>
                <h4 className="mt-3 text-lg font-semibold text-white">{f.title}</h4>
                <p className="mt-2 text-[0.93rem] leading-relaxed text-white/60">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
