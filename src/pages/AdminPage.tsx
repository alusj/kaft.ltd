import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { defaults, useDirectory } from "@/content/directory";
import { connected, request, type Member, type JoinRequest, type Entry } from "@/services/community";

async function portrait(file: File) {
  if (!file.size) return;
  if (file.size > 8000000) throw Error("Choose a photo under 8 MB.");
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const side = Math.min(image.width, image.height);
  canvas.width = canvas.height = Math.min(side, 480);
  canvas
    .getContext("2d")!
    .drawImage(
      image,
      (image.width - side) / 2,
      (image.height - side) / 2,
      side,
      side,
      0,
      0,
      canvas.width,
      canvas.height,
    );
  image.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}
const statuses = ["Pending", "Under review", "On hold", "Approved", "Declined", "Archived"];
const panel = "space-y-4 rounded-md border border-line bg-white p-6";
export default function AdminPage() {
  const divisions = useDirectory();
  const [token, session] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [saved, setSaved] = useState<Entry[]>([]);
  const [message, notify] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, select] = useState("Team");
  const [filter, filterBy] = useState("");
  const [version, reset] = useState(0);
  function clear() {
    session("");
    setMembers([]);
    setRequests([]);
    setSaved([]);
  }
  async function refresh(key: string) {
    const [team, joins, entries] = await Promise.all([
      request<Member[]>("rest/v1/team_members?order=priority,name", key),
      request<JoinRequest[]>("rest/v1/join_requests?order=created_at.desc", key),
      request<Entry[]>("rest/v1/division_directory", key),
    ]);
    setMembers(team);
    setRequests(joins);
    setSaved(entries);
    reset((v) => v + 1);
  }
  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    notify("");
    try {
      await action();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Check your connection.");
    } finally {
      setBusy(false);
    }
  }
  function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    run(async () => {
      const auth = await request<{ access_token: string; user: { id: string } }>(
        "auth/v1/token?grant_type=password",
        "",
        "POST",
        Object.fromEntries(data),
      );
      const roles = await request<{ role: string }[]>("rest/v1/admins?user_id=eq." + auth.user.id, auth.access_token);
      if (!["owner", "editor"].includes(roles[0]?.role)) throw Error("Editor access required.");
      await refresh(auth.access_token);
      session(auth.access_token);
    });
  }
  function save(e: FormEvent<HTMLFormElement>, table: string, query = "", existingPhoto = "") {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    run(async () => {
      const record: Record<string, unknown> = Object.fromEntries(data);
      if (table === "team_members") {
        const photo = await portrait(data.get("photo") as File);
        record.photo = photo ?? (data.has("remove") ? "" : existingPhoto);
        delete record.remove;
        record.links = data.getAll("links");
        record.joined = record.joined || null;
        for (const field of ["featured", "published", "active", "consent"]) record[field] = data.has(field);
        record.published = !!(record.active && record.published);
        if (record.published && !record.consent) throw Error("Confirm the member’s permission before publishing.");
      } else if (table === "division_directory" && !query) {
        const slug = String(record.slug);
        if (!data.has("original") && defaults.some((d) => d.slug === slug))
          throw Error("Choose the existing division to edit it.");
        if (
          divisions.some((d) => d.slug === slug) &&
          !defaults.some((d) => d.slug === slug && !saved.some((s) => s.slug === slug))
        )
          throw Error("This division already exists.");
      }
      delete record.original;
      await request("rest/v1/" + table + query, token, query ? "PATCH" : "POST", record);
      if (table === "division_directory") window.dispatchEvent(new Event("directory-change"));
      await refresh(token);
      notify("Saved.");
    });
  }
  function member(m?: Member) {
    return (
      <details className={panel} key={m?.id ?? "add"}>
        <summary className="cursor-pointer font-semibold text-ink">
          {m ? m.name + " · " + (!m.active ? "Archived" : m.published ? "Published" : "Private") : "+ Add member"}
        </summary>
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => save(e, "team_members", m ? "?id=eq." + m.id : "", m?.photo)}
        >
          <label>
            Full name
            <input name="name" defaultValue={m?.name} required />
          </label>
          <label>
            Position
            <input name="position" defaultValue={m?.position} required />
          </label>
          <label>
            Category
            <select name="category" defaultValue={m?.category ?? "Community"}>
              {["Leadership", "Division leads", "Core team", "Community", "Advisors & mentors"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Division
            <input name="division" list="divisions" defaultValue={m?.division} />
          </label>
          <label>
            Biography
            <textarea name="bio" defaultValue={m?.bio} />
          </label>
          <label>
            Skills
            <input name="skills" defaultValue={m?.skills} />
          </label>
          {["LinkedIn", "GitHub", "Website"].map((x, i) => (
            <label key={x}>
              {x}
              <input type="url" pattern="https://.+" placeholder="https://" name="links" defaultValue={m?.links[i]} />
            </label>
          ))}
          <label>
            Date joined
            <input type="date" name="joined" defaultValue={m?.joined ?? ""} />
          </label>
          <label>
            Display order
            <input type="number" name="priority" defaultValue={m?.priority ?? 100} required />
          </label>
          <label>
            Profile photo
            <input type="file" name="photo" accept="image/png,image/jpeg,image/webp" />
          </label>
          {m?.photo && (
            <label>
              <img src={m.photo} className="size-16" alt="Current profile" />
              <input type="checkbox" name="remove" />
              Remove photo
            </label>
          )}
          <label>
            <input type="checkbox" name="active" defaultChecked={m?.active ?? true} />
            Active (clear to archive)
          </label>
          <label>
            <input type="checkbox" name="featured" defaultChecked={m?.featured} />
            Featured
          </label>
          <label>
            <input type="checkbox" name="consent" defaultChecked={m?.consent} />
            Member agrees to public display
          </label>
          <label>
            <input type="checkbox" name="published" defaultChecked={m?.published} />
            Publish on website
          </label>
          <Button disabled={busy}>Save member</Button>
        </form>
      </details>
    );
  }
  function division(d?: Entry) {
    const exists = saved.some((s) => s.slug === d?.slug);
    return (
      <details className={panel} key={d?.slug ?? "add"}>
        <summary className="cursor-pointer font-semibold">{d ? d.title + " · " + d.status : "+ Add division"}</summary>
        <form
          className="space-y-4"
          onSubmit={(e) => save(e, "division_directory", exists ? "?slug=eq." + d!.slug : "")}
        >
          {d && <input type="hidden" name="original" value={d.slug} />}
          <label>
            URL slug
            <input name="slug" required readOnly={!!d} pattern="[a-z0-9\-]+" defaultValue={d?.slug} />
          </label>
          <label>
            Name
            <input name="title" maxLength={60} required defaultValue={d?.title} />
          </label>
          <label>
            Summary
            <textarea name="summary" required defaultValue={d?.summary} />
          </label>
          <label>
            Division lead
            <input name="lead" defaultValue={d?.lead} />
          </label>
          <label>
            Icon
            <select name="icon" defaultValue={d?.icon}>
              {defaults.map((x) => (
                <option key={x.slug} value={x.icon}>
                  {x.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select name="status" defaultValue={d?.status}>
              {["Coming soon", "In planning", "In development", "Active"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <Button disabled={busy}>Save division</Button>
        </form>
      </details>
    );
  }
  return (
    <section className="community-form container-site space-y-6 pb-20 pt-32">
      <h1 className="text-3xl font-semibold">KAFT administration</h1>
      {message && (
        <p role="status" className="sticky top-20 z-10 bg-mist p-4">
          {message}
        </p>
      )}
      {!token ? (
        <form onSubmit={login} className={panel + " max-w-lg"}>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Password
            <input name="password" type="password" required />
          </label>
          {!connected && <p>Connect the KAFT database to sign in.</p>}
          <Button disabled={!connected || busy}>Sign in</Button>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap gap-3">
            {["Team", "Join requests", "Divisions"].map((t) => (
              <Button
                key={t}
                disabled={busy}
                variant={tab === t ? "primary" : "secondary"}
                onClick={() => {
                  select(t);
                  notify("");
                }}
              >
                {t}
              </Button>
            ))}
            <Button variant="ghost" disabled={busy} onClick={() => run(() => refresh(token))}>
              Refresh
            </Button>
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() => {
                clear();
                notify("");
                void request("auth/v1/logout?scope=local", token, "POST").catch(() => {});
              }}
            >
              Sign out
            </Button>
          </div>
          <datalist id="divisions">
            {divisions.map((d) => (
              <option key={d.slug}>{d.title}</option>
            ))}
          </datalist>
          <div className="space-y-4" key={version}>
            {tab === "Team" && (
              <>
                {member()}
                {members.map(member)}
              </>
            )}
            {tab === "Divisions" && (
              <>
                {division()}
                {divisions.map(division)}
              </>
            )}
            {tab === "Join requests" && (
              <>
                <label>
                  Filter by status
                  <select value={filter} onChange={(e) => filterBy(e.target.value)}>
                    <option value="">All requests</option>
                    {statuses.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                {!requests.length && <p>No join requests yet.</p>}
                {requests
                  .filter((r) => !filter || filter === r.status)
                  .map((r) => (
                    <details className={panel + " [overflow-wrap:anywhere]"} key={r.id}>
                      <summary className="cursor-pointer font-semibold">
                        {r.name} · {r.division} · {r.status}
                      </summary>
                      <p>
                        {r.email} · {new Date(r.created_at).toLocaleDateString()}
                      </p>
                      {Object.entries(r.answers).map(([k, v]) => (
                        <p key={k}>
                          <strong>{k}</strong>
                          <br />
                          {String(v)}
                        </p>
                      ))}
                      <form onSubmit={(e) => save(e, "join_requests", "?id=eq." + r.id)} className="space-y-4">
                        <label>
                          Review status
                          <select name="status" defaultValue={r.status}>
                            {statuses.map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        </label>
                        <p>
                          First approval creates a private team profile. Manage publication and archiving separately
                          under Team.
                        </p>
                        <Button disabled={busy}>Save review</Button>
                      </form>
                    </details>
                  ))}
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
}
