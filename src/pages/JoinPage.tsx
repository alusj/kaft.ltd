import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { PageHeader } from "@/components/layout/PageHeader";
import { site } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { Seo } from "@/components/seo/Seo";
import { useDirectory } from "@/content/directory";
import { connected, request } from "@/services/community";
import { Team } from "@/features/home/Team";
const steps = ["About you", "Your interests", "Learning together", "Participation"];
export default function JoinPage() {
  const divisions = useDirectory();
  const [params] = useSearchParams();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  function move(n: number) {
    setStep(n);
    document.getElementById("membership")?.scrollIntoView({ block: "start" });
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const fieldset = form.querySelectorAll("fieldset")[step];
    for (const el of fieldset.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
      "input,textarea,select",
    )) {
      if (el instanceof HTMLTextAreaElement) {
        el.setCustomValidity(el.value.trim() ? "" : "Please enter your answer.");
      }
      if (!el.reportValidity()) return;
    }
    if (step < 3) {
      move(step + 1);
      return;
    }
    const data = new FormData(form);
    const { name, email, division, consent, ...answers } = Object.fromEntries(
      Array.from(data, ([k, v]) => [k, String(v).trim()]),
    );
    setBusy(true);
    setError("");
    try {
      await request("rest/v1/join_requests", "", "POST", { name, email, division, answers, consent: !!consent });
      setDone(true);
      move(0);
    } catch {
      setError("We couldn’t save your request. Check your connection and try again in ten minutes, or contact KAFT.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Seo
        title="Join KAFT"
        description="Join KAFT’s voluntary, unpaid community to learn, collaborate and share skills."
      />
      <PageHeader
        eyebrow="Join KAFT"
        title="Grow with KAFT."
        intro="Whether you’re learning your first skill or ready to mentor others, tell us what you’d like to explore together."
        crumbs={[{ label: "Join KAFT" }]}
      />
      <section id="membership" className="container-site grid scroll-mt-20 gap-10 py-20 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <h2 className="text-2xl font-semibold">Before you join</h2>
          <p className="my-5">
            Membership is voluntary and unpaid. You choose how much time to give. KAFT is not hiring through this form.
            Membership does not guarantee employment or future pay.
          </p>
          <p>
            Our team will use your details to review your request and contact you privately. Your answers won’t appear
            on our website.
          </p>
          {!connected && (
            <div role="status" className="mt-6">
              <p className="mb-4">
                Online requests are temporarily unavailable. Please contact KAFT to express your interest.
              </p>
              <a className="font-semibold text-royal" href={`mailto:${site.contact.email}?subject=Join%20KAFT`}>
                Email KAFT →
              </a>
            </div>
          )}
        </aside>
        {done ? (
          <h2 role="status" className="text-2xl lg:col-span-8">
            Join request received. Thank you for introducing yourself.
          </h2>
        ) : (
          <form
            noValidate
            onSubmit={submit}
            className="community-form space-y-6 rounded-md border border-line p-6 sm:p-10 lg:col-span-8"
          >
            <p aria-live="polite" className="eyebrow text-royal">
              Step {step + 1} of 4 · {steps[step]}
            </p>
            <div className="h-1 bg-mist">
              <div className="h-full bg-electric" style={{ width: (step + 1) * 25 + "%" }} />
            </div>
            <fieldset hidden={step !== 0} className="space-y-5">
              <label>
                Full name
                <input name="name" autoComplete="name" pattern=".*\S.*\S.*" required maxLength={100} />
              </label>
              <label>
                Email address
                <input name="email" autoComplete="email" type="email" required maxLength={254} pattern=".+@.+\..+" />
              </label>
              <label>
                Phone or WhatsApp (optional)
                <input name="Phone" type="tel" maxLength={32} />
              </label>
              <label>
                City and country (optional)
                <input name="Location" maxLength={120} />
              </label>
              <label>
                What do you do currently? (optional)
                <input name="Occupation" maxLength={120} />
              </label>
            </fieldset>
            <fieldset hidden={step !== 1} className="space-y-5">
              <label>
                Division of interest
                <select
                  name="division"
                  required
                  defaultValue={divisions.find((d) => d.slug === params.get("division"))?.title ?? ""}
                >
                  <option value="">Choose a division</option>
                  {divisions.map((d) => (
                    <option key={d.slug} value={d.title}>
                      {d.title} · {d.status}
                    </option>
                  ))}
                  <option>Open to any division</option>
                </select>
              </label>
              <p className="text-sm">Choosing a planned division registers your interest for the future.</p>
              <label>
                What skills do you have, or where are you starting?
                <textarea name="Skills" required maxLength={1200} />
              </label>
              <label>
                Portfolio or professional profile (optional)
                <input name="Portfolio" type="url" maxLength={450} />
              </label>
            </fieldset>
            <fieldset hidden={step !== 2} className="space-y-5">
              <label>
                Why do you want to join KAFT? What excites you?
                <textarea name="Motivation" required maxLength={1200} />
              </label>
              <label>
                What would you like to learn?
                <textarea name="Learning goals" required maxLength={1200} />
              </label>
              <label>
                How would you like to contribute or work with others?
                <textarea name="Contribution" required maxLength={1200} />
              </label>
              <label>
                What interests you most?
                <select name="Interest">
                  <option>Learning</option>
                  <option>Mentoring</option>
                  <option>Collaborating</option>
                  <option>All three</option>
                </select>
              </label>
            </fieldset>
            <fieldset hidden={step !== 3} className="space-y-5">
              <label>
                How much time would you like to give each week?
                <select name="Availability">
                  <option>Flexible</option>
                  <option>Under 2 hours</option>
                  <option>2–5 hours</option>
                  <option>More than 5 hours</option>
                </select>
              </label>
              <label>
                <input type="checkbox" name="Future paid opportunities" value="Yes" />
                You may contact me about future paid opportunities (optional).
              </label>
              <label>
                <input required type="checkbox" name="consent" />I understand that membership is voluntary and unpaid. I
                agree to KAFT using my details to review my request and contact me about membership.
              </label>
            </fieldset>
            {error && <p role="alert">{error}</p>}
            <div className="flex flex-wrap gap-3">
              {step > 0 && (
                <Button disabled={busy} type="button" variant="ghost" onClick={() => move(step - 1)}>
                  Back
                </Button>
              )}
              <Button disabled={busy || (!connected && step === 3)} type="submit">
                {step < 3 ? "Continue →" : busy ? "Sending…" : "Submit Join Request"}
              </Button>
            </div>
          </form>
        )}
      </section>
      <Team join={false} />
    </>
  );
}
