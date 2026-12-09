import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarClock,
  CalendarRange,
  ClipboardList,
  Plus,
  RefreshCw,
  Repeat,
  Search,
  XCircle,
} from "lucide-react";
import { requireRole } from "@/lib/session";
import {
  activePlans,
  activeStudentOptions,
  getEnrollment,
  listEnrollments,
} from "@/lib/data";
import { addDaysISO, formatBR, todayISO, weekdayShort } from "@/lib/date";
import { brl } from "@/lib/format";
import {
  cancelEnrollmentAction,
  createEnrollmentAction,
  renewEnrollmentAction,
} from "@/lib/actions";
import { Flash } from "@/components/flash";
import { ConfirmSubmit } from "@/components/confirm-submit";
import {
  Avatar,
  btnDanger,
  btnGhost,
  btnPrimary,
  btnSecondary,
  cardClass,
  EmptyState,
  Field,
  inputClass,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Matrículas — FitControl",
};

type StatusFilter = "todas" | "ativa" | "vencida" | "cancelada";

const FILTERS: Array<{ key: StatusFilter; label: string }> = [
  { key: "todas", label: "Todas" },
  { key: "ativa", label: "Ativas" },
  { key: "vencida", label: "Vencidas" },
  { key: "cancelada", label: "Canceladas" },
];

export default async function MatriculasPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    q?: string;
    renovar?: string;
    erro?: string;
    ok?: string;
  }>;
}) {
  await requireRole(["admin", "reception"]);
  const params = await searchParams;
  const today = todayISO();
  const all = listEnrollments();
  const filter = (params.status ?? "todas") as StatusFilter;
  const search = (params.q ?? "").toLowerCase().trim();

  const filtered = all.filter((row) => {
    const byStatus = filter === "todas" || row.status === filter;
    const bySearch =
      !search ||
      row.studentName.toLowerCase().includes(search) ||
      row.planName.toLowerCase().includes(search);
    return byStatus && bySearch;
  });

  const students = activeStudentOptions();
  const plans = activePlans();
  const renewal = params.renovar ? getEnrollment(Number(params.renovar)) : null;
  const counts = {
    todas: all.length,
    ativa: all.filter((row) => row.status === "ativa").length,
    vencida: all.filter((row) => row.status === "vencida").length,
    cancelada: all.filter((row) => row.status === "cancelada").length,
  };

  return (
    <div>
      <PageHeader
        title="Matrículas"
        subtitle="Vincule alunos a planos, renove vigências e mantenha o histórico."
      >
        <Link href="#nova-matricula" className={btnPrimary}>
          <Plus className="size-4" />
          Nova matrícula
        </Link>
      </PageHeader>

      <Flash erro={params.erro} ok={params.ok} />

      <div className="grid gap-4 xl:grid-cols-[1.6fr_minmax(340px,1fr)]">
        <section className={cn(cardClass, "min-w-0 p-4 sm:p-5")}>
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {FILTERS.map((item) => {
              const active = filter === item.key;
              return (
                <Link
                  key={item.key}
                  href={`/matriculas?status=${item.key}${search ? `&q=${encodeURIComponent(search)}` : ""}`}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11px] font-semibold transition",
                    active
                      ? "bg-sidebar text-white"
                      : "bg-[#f1f4fb] text-muted hover:text-ink",
                  )}
                >
                  {item.label} ({counts[item.key]})
                </Link>
              );
            })}
          </div>

          <form className="mb-4 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#98a2b3]" />
              <input
                type="search"
                name="q"
                defaultValue={params.q ?? ""}
                placeholder="Buscar por aluno ou plano..."
                className={`${inputClass} pl-10`}
              />
            </div>
            <input type="hidden" name="status" value={filter} />
            <button type="submit" className={btnSecondary}>
              Buscar
            </button>
          </form>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="size-6" />}
              title="Nenhuma matrícula encontrada"
              description="Ajuste os filtros ou crie uma nova matrícula."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[660px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line text-[10px] tracking-[0.08em] text-[#8492ad] uppercase">
                    <th className="py-2 pr-3 font-semibold">Aluno</th>
                    <th className="px-3 py-2 font-semibold">Plano</th>
                    <th className="px-3 py-2 font-semibold">Vigência</th>
                    <th className="px-3 py-2 font-semibold">Situação</th>
                    <th className="py-2 pl-3 text-right font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((row) => {
                    const expiringSoon =
                      row.status === "ativa" &&
                      row.endDate <= addDaysISO(today, 7);
                    return (
                      <tr key={row.id} className="text-[13px]">
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={row.studentName} size="sm" />
                            <div className="min-w-0">
                              <Link
                                href={`/alunos/${row.studentId}`}
                                className="block truncate font-semibold text-ink hover:text-primary"
                              >
                                {row.studentName}
                              </Link>
                              <span className="text-[10px] text-muted">
                                matrícula #{row.id}
                                {row.renewalOf ? " · renovação" : ""}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <p className="text-[12px] font-medium text-[#3c4a6b]">
                            {row.planName}
                          </p>
                          <p className="text-[10px] text-muted">{brl(row.priceCents)}</p>
                        </td>
                        <td className="px-3 py-3">
                          <p className="text-[12px] text-[#3c4a6b]">
                            {formatBR(row.startDate)}
                          </p>
                          <p
                            className={cn(
                              "text-[10px]",
                              expiringSoon ? "font-semibold text-warning" : "text-muted",
                            )}
                          >
                            até {formatBR(row.endDate)}
                            {expiringSoon && " · vence em breve"}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <StatusBadge status={row.status} />
                          <p className="mt-1 text-[9px] text-muted">
                            {row.durationDays} dias
                          </p>
                        </td>
                        <td className="py-3 pl-3">
                          <div className="flex items-center justify-end gap-1">
                            {row.storedStatus === "active" && row.status !== "cancelada" && (
                              <Link
                                href={`/matriculas?renovar=${row.id}#renovacao`}
                                className={btnGhost}
                                title="Renovar matrícula"
                                aria-label={`Renovar matrícula de ${row.studentName}`}
                              >
                                <RefreshCw className="size-3.5" />
                                <span className="sr-only">Renovar</span>
                              </Link>
                            )}
                            {row.status !== "cancelada" && (
                              <form action={cancelEnrollmentAction}>
                                <input type="hidden" name="id" value={row.id} />
                                <ConfirmSubmit
                                  message={`Cancelar a matrícula de ${row.studentName}? O histórico será preservado.`}
                                  className={btnDanger}
                                  title="Cancelar matrícula"
                                >
                                  <XCircle className="size-3.5" />
                                  <span className="sr-only">Cancelar</span>
                                </ConfirmSubmit>
                              </form>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
            <ClipboardList className="size-3.5" />
            {filtered.length} matrícula{filtered.length === 1 ? "" : "s"} · situação
            calculada pela data de término (ativa, vencida ou cancelada).
          </p>
        </section>

        <div className="flex flex-col gap-4">
          {renewal && renewal.storedStatus === "active" && (
            <section
              id="renovacao"
              className={cn(cardClass, "border-primary/30 p-5 ring-2 ring-primary/15")}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
                    <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary">
                      <Repeat className="size-4" />
                    </span>
                    Renovar matrícula
                  </h2>
                  <p className="mt-1 text-[11px] text-muted">
                    {renewal.studentName} · {renewal.planName} até{" "}
                    {formatBR(renewal.endDate)}
                  </p>
                </div>
                <Link
                  href="/matriculas"
                  className="grid size-7 place-items-center rounded-lg border border-line text-muted hover:bg-[#f3f6fd]"
                  aria-label="Fechar renovação"
                >
                  <XCircle className="size-3.5" />
                </Link>
              </div>

              <form action={renewEnrollmentAction} className="mt-4 space-y-3">
                <input type="hidden" name="enrollmentId" value={renewal.id} />
                <Field label="Novo plano">
                  <select name="planId" defaultValue={renewal.planId} className={inputClass}>
                    {plans.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.name} · {plan.durationDays} dias · {brl(plan.priceCents)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  label="Início da nova vigência"
                  hint="RN03: a renovação exige um novo período definido."
                >
                  <input
                    type="date"
                    name="startDate"
                    required
                    defaultValue={today}
                    className={inputClass}
                  />
                </Field>
                <button type="submit" className={`${btnPrimary} w-full`}>
                  <RefreshCw className="size-4" />
                  Confirmar renovação
                </button>
              </form>
            </section>
          )}

          <section id="nova-matricula" className={cn(cardClass, "p-5")}>
            <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
              <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary">
                <Plus className="size-4" />
              </span>
              Nova matrícula
            </h2>
            <p className="mt-1 text-[11px] text-muted">
              Cada matrícula pertence a um único aluno e a um plano (RN01).
            </p>

            <form action={createEnrollmentAction} className="mt-4 space-y-3">
              <Field label="Aluno">
                <select name="studentId" required defaultValue="" className={inputClass}>
                  <option value="" disabled>
                    Selecione o aluno...
                  </option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Plano">
                <select name="planId" required defaultValue="" className={inputClass}>
                  <option value="" disabled>
                    Selecione o plano...
                  </option>
                  {plans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name} · {plan.durationDays} dias · {brl(plan.priceCents)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                label="Data de início"
                hint="A data de término é calculada pela duração do plano."
              >
                <input
                  type="date"
                  name="startDate"
                  required
                  defaultValue={today}
                  className={inputClass}
                />
              </Field>
              <button type="submit" className={`${btnPrimary} w-full`}>
                <Plus className="size-4" />
                Criar matrícula
              </button>
            </form>

            <div className="mt-4 space-y-2 rounded-xl bg-[#f8faff] p-3 text-[10px] leading-relaxed text-muted">
              <p className="flex items-start gap-1.5">
                <CalendarRange className="mt-0.5 size-3.5 shrink-0" />
                A situação é exibida como ativa, vencida ou cancelada na consulta
                (RN02).
              </p>
              <p className="flex items-start gap-1.5">
                <CalendarClock className="mt-0.5 size-3.5 shrink-0" />
                Renovar exige um novo período de vigência (RN03).
              </p>
            </div>
          </section>

          <p className="px-1 text-[10px] leading-relaxed text-muted">
            Última atualização: {weekdayShort(today)}, {formatBR(today)}.
          </p>
        </div>
      </div>
    </div>
  );
}
