import { AlertTriangle, CheckCircle2 } from "lucide-react";

export function Flash({
  ok,
  erro,
}: {
  ok?: string | string[];
  erro?: string | string[];
}) {
  const success = Array.isArray(ok) ? ok[0] : ok;
  const error = Array.isArray(erro) ? erro[0] : erro;

  if (!success && !error) return null;

  if (error) {
    return (
      <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#f3d6d3] bg-danger-soft px-4 py-3 text-sm text-danger">
        <AlertTriangle className="mt-0.5 size-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#c8ecdf] bg-success-soft px-4 py-3 text-sm text-success">
      <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
      <span>{success}</span>
    </div>
  );
}
