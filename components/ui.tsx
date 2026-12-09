import type { ReactNode } from "react";
import type { EffectiveStatus, Role } from "@/lib/types";
import { avatarTone, initials, roleLabel, statusMeta } from "@/lib/format";
import { cn } from "@/lib/cn";

export const cardClass =
  "rounded-[22px] border border-line bg-surface shadow-[0_18px_45px_-38px_rgba(11,23,57,0.55)]";

export const inputClass =
  "h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink outline-none transition placeholder:text-[#98a2b3] focus:border-primary focus:ring-4 focus:ring-primary/10";

export const labelClass = "mb-1.5 block text-xs font-semibold text-[#3c4a6b]";

export const btnPrimary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-[0_12px_24px_-16px_rgba(37,99,235,0.9)] transition hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60";

export const btnSecondary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-[#c9d4ea] hover:bg-[#f7f9ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export const btnGhost =
  "inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:bg-[#eff3fb] hover:text-ink";

export const btnDanger =
  "inline-flex items-center justify-center gap-1.5 rounded-lg bg-danger-soft px-2.5 py-1.5 text-xs font-semibold text-danger transition hover:bg-[#fbdcdc]";

export function Avatar({
  name,
  size = "md",
}: {
  name: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "size-8 text-[11px]",
    md: "size-10 text-xs",
    lg: "size-14 text-base",
  };
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-semibold",
        sizes[size],
        avatarTone(name),
      )}
    >
      {initials(name)}
    </span>
  );
}

export function StatusBadge({ status }: { status: EffectiveStatus }) {
  const meta = statusMeta(status);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        meta.className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span className="inline-flex items-center rounded-full bg-[#eef1f8] px-2.5 py-1 text-[11px] font-semibold text-muted">
      {roleLabel(role)}
    </span>
  );
}

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#d5deee] bg-[#f8faff] px-6 py-12 text-center">
      {icon && <div className="text-[#9aa8c2]">{icon}</div>}
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description && (
        <p className="max-w-sm text-xs leading-relaxed text-muted">{description}</p>
      )}
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted">{hint}</span>}
    </label>
  );
}
