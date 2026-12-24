import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { request } from "@/services/community";
import { contentChanged } from "@/services/content";
import { jpeg } from "./images";

type Row = Record<string, unknown>;
export interface Field {
  name: string;
  label: string;
  type?: "text" | "textarea" | "select" | "checkbox" | "number" | "date" | "images" | "image";
  options?: { value: string; label: string }[];
  required?: boolean;
  hint?: string;
}
export interface TableConfig {
  table: string;
  /** Singular name, e.g. "project" */
  noun: string;
  order: string;
  intro: string;
  fields: Field[];
  status: (row: Row) => string;
  /** Fill values the database needs, e.g. a publish date */
  prepare?: (record: Row) => void;
}
export interface PanelProps {
  token: () => Promise<string>;
  run: (action: () => Promise<void>) => void;
  busy: boolean;
  notify: (message: string) => void;
}

const panel = "space-y-4 rounded-md border border-line bg-white p-6";
const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);

export function ContentEditor({ config, token, run, busy, notify }: PanelProps & { config: TableConfig }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [version, reset] = useState(0);
  const load = useCallback(async () => {
    setRows(await request<Row[]>(`rest/v1/${config.table}?select=*&order=${config.order}`, await token()));
    reset((v) => v + 1);
  }, [config, token]);
  useEffect(() => {
    load().catch((e) => notify(e instanceof Error ? e.message : "Check your connection."));
  }, [load, notify]);

  function save(e: FormEvent<HTMLFormElement>, existing?: Row) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    run(async () => {
      const record: Row = {};
      for (const f of config.fields) {
        if (f.name === "slug" && existing) continue;
        if (f.type === "checkbox") record[f.name] = data.has(f.name);
        else if (f.type === "images" || f.type === "image") {
          const before = (existing?.[f.name] as string[] | string | null | undefined) ?? [];
          const list = Array.isArray(before) ? before : before ? [before] : [];
          const kept = data.getAll(f.name + "__keep").map((i) => list[Number(i)]).filter(Boolean);
          const files = (data.getAll(f.name + "__new") as File[]).filter((file) => file.size);
          const added = await Promise.all(files.map((file) => jpeg(file, { max: f.type === "image" ? 1600 : 1400 })));
          const all = [...kept, ...added].slice(0, f.type === "image" ? 1 : 6);
          if (all.join("").length > 2900000) throw Error("These pictures are too large together. Use fewer pictures.");
          record[f.name] = f.type === "image" ? (all[0] ?? null) : all;
        } else {
          const value = String(data.get(f.name) ?? "").trim();
          record[f.name] = f.type === "number" ? (value === "" ? null : Number(value)) : value || (f.required ? "" : null);
        }
      }
      if (!existing) {
        record.slug = slugify(String(record.slug || record.title || ""));
        if (!record.slug) throw Error("Add a title first.");
      }
      config.prepare?.(record);
      const key = await token();
      if (existing)
        await request(`rest/v1/${config.table}?slug=eq.${encodeURIComponent(String(existing.slug))}`, key, "PATCH", record);
      else await request(`rest/v1/${config.table}`, key, "POST", record);
      await load();
      contentChanged();
      notify("Saved. The website shows the change now.");
    });
  }

  function remove(row: Row) {
    if (!window.confirm(`Delete “${row.title}”? This can’t be undone.`)) return;
    run(async () => {
      await request(`rest/v1/${config.table}?slug=eq.${encodeURIComponent(String(row.slug))}`, await token(), "DELETE");
      await load();
      contentChanged();
      notify("Deleted.");
    });
  }

  function field(f: Field, row?: Row) {
    const value = row?.[f.name];
    if (f.type === "checkbox")
      return (
        <label key={f.name}>
          <input type="checkbox" name={f.name} defaultChecked={Boolean(value)} />
          {f.label}
          {f.hint && <span className="block pl-6 text-sm font-normal text-muted">{f.hint}</span>}
        </label>
      );
    if (f.type === "images" || f.type === "image") {
      const list = Array.isArray(value) ? (value as string[]) : value ? [String(value)] : [];
      return (
        <div key={f.name} className="space-y-2 sm:col-span-2">
          <p className="text-[.93rem] font-medium text-ink">{f.label}</p>
          {list.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {list.map((src, i) => (
                <label key={i} className="text-sm">
                  <img src={src} alt="" className="mb-1 h-16 w-24 rounded object-cover" />
                  <input type="checkbox" name={f.name + "__keep"} value={i} defaultChecked />
                  Keep
                </label>
              ))}
            </div>
          )}
          <input
            type="file"
            name={f.name + "__new"}
            accept="image/png,image/jpeg,image/webp"
            multiple={f.type === "images"}
          />
          <p className="text-sm text-muted">
            {f.type === "images" ? "Up to 6 pictures. The first one is shown on the card." : "One picture."}
          </p>
        </div>
      );
    }
    const common = { name: f.name, required: f.required, defaultValue: value == null ? "" : String(value) };
    return (
      <label key={f.name} className={f.type === "textarea" ? "sm:col-span-2" : undefined}>
        {f.label}
        {f.type === "textarea" ? (
          <textarea rows={f.name === "body" ? 10 : 3} {...common} />
        ) : f.type === "select" ? (
          <select {...common}>
            {!f.required && <option value="">—</option>}
            {f.options!.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
            readOnly={f.name === "slug" && !!row}
            pattern={f.name === "slug" ? "[a-z0-9\\-]*" : undefined}
            {...common}
            defaultValue={f.type === "date" && value ? String(value).slice(0, 10) : common.defaultValue}
          />
        )}
        {f.hint && <span className="mt-1 block text-sm font-normal text-muted">{f.hint}</span>}
      </label>
    );
  }

  function item(row?: Row) {
    return (
      <details className={panel} key={row ? String(row.slug) : "add"}>
        <summary className="cursor-pointer font-semibold text-ink">
          {row ? `${row.title} · ${config.status(row)}` : `+ Add ${config.noun}`}
        </summary>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => save(e, row)}>
          {config.fields.map((f) => field(f, row))}
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <Button disabled={busy}>Save {config.noun}</Button>
            {row && (
              <Button type="button" variant="ghost" disabled={busy} onClick={() => remove(row)}>
                Delete
              </Button>
            )}
          </div>
        </form>
      </details>
    );
  }

  return (
    <div className="space-y-4" key={version}>
      <p>{config.intro}</p>
      {item()}
      {rows.map((row) => item(row))}
      {!rows.length && !busy && <p>Nothing here yet.</p>}
    </div>
  );
}
