import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { request } from "@/services/community";
import type { PanelProps } from "./ContentEditor";

export function AccountPanel({ token, run, busy, notify, email, role }: PanelProps & { email?: string; role: string }) {
  function change(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("password"));
    if (password !== data.get("repeat")) return notify("The two passwords don’t match.");
    run(async () => {
      await request("auth/v1/user", await token(), "PUT", { password });
      form.reset();
      notify("Your password is changed.");
    });
  }
  return (
    <form onSubmit={change} className="max-w-lg space-y-4 rounded-md border border-line bg-white p-6">
      <p>
        Signed in as <strong>{email}</strong> ({role}).
      </p>
      <label>
        New password
        <input name="password" type="password" minLength={10} maxLength={72} autoComplete="new-password" required />
      </label>
      <label>
        Repeat new password
        <input name="repeat" type="password" minLength={10} maxLength={72} autoComplete="new-password" required />
      </label>
      <Button disabled={busy}>Change password</Button>
    </form>
  );
}
