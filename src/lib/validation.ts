export type Rule = (value: string) => string | null;

export const required = (label: string): Rule => (v) => (v.trim() ? null : `${label} is required.`);

export const email: Rule = (v) =>
  !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : "Enter a valid email address.";

export const phone: Rule = (v) =>
  !v.trim() || /^\+?[\d\s()-]{7,20}$/.test(v.trim()) ? null : "Enter a valid phone number.";

export const minLength = (n: number, label: string): Rule => (v) =>
  !v.trim() || v.trim().length >= n ? null : `${label} should be at least ${n} characters.`;

export const maxLength = (n: number, label: string): Rule => (v) =>
  v.length <= n ? null : `${label} should be at most ${n} characters.`;

export function validate<T extends string>(values: Record<T, string>, rules: Partial<Record<T, Rule[]>>) {
  const errors: Partial<Record<T, string>> = {};
  for (const key of Object.keys(rules) as T[]) {
    for (const rule of rules[key] ?? []) {
      const message = rule(values[key] ?? "");
      if (message) {
        errors[key] = message;
        break;
      }
    }
  }
  return errors;
}
