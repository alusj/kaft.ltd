import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { connected, request, type Member } from "@/services/community";
import { site } from "@/config/site";
/** Published members from the admin portal. `join` adds the "Grow with KAFT" card. */
export function Team({ join = true }: { join?: boolean }) {
  const [members, set] = useState<Member[]>([]);
  useEffect(() => {
    if (!connected) return;
    const load = () =>
      request<Member[]>("rest/v1/team_members?published=eq.true&active=eq.true&order=featured.desc,priority,name")
        .then(set)
        .catch(() => set([]));
    load();
    window.addEventListener("content-change", load);
    return () => window.removeEventListener("content-change", load);
  }, []);
  if (!join && connected && !members.length) return null;
  return (
    <section id="team" className="bg-mist py-20 lg:py-28">
      <div className="container-site">
        <SectionHeading
          eyebrow="Meet the team"
          title="The people behind KAFT."
          intro="We bring different skills to the same table. Our community welcomes people learning their first technical skill and professionals ready to share what they know."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {!connected && (
            <article className="rounded-md border border-line bg-white p-8">
              <p className="eyebrow text-royal">Leadership</p>
              <h3 className="mt-5 text-xl font-semibold">{site.company.founder}</h3>
              <p>Founder</p>
            </article>
          )}
          {members.map((m) => (
            <article
              className="overflow-hidden rounded-md border border-line bg-white [overflow-wrap:anywhere]"
              key={m.id}
            >
              <Photos member={m} />
              <div className="p-8">
              <p className="eyebrow text-royal">{m.category}</p>
              <h3 className="mt-5 text-xl font-semibold">{m.name}</h3>
              <p>{[m.position, m.division].filter(Boolean).join(" · ")}</p>
              <p className="mt-4">{m.bio}</p>
              <p className="mt-3 text-sm">{m.skills}</p>
              {(m.links ?? []).map(
                (url, i) =>
                  /^https:\/\//i.test(url) && (
                    <a
                      className="mr-4 text-sm font-semibold text-royal"
                      href={url}
                      key={i}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {["LinkedIn", "GitHub", "Website"][i]}
                    </a>
                  ),
              )}
              </div>
            </article>
          ))}
          {join && (
          <div className="rounded-md bg-navy-900 p-8 text-white">
            <h3 className="text-xl font-semibold text-white">Grow with KAFT</h3>
            <p className="my-5 text-white/75">
              Learn alongside others, share your experience and explore new interests. Membership is voluntary and
              unpaid.
            </p>
            <ButtonLink to="/join">Join KAFT →</ButtonLink>
          </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** The profile photo as a large square, with up to 4 more photos in one row under it. */
function Photos({ member: m }: { member: Member }) {
  const extras = (m.photos ?? []).filter(Boolean).slice(0, 4);
  const [shown, show] = useState(-1);
  const main = shown >= 0 ? extras[shown] : m.photo || extras[0];
  if (!main) return null;
  return (
    <div className="space-y-1">
      <button
        type="button"
        className="block w-full cursor-default"
        onClick={() => show(-1)}
        aria-label={shown >= 0 ? "Show profile photo" : undefined}
        tabIndex={shown >= 0 ? 0 : -1}
      >
        <img alt={m.name} className="aspect-square w-full object-cover" src={main} loading="lazy" decoding="async" />
      </button>
      {extras.length > 0 && (
        <div className="grid grid-cols-4 gap-1">
          {extras.map((src, i) => (
            <button
              type="button"
              key={i}
              onClick={() => show(shown === i ? -1 : i)}
              aria-label={`Photo ${i + 2} of ${m.name}`}
              aria-pressed={shown === i}
              className={shown === i ? "outline outline-2 -outline-offset-2 outline-royal" : undefined}
            >
              <img alt="" className="aspect-square w-full object-cover" src={src} loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
