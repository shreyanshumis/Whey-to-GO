import type { InputHTMLAttributes } from "react";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "id"> & {
  error?: string;
  fieldName: string;
  label: string;
};

export function TextField({ error, fieldName, label, ...props }: TextFieldProps) {
  return (
    <div>
      <label className="text-sm font-black text-[var(--ink)]" htmlFor={fieldName}>
        {label}
      </label>
      <input
        id={fieldName}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldName}-error` : undefined}
        className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-white px-4 text-base text-[var(--ink)] outline-none transition focus:border-[var(--lime)] focus:ring-4 focus:ring-[var(--soft-lime)]"
        {...props}
      />
      {error ? (
        <p id={`${fieldName}-error`} className="mt-2 text-sm font-bold text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
