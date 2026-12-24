import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { defaults, useDirectory } from "@/content/directory";
import { connected, request, type Member, type JoinRequest, type Entry } from "@/services/community";
import { contentChanged } from "@/services/content";
import { ContentEditor } from "@/features/admin/ContentEditor";
import { contentTables } from "@/features/admin/tables";
import { AdminsPanel } from "@/features/admin/AdminsPanel";
import { AccountPanel } from "@/features/admin/AccountPanel";
import { expiresSoon, keepSession, renew, savedSession, signIn, type Session } from "@/features/admin/session";
import { jpeg } from "@/features/admin/images";

/** Square JPEG small enough for the database's size limit. */
async function portrait(file: File | null, max = 900, limit = 440000) {
  if (!file?.size) return;
  for (const quality of [0.82, 0.7, 0.55]) {
    const url = await jpeg(file, { max, square: true, quality });
    if (url.length < limit) return url;
  }
  return jpeg(file, { max: 600, square: true, quality: 0.55 });
}
const statuses = ["Pending", "Under review", "On hold", "Approved", "Declined", "Archived"];
const panel = "space-y-4 rounded-md border border-line bg-white p-6";
export default function AdminPage() {
  const divisions = useDirectory();
  const [session, setSession] = useState<Session | null>(() => (connected ? savedSession() : null));
  const current = useRef(session);
  current.current = session;
  const [members, setMembers] = useState<Member[]>([]);
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [saved, setSaved] = useState<Entry[]>([]);
  const [message, notify] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, select] = useState("Team");
  const [filter, filterBy] = useState("");
  const [version, reset] = useState(0);
  const token = useCallback(async () => {
    let s = current.current;
    if (!s) throw Error("Please sign in again.");
    if (expiresSoon(s)) {
      s = await renew(s).catch(() => {
        keepSession(null);
        setSession(null);
        throw Error("Please sign in again.");
      });
      keepSession(s);
      setSession(s);
      current.current = s;
    }
    return s.access_token;
  }, []);
  function clear() {
    keepSession(null);
    setSession(null);
    setMembers([]);
    setRequests([]);
    setSaved([]);
  }
  async function refresh() {
    const key = await token();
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
  useEffect(() => {
    if (current.current) void run(refresh);
    // Load once when a saved session is reopened.
  }, []);
  function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    run(async () => {
      const s = await signIn(String(data.get("email")).trim(), String(data.get("password")));
      keepSession(s);
      current.current = s;
      setSession(s);
      await refresh();
    });
  }
  // The extra photos need setup file 0007; older databases don't return the column.
  const photosReady = !members.length || members.some((x) => "photos" in x);
  function save(e: FormEvent<HTMLFormElement>, table: string, query = "", existing?: Member) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    run(async () => {
      const record: Record<string, unknown> = Object.fromEntries(data);
      if (table === "team_members") {
        const photo = await portrait(data.get("photo") as File);
        record.photo = photo ?? (data.has("remove") ? "" : (existing?.photo ?? ""));
        delete record.remove;
        if (photosReady) {
          const kept = data.getAll("photos_keep").map((i) => existing?.photos?.[Number(i)]).filter(Boolean);
          const files = (data.getAll("photos_new") as File[]).filter((f) => f.size);
          const added = await Promise.all(files.map((f) => portrait(f, 700, 380000)));
          record.photos = [...kept, ...added].filter(Boolean).slice(0, 4);
          if ((record.photos as string[]).join("").length > 1550000)
            throw Error("These photos are too large together. Use fewer photos.");
        }
        delete record.photos_keep;
        delete record.photos_new;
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
      await request("rest/v1/" + table + query, await token(), query ? "PATCH" : "POST", record);
      if (table === "division_directory") window.dispatchEvent(new Event("directory-change"));
      await refresh();
      contentChanged();
      notify("Saved.");
    });
  }
  function member(m?: Member) {
    return (
      <details className={panel} key={m?.id ?? "add"}>
        <summary className="cursor-pointer font-semibold text-ink">
          {m
            ? m.name +
              " · " +
              (!m.active
                ? "Archived"
                : m.published
                  ? "On the website"
                  : m.consent
                    ? "Private: tick Publish on website"
                    : "Private: needs the member’s agreement and Publish ticked")
            : "+ Add member"}
        </summary>
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => save(e, "team_members", m ? "?id=eq." + m.id : "", m)}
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
              <img src={m.photo} className="size-16 object-cover" alt="Current profile" />
              <input type="checkbox" name="remove" />
              Remove photo
            </label>
          )}
          {photosReady && (
            <div className="space-y-2 sm:col-span-2">
              <p className="text-[.93rem] font-medium text-ink">More photos (optional, up to 4)</p>
              {m?.photos && m.photos.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {m.photos.map((src, i) => (
                    <label key={i} className="text-sm">
                      <img src={src} alt="" className="mb-1 size-16 rounded object-cover" />
                      <input type="checkbox" name="photos_keep" value={i} defaultChecked />
                      Keep
                    </label>
                  ))}
                </div>
              )}
              <input type="file" name="photos_new" accept="image/png,image/jpeg,image/webp" multiple />
              <p className="text-sm text-muted">They show in one row under the profile photo. Untick Keep to remove one.</p>
            </div>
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
  const props = { token, run, busy, notify };
  const tabs = [
    "Team",
    "Join requests",
    "Divisions",
    ...Object.keys(contentTables),
    ...(session?.role === "owner" ? ["Admins"] : []),
    "Your account",
  ];
  return (
    <section className="community-form container-site space-y-6 pb-20 pt-32">
      <h1 className="text-3xl font-semibold">KAFT administration</h1>
      {message && (
        <p role="status" className="sticky top-20 z-10 bg-mist p-4">
          {message}
        </p>
      )}
      {!session ? (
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
            {tabs.map((t) => (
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
            <Button variant="ghost" disabled={busy} onClick={() => run(refresh)}>
              Refresh
            </Button>
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() => {
                const key = session.access_token;
                clear();
                notify("");
                void request("auth/v1/logout?scope=local", key, "POST").catch(() => {});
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
          {tab in contentTables && (
            <ContentEditor key={tab} config={contentTables[tab]} {...props} />
          )}
          {tab === "Admins" && <AdminsPanel {...props} me={session.user.id} />}
          {tab === "Your account" && <AccountPanel {...props} email={session.user.email} role={session.role} />}
          <div className="space-y-4" key={version}>
            {tab === "Team" && (
              <>
                <p>
                  A member shows on the Home, About and Join pages when Active, Member agrees to public display and
                  Publish on website are all ticked.
                </p>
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
