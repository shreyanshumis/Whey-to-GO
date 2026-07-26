import { cn } from "@/lib/utils";

type FormStatusProps = {
  details?: string[];
  message: string;
  ok: boolean;
  title?: string;
};

export function FormStatus({ details = [], message, ok, title }: FormStatusProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      className={cn(
        "rounded-2xl border px-4 py-3 text-sm font-bold leading-6",
        ok ? "border-[var(--border)] bg-[var(--soft-lime)] text-[var(--ink)]" : "border-red-200 bg-red-50 text-red-900"
      )}
      role="status"
      aria-live="polite"
    >
      {title ? <p className="font-black">{title}</p> : null}
      <p className={title ? "mt-1" : undefined}>{message}</p>
      {details.length > 0 ? (
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
