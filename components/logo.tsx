import { Dumbbell } from "lucide-react";
import { cn } from "@/lib/cn";

export function Logo({
  dark = false,
  compact = false,
}: {
  dark?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary text-white shadow-[0_10px_20px_-10px_rgba(37,99,235,0.9)]">
        <Dumbbell className="size-5" strokeWidth={2.4} />
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span
          className={cn(
            "text-[17px] font-semibold tracking-tight",
            dark ? "text-white" : "text-ink",
          )}
        >
          FitControl
        </span>
        {!compact && (
          <span
            className={cn(
              "truncate text-[11px]",
              dark ? "text-white/45" : "text-muted",
            )}
          >
            IFCE Campus Tauá · Gestão de Academia
          </span>
        )}
      </span>
    </div>
  );
}
