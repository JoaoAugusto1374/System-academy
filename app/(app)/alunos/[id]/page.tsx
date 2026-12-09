import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  Mail,
  Pencil,
  Phone,
  RefreshCw,
  Repeat,
  UserRound,
} from "lucide-react";
import { requireRole } from "@/lib/session";
import {
  getStudent,
  listAttendance,
  listStudentEnrollments,
  studentFrequencySummary,
} from "@/lib/data";
import {
  addDaysISO,
  daysUntil,
  formatBR,
  todayISO,
  weekdayShort,
} from "@/lib/date";
import { brl } from "@/lib/format";
import { Flash } from "@/components/flash";
import {
  Avatar,
  btnSecondary,
  cardClass,
  EmptyState,
  inputClass,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Perfil do aluno — FitControl",
};

function validDate(value: string | undefined) {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export default async function StudentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ de?: string; ate?: string; erro?: string; ok?: string }>;
}) {
  const session = await requireRole(["admin", "reception", "instructor"]);
  const { id } = await params;
  const query = await searchParams;
  const student = getStudent(Number(id));
  if (!student) notFound();

  const today = todayISO();
  const from = validDate(query.de) ? (query.de as string) : addDaysISO(today, -30);
  const to = validDate(query.ate) ? (query.ate as string) : today;
  const attendance = listAttendance({
    from,
    to,
    studentId: student.id,
  });
  const summary = studentFrequencySummary(student.id, from, to);
  const enrollments = listStudentEnrollments(student.id);
  const current = enrollments[0] ?? null;
  const canManage = session.role !== "instructor";
  const remaining = current?.status === "ativa" ? daysUntil(current.endDate, today) : null;

  return (
    <div>
      <div className="mb-4">
        <Link
          href="/alunos"
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted hover:text-ink"
        >
          <ArrowLeft className="size-3.5" />
          Voltar para alunos
        </Link>
      </div>

      <PageHeader title={student.name} subtitle="Perfil, matrícula e histórico de frequência.">
        {canManage && (
          <>
            <Link href={`/alunos?editar=${student.id}#form-aluno`} className={btnSecondary}>
              <Pencil className="size-4" />
              Editar cadastro
            </Link>
            {current && (
              <Link
                href={`/matriculas?renovar=${current.id}#renovacao`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                <RefreshCw className="size-4" />
                Renovar matrícula
              </Link>
            )}
          </>
        )}
      </PageHeader>

      <Flash erro={query.erro} ok={query.ok} />

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <section className={cn(cardClass, "p-5 sm:p-6")}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar name={student.name} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-ink">{student.name}</h2>
                <StatusBadge status={student.status} />
                {student.active === 0 && (
                  <span className="rounded-full bg-[#eef1f8] px-2.5 py-1 text-[10px] font-semibold text-muted">
                    Cadastro inativo
                  </span>
                )}
              </div>
              <p className="mt-1 text-[12px] text-muted">
                CPF {student.cpf} · Aluno desde {formatBR(student.joinedAt)}
              </p>
            </div>
            <div className="flex gap-2 sm:flex-col">
              <span className="rounded-xl bg-[#f8faff] px-3 py-2 text-center">
                <span className="block text-lg font-semibold text-ink">{student.visits}</span>
                <span className="text-[9px] font-semibold tracking-wide text-muted uppercase">
                  check-ins
                </span>
              </span>
            </div>
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 rounded-xl border border-line bg-[#fbfcff] px-3 py-2.5">
              <Phone className="size-4 text-[#8492ad]" />
              <div>
                <p className="text-[9px] font-semibold tracking-wide text-muted uppercase">
                  Telefone
                </p>
                <p className="text-[12px] font-medium text-[#3c4a6b]">{student.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-line bg-[#fbfcff] px-3 py-2.5">
              <Mail className="size-4 text-[#8492ad]" />
              <div className="min-w-0">
                <p className="text-[9px] font-semibold tracking-wide text-muted uppercase">
                  E-mail
                </p>
                <p className="truncate text-[12px] font-medium text-[#3c4a6b]">
                  {student.email ?? "Não informado"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-line bg-[#fbfcff] px-3 py-2.5">
              <CalendarDays className="size-4 text-[#8492ad]" />
              <div>
                <p className="text-[9px] font-semibold tracking-wide text-muted uppercase">
                  Nascimento
                </p>
                <p className="text-[12px] font-medium text-[#3c4a6b]">
                  {formatBR(student.birthDate)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-line bg-[#fbfcff] px-3 py-2.5">
              <UserRound className="size-4 text-[#8492ad]" />
              <div>
                <p className="text-[9px] font-semibold tracking-wide text-muted uppercase">
                  Último check-in
                </p>
                <p className="text-[12px] font-medium text-[#3c4a6b]">
                  {formatBR(student.lastVisit)}
                </p>
              </div>
            </div>
          </div>

          {student.notes && (
            <div className="mt-4 rounded-xl border border-dashed border-[#d5deee] bg-[#f8faff] px-3.5 py-3">
              <p className="text-[9px] font-semibold tracking-wide text-muted uppercase">
                Observações
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#3c4a6b]">
                {student.notes}
              </p>
            </div>
          )}
        </section>

        <section className={cn(cardClass, "p-5 sm:p-6")}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">Matrícula atual</h2>
            {current && <StatusBadge status={current.status} />}
          </div>

          {current ? (
            <div>
              <div className="rounded-2xl bg-sidebar p-4 text-white">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-white/40 uppercase">
                  Plano contratado
                </p>
                <div className="mt-1 flex items-end justify-between gap-3">
                  <p className="text-2xl font-semibold">{current.planName}</p>
                  <p className="text-sm font-medium text-white/70">
                    {brl(current.priceCents)}
                  </p>
                </div>
                <p className="mt-1 text-[11px] text-white/45">
                  {current.durationDays} dias de vigência
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px]">
                  <span className="text-white/55">
                    {formatBR(current.startDate)} → {formatBR(current.endDate)}
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 font-semibold text-white/80">
                    {remaining === null
                      ? "Expirada"
                      : remaining >= 0
                        ? `${remaining} dia${remaining === 1 ? "" : "s"} restante${remaining === 1 ? "" : "s"}`
                        : `venceu há ${Math.abs(remaining)} dia(s)`}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-muted">
                Situação calculada automaticamente a partir do período de vigência
                (RN02). Renovações geram um novo registro e preservam o histórico.
              </p>
            </div>
          ) : (
            <EmptyState
              icon={<Repeat className="size-6" />}
              title="Aluno sem matrícula"
              description="Crie uma matrícula para vincular este aluno a um plano."
            />
          )}
        </section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <section className={cn(cardClass, "min-w-0 p-5 sm:p-6")}>
          <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink">Frequência</h2>
              <p className="mt-0.5 text-[11px] text-muted">
                {summary.total} registro{summary.total === 1 ? "" : "s"} entre{" "}
                {formatBR(from)} e {formatBR(to)} · último em {formatBR(summary.lastVisit)}
              </p>
            </div>
          </div>

          <form className="mb-3 flex flex-wrap items-end gap-2 rounded-xl border border-line bg-[#f8faff] p-3">
            <label className="flex-1">
              <span className="mb-1 block text-[10px] font-semibold text-muted uppercase">
                De
              </span>
              <input type="date" name="de" defaultValue={from} className={inputClass} />
            </label>
            <label className="flex-1">
              <span className="mb-1 block text-[10px] font-semibold text-muted uppercase">
                Até
              </span>
              <input type="date" name="ate" defaultValue={to} className={inputClass} />
            </label>
            <button type="submit" className={btnSecondary}>
              Filtrar
            </button>
          </form>

          {attendance.length === 0 ? (
            <EmptyState
              icon={<CalendarCheck className="size-6" />}
              title="Sem registros no período"
              description="Ajuste o intervalo de datas para consultar outro período."
            />
          ) : (
            <div className="max-h-[360px] overflow-auto rounded-xl border border-line">
              <table className="w-full min-w-[420px] border-collapse text-left">
                <thead className="sticky top-0 bg-[#f8faff]">
                  <tr className="border-b border-line text-[10px] tracking-[0.08em] text-[#8492ad] uppercase">
                    <th className="px-3 py-2 font-semibold">Data</th>
                    <th className="px-3 py-2 font-semibold">Dia</th>
                    <th className="px-3 py-2 font-semibold">Horário</th>
                    <th className="px-3 py-2 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {attendance.map((row) => (
                    <tr key={row.id} className="text-[12px]">
                      <td className="px-3 py-2 font-medium text-[#3c4a6b]">
                        {formatBR(row.date)}
                      </td>
                      <td className="px-3 py-2 text-muted">{weekdayShort(row.date)}</td>
                      <td className="px-3 py-2 text-[#3c4a6b]">{row.time}</td>
                      <td className="px-3 py-2 text-right">
                        <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[9px] font-semibold text-success">
                          Presente
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={cn(cardClass, "min-w-0 p-5 sm:p-6")}>
          <h2 className="mb-3 text-base font-semibold text-ink">Histórico de matrículas</h2>
          {enrollments.length === 0 ? (
            <EmptyState title="Nenhuma matrícula registrada" />
          ) : (
            <ol className="space-y-2">
              {enrollments.map((row) => (
                <li
                  key={row.id}
                  className="rounded-xl border border-line bg-[#fbfcff] px-3.5 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[12px] font-semibold text-ink">{row.planName}</p>
                    <StatusBadge status={row.status} />
                  </div>
                  <p className="mt-0.5 text-[10px] text-muted">
                    {formatBR(row.startDate)} → {formatBR(row.endDate)} ·{" "}
                    {brl(row.priceCents)}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    {row.renewalOf && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-1.5 py-0.5 text-[9px] font-semibold text-primary-dark">
                        <Repeat className="size-2.5" /> renovação
                      </span>
                    )}
                    {canManage && row.id === current?.id && (
                      <Link
                        href={`/matriculas?renovar=${row.id}#renovacao`}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary hover:text-primary-dark"
                      >
                        <RefreshCw className="size-3" /> renovar
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
