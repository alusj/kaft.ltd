import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { request } from "@/services/community";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/services/api";
import type { PanelProps } from "./ContentEditor";

interface Admin {
  user_id: string;
  email: string;
  role: "owner" | "editor";
}
const panel = "space-y-4 rounded-md border border-line bg-white p-6";
const roles = [
  { value: "editor", label: "Editor: edits the website" },
  { value: "owner", label: "Owner: edits the website and manages admins" },
];

async function createAccount(token: string, email: string, password: string, role: string) {
  const response = await fetch(`${SUPABASE_URL}/functions/v1/admin-create-account`, {
    method: "POST",
    signal: AbortSignal.timeout(20000),
    headers: { apikey: SUPABASE_ANON_KEY!, Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, role }),
  }).catch(() => null);
  if (!response || response.status === 404)
    throw Error(
      "Creating accounts isn’t set up yet. Deploy the admin-create-account function in Supabase, or create the account under Authentication > Users and add the email here again.",
    );
  if (response.ok) return;
  const { error } = (await response.json().catch(() => ({}))) as { error?: string };
  const reasons: Record<string, string> = {
      exists: "An account with this email already exists. Add the email again.",
      password: "Use a temporary password of 10 to 72 characters.",
      email: "Check the email address.",
      owner_only: "Only an owner can add admins.",
      sign_in: "Please sign in again.",
  };
  throw Error(reasons[error ?? ""] ?? "The account couldn’t be created. Try again.");
}

export function AdminsPanel({ token, run, busy, notify, me }: PanelProps & { me: string }) {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [pending, setPending] = useState<{ email: string; role: string } | null>(null);
  const load = useCallback(async () => {
    setAdmins(await request<Admin[]>("rest/v1/rpc/admin_list", await token(), "POST", {}));
  }, [token]);
  useEffect(() => {
    load().catch((e) => notify(e instanceof Error ? e.message : "Check your connection."));
  }, [load, notify]);

  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email")).trim().toLowerCase();
    const role = String(data.get("role"));
    run(async () => {
      const result = await request<string>("rest/v1/rpc/admin_save", await token(), "POST", {
        p_email: email,
        p_role: role,
      });
      if (result === "no_account") {
        setPending({ email, role });
        notify(`${email} has no KAFT account yet. Set a temporary password below to create one.`);
        return;
      }
      setPending(null);
      await load();
      notify(`${email} is now an ${role}. They can sign in at this page.`);
    });
  }
  function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    if (!pending) return;
    run(async () => {
      await createAccount(await token(), pending.email, password, pending.role);
      await load();
      notify(
        `Account created for ${pending.email}. Share the temporary password with them privately, and ask them to change it under Your account.`,
      );
      setPending(null);
    });
  }
  function change(a: Admin, role: string) {
    run(async () => {
      await request("rest/v1/rpc/admin_save", await token(), "POST", { p_email: a.email, p_role: role });
      await load();
      notify(`${a.email} is now an ${role}.`);
    });
  }
  function remove(a: Admin) {
    if (!window.confirm(`Remove admin access for ${a.email}? Their sign-in account stays, but they can’t edit the website.`))
      return;
    run(async () => {
      await request("rest/v1/rpc/admin_remove", await token(), "POST", { p_user_id: a.user_id });
      await load();
      notify(`${a.email} no longer has admin access.`);
    });
  }

  return (
    <div className="space-y-4">
      <p>Owners can add, change and remove admins. Editors can edit everything on the website except this list.</p>
      <form onSubmit={add} className={panel + " grid gap-4 sm:grid-cols-2"}>
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <label>
          Role
          <select name="role" defaultValue="editor">
            {roles.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
        <div className="sm:col-span-2">
          <Button disabled={busy}>Add admin</Button>
        </div>
      </form>
      {pending && (
        <form onSubmit={create} className={panel}>
          <p className="font-semibold">Create an account for {pending.email}</p>
          <label>
            Temporary password
            <input name="password" type="text" minLength={10} maxLength={72} required autoComplete="off" />
          </label>
          <div className="flex flex-wrap gap-3">
            <Button disabled={busy}>Create account and add</Button>
            <Button type="button" variant="ghost" onClick={() => setPending(null)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
      {admins.map((a) => (
        <div key={a.user_id} className={panel + " flex flex-wrap items-center justify-between gap-4"}>
          <p className="font-semibold [overflow-wrap:anywhere]">
            {a.email}
            {a.user_id === me && " (you)"}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label={"Role for " + a.email}
              value={a.role}
              disabled={busy}
              onChange={(e) => change(a, e.target.value)}
            >
              <option value="editor">Editor</option>
              <option value="owner">Owner</option>
            </select>
            <Button variant="ghost" disabled={busy} onClick={() => remove(a)}>
              Remove
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
