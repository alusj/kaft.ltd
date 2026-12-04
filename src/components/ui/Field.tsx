import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const control =
  "block w-full rounded-[4px] border bg-white px-3.5 py-2.5 text-[0.95rem] text-ink placeholder:text-muted/70 transition-colors focus:outline-none focus:ring-2 focus:ring-electric/30 focus:border-electric";

interface BaseProps {
  label: string;
  name: string;
  value: string;
  onChange: (name: string, value: string) => void;
  error?: string;
  required?: boolean;
  hint?: ReactNode;
  className?: string;
}

function FieldShell({
  id,
  label,
  required,
  error,
  hint,
  className,
  children,
}: Pick<BaseProps, "label" | "required" | "error" | "hint" | "className"> & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required && <span className="ml-0.5 text-electric" aria-hidden="true">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[0.8rem] text-red-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[0.8rem] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField({
  type = "text",
  autoComplete,
  placeholder,
  ...props
}: BaseProps & { type?: string; autoComplete?: string; placeholder?: string }) {
  const id = useId();
  return (
    <FieldShell id={id} {...props}>
      <input
        id={id}
        name={props.name}
        type={type}
        value={props.value}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={props.required}
        aria-invalid={!!props.error}
        aria-describedby={props.error ? `${id}-error` : props.hint ? `${id}-hint` : undefined}
        onChange={(e) => props.onChange(props.name, e.target.value)}
        className={cn(control, props.error ? "border-red-400" : "border-line")}
      />
    </FieldShell>
  );
}

export function TextAreaField({ rows = 5, placeholder, ...props }: BaseProps & { rows?: number; placeholder?: string }) {
  const id = useId();
  return (
    <FieldShell id={id} {...props}>
      <textarea
        id={id}
        name={props.name}
        rows={rows}
        value={props.value}
        placeholder={placeholder}
        required={props.required}
        aria-invalid={!!props.error}
        aria-describedby={props.error ? `${id}-error` : props.hint ? `${id}-hint` : undefined}
        onChange={(e) => props.onChange(props.name, e.target.value)}
        className={cn(control, "resize-y", props.error ? "border-red-400" : "border-line")}
      />
    </FieldShell>
  );
}

export function SelectField({
  options,
  placeholder = "Select an option",
  ...props
}: BaseProps & { options: { value: string; label: string }[]; placeholder?: string }) {
  const id = useId();
  return (
    <FieldShell id={id} {...props}>
      <select
        id={id}
        name={props.name}
        value={props.value}
        required={props.required}
        aria-invalid={!!props.error}
        aria-describedby={props.error ? `${id}-error` : undefined}
        onChange={(e) => props.onChange(props.name, e.target.value)}
        className={cn(control, "appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-10", props.error ? "border-red-400" : "border-line")}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236b7a90' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
