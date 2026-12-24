import { useState } from "react";
import { ArrowRight, Award, BookOpen, CalendarDays, Info, MonitorPlay } from "lucide-react";
import { PlaceholderBadge } from "@/components/ui/Section";
import { PLACEHOLDER_TEXT } from "@/config/site";
import { useCourses } from "@/services/content";
import { cn } from "@/lib/utils";
import type { Division } from "@/types/content";
import { DivisionInquiry, Eyebrow, tint } from "../DivisionSections";

const learningInfo = [
  {
    icon: CalendarDays,
    title: "Training schedules",
    text: "Start dates, session times and durations will be published for each program as intakes are confirmed.",
  },
  {
    icon: BookOpen,
    title: "Learning resources",
    text: "Course notes, practice exercises and reference material will be shared with enrolled learners.",
  },
  {
    icon: Award,
    title: "Certification",
    text: "Certification opportunities, including any external certification pathways, will be announced per program.",
  },
  {
    icon: MonitorPlay,
    title: "Online learning portal",
    text: "A dedicated online platform for registration, course materials and progress tracking is planned.",
  },
];

export function AcademyModule({ division }: { division: Division }) {
  const { items: courses } = useCourses();
  const tracks = ["All", ...Array.from(new Set(courses.map((c) => c.track)))];
  const [track, setTrack] = useState("All");
  const [program, setProgram] = useState("");
  const visible = courses.filter((c) => track === "All" || c.track === track);

  function enroll(id: string) {
    setProgram(id);
    // Wait for the form to remount with the selected program, then move there.
    window.setTimeout(() => {
      document.getElementById("enroll")?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.querySelector<HTMLElement>('#enroll [name="name"]')?.focus({ preventScroll: true });
    }, 0);
  }

  return (
    <>
      <section id="programs" className="scroll-mt-24 py-20 lg:py-28" aria-labelledby="programs-title">
        <div className="container-site">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end" data-reveal>
            <div className="lg:col-span-7">
              <Eyebrow accent={division.accent}>Courses & programs</Eyebrow>
              <h2 id="programs-title" className="mt-5 text-[1.9rem] font-semibold leading-[1.12] sm:text-[2.4rem]">
                Practical programs for every stage.
              </h2>
            </div>
            <p className="leading-relaxed lg:col-span-5">
              Choose a program and register your interest. We will contact you with dates, format and fees as each intake is confirmed.
            </p>
          </div>

          <div
            className="mt-8 flex items-start gap-3 rounded-[6px] border border-line bg-mist p-4 text-[0.9rem] text-ink"
            role="note"
            data-reveal
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-royal" aria-hidden="true" />
            <p>
              KAFT Academy is being established. Program details, intake dates and the location of the training center
              will be announced. Registering interest helps us plan the first intakes.
            </p>
          </div>

          <div role="tablist" aria-label="Filter programs by track" className="mt-10 flex gap-2 overflow-x-auto pb-1">
            {tracks.map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={track === t}
                onClick={() => setTrack(t)}
                className={cn(
                  "h-9 shrink-0 rounded-[4px] border px-4 text-sm font-medium transition-colors",
                  track === t ? "border-navy-900 bg-navy-900 text-white" : "border-line text-body hover:border-ink/30 hover:text-ink",
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((c) => (
              <li
                key={c.id}
                className="flex flex-col rounded-[6px] border border-line bg-white p-7 transition-shadow hover:shadow-[0_24px_48px_-32px_rgb(7_26_43/0.4)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow text-[0.62rem]" style={{ color: division.accent }}>{c.track}</span>
                  <span className="rounded-[3px] px-2 py-1 text-[0.72rem] font-medium" style={{ backgroundColor: tint(division.accent, 10), color: division.accent }}>
                    {c.level}
                  </span>
                </div>
                <h3 className="mt-4 text-[1.15rem] font-semibold leading-snug">{c.title}</h3>
                <p className="mt-2 flex-1 text-[0.93rem] leading-relaxed">{c.summary}</p>
                <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-5 text-[0.82rem]">
                  <Meta label="Schedule" value={c.schedule} />
                  <Meta label="Duration" value={c.duration} />
                  <Meta label="Format" value={c.format} />
                  <Meta label="Certification" value={c.certification} />
                </dl>
                <button
                  type="button"
                  onClick={() => enroll(c.id)}
                  className="mt-6 inline-flex items-center gap-2 self-start text-sm font-semibold text-royal hover:text-electric"
                >
                  {c.enrollmentOpen ? "Enroll now" : "Register interest"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line py-20" aria-labelledby="learning-title">
        <div className="container-site">
          <div className="flex flex-wrap items-center gap-4">
            <h2 id="learning-title" className="text-[1.6rem] font-semibold">Learning with KAFT Academy</h2>
            <PlaceholderBadge>Details to be announced</PlaceholderBadge>
          </div>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {learningInfo.map((item) => (
              <li key={item.title} className="bg-white p-7">
                <item.icon className="h-6 w-6" style={{ color: division.accent }} strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-4 text-[1.05rem] font-semibold">{item.title}</h3>
                <p className="mt-2 text-[0.9rem] leading-relaxed">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <DivisionInquiry
        division={division}
        id="enroll"
        eyebrow="Student enrollment"
        title="Register your interest"
        intro="Tell us which program you are interested in. We will contact you when the next intake is confirmed."
        formKey={program}
        form={{
          type: "course",
          showOrganization: false,
          extras: [
            {
              name: "program",
              label: "Program",
              required: true,
              options: courses.map((c) => ({ value: c.id, label: c.title })),
              wide: true,
            },
            {
              name: "format",
              label: "Preferred format",
              options: [
                { value: "in_person", label: "In person" },
                { value: "online", label: "Online" },
                { value: "either", label: "Either" },
              ],
            },
            {
              name: "experience",
              label: "Current experience",
              options: [
                { value: "none", label: "New to this subject" },
                { value: "some", label: "Some experience" },
                { value: "experienced", label: "Experienced" },
              ],
            },
          ],
          initialValues: { program },
          messageLabel: "Your goals",
          messagePlaceholder: "What do you hope to achieve with this program?",
          submitLabel: "Register interest",
          successTitle: "Thank you — your interest has been registered.",
          successText: "We will contact you with program details when the next intake is confirmed.",
          whatsappIntro: "Hello KAFT Academy,",
        }}
      />
    </>
  );
}

function Meta({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className={cn("mt-0.5 font-medium", value ? "text-ink" : "text-muted/80")}>{value ?? PLACEHOLDER_TEXT}</dd>
    </div>
  );
}
