// Loads VITE_* values the same way Vite does (later files win; real env vars win over files).
import { existsSync, readFileSync } from "node:fs";

export function readEnv(mode = "production") {
  const env = {};
  for (const file of [".env", `.env.${mode}`, ".env.local", `.env.${mode}.local`]) {
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  for (const [k, v] of Object.entries(process.env)) if (k.startsWith("VITE_") && v) env[k] = v;
  return env;
}
