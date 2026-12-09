import type { Metadata } from "next";
import {
  CalendarCheck,
  CalendarDays,
  Clock,
  CreditCard,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { requireRole } from "@/lib/session";
import {
  currentEnrollment,
  getStudent,
  listAttendance,
  studentFrequencySummary,
} from "@/lib/data";
import {
  addDaysISO,
  daysUntil,
  formatBR,
  lastNDays,
  todayISO,
  weekdayShort,
} from "@/lib/date";
import { brl } from "@/lib/format";
import { WeeklyChart } from "@/components/weekly-chart";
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
  title: "Minha Área — FitControl",
};

function validDate(value: string | undefined) {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export default async function MinhaAreaPage({
  searchParams,
}: {
  searchParams: Promise<{ de?: string; ate?: string }>;
}) {
  const session = await requireRole(["student"]);
  const params = await searchParams;
  const student = session.studentId ? getStudent(session.studentId) : null;

  if (!student) {
    return (
      <div>
        <PageHeader title="Minha Área" />
        <EmptyState
          title="Acesso sem aluno vinculado"
          description="Solicite ao administrador que vincule este acesso a um cadastro de aluno."
        />
      </div>
    );
  }

  const today = todayISO();
  const from = validDate(params.de) ? (params.de as string) : addDaysISO(today, -30);
  const to = validDate(params.ate) ? (params.ate as string) : today;
  const attendance = listAttendance({ from, to, studentId: student.id });
  const summary = studentFrequencySummary(student.id, from, to);
  const enrollment = currentEnrollment(student.id);
  const remaining = enrollment ? daysUntil(enrollment.endDate, today) : null;

  const weekRows = listAttendance({
    from: addDaysISO(today, -6),
    to: today,
    studentId: student.id,
  });
  const counts = new Map<string, number>();
  weekRows.forEach((row) => counts.set(row.date, (counts.get(row.date) ?? 0) + 1));
  const weekly = lastNDays(7, today).map((date) => ({
    date,
    label: weekdayShort(date),
    count: counts.get(date) ?? 0,
  }));

  const notice =
    !enrollment
      ? { tone: "warning", text: "Você ainda não possui uma matrícula ativa." }
      : enrollment.status === "cancelada"
        ? { tone: "danger", text: "Sua matrícula foi cancelada. Procure a recepção." }
        : enrollment.status === "vencida" || (remaining ?? 0) < 0
          ? { tone: "danger", text: "Sua matrícula está vencida. Procure a recepção para renovar." }
          : (remaining ?? 99) <= 7
            ? {
                tone: "warning",
                text: `Sua matrícula vence em ${remaining} dia${remaining === 1 ? "" : "s"}. Programe sua renovação.`,
              }
            : null;

  return (
    <div>
      <PageHeader
        title={`Olá, ${student.name.split(" ")[0]}!`}
        subtitle="Minha Área · plano, situação da matrícula e histórico de frequência."
      />

      {notice && (
        <div
          className={cn(
            "mb-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm",
            notice.tone === "warning"
              ? "border-[#f5e2bd] bg-warning-soft text-warning"
              : "border-[#f3d6d3] bg-danger-soft text-danger",
          )}
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          <span>{notice.text}</span>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <section className="relative overflow-hidden rounded-[22px] bg-sidebar p-5 text-white sm:p-6">
          <div className="pointer-events-none absolute -top-16 -right-10 size-52 rounded-full bg-primary/30 blur-2xl" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-white/35 uppercase">
                Cartão do aluno
              </p>
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={student.name} size="lg" />
                <div>
                  <p className="text-lg font-semibold">{student.name}</p>
                  <p className="text-[11px] text-white/45">CPF {student.cpf}</p>
                </div>
              </div>
            </div>
            {enrollment && <StatusBadge status={enrollment.status} />}
          </div>

          <div className="relative mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-white/[0.06] px-3.5 py-3">
              <p className="text-[9px] font-semibold tracking-wide text-white/35 uppercase">
                Plano
              </p>
              <p className="mt-1 text-sm font-semibold">
                {enrollment?.planName ?? "Sem matrícula"}
              </p>
              {enrollment && (
                <p className="text-[10px] text-white/45">
                  {brl(enrollment.priceCents)} · {enrollment.durationDays} dias
                </p>
              )}
            </div>
            <div className="rounded-xl bg-white/[0.06] px-3.5 py-3">
              <p className="text-[9px] font-semibold tracking-wide text-white/35 uppercase">
                Vigência
              </p>
              <p className="mt-1 text-sm font-semibold">
                {enrollment ? formatBR(enrollment.endDate) : "—"}
              </p>
              <p className="text-[10px] text-white/45">
                {enrollment ? `início em ${formatBR(enrollment.startDate)}` : "sem período"}
              </p>
            </div>
            <div className="rounded-xl bg-white/[0.06] px-3.5 py-3">
              <p className="text-[9px] font-semibold tracking-wide text-white/35 uppercase">
                Situação
              </p>
              <p className="mt-1 text-sm font-semibold">
                {remaining === null
                  ? "—"
                  : remaining >= 0
                    ? `${remaining} dia${remaining === 1 ? "" : "s"} restante${remaining === 1 ? "" : "s"}`
                    : "Vencida"}
              </p>
              <p className="text-[10px] text-white/45">
                atualizado em {formatBR(today)}
              </p>
            </div>
          </div>

          <div className="relative mt-4 flex items-center gap-2 border-t border-white/10 pt-3 text-[10px] text-white/40">
            <CreditCard className="size-3.5" />
            FitControl · IFCE Campus Tauá
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
          <div className={cn(cardClass, "flex items-center gap-3 p-5")}>
            <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary">
              <CalendarCheck className="size-5" />
            </span>
            <div>
              <p className="text-[10px] font-semibold tracking-wide text-muted uppercase">
                Check-ins no período
              </p>
              <p className="text-xl font-semibold text-ink">{summary.total}</p>
            </div>
          </div>
          <div className={cn(cardClass, "flex items-center gap-3 p-5")}>
            <span className="grid size-10 place-items-center rounded-xl bg-[#e6f7f1] text-success">
              <Clock className="size-5" />
            </span>
            <div>
              <p className="text-[10px] font-semibold tracking-wide text-muted uppercase">
                Último check-in
              </p>
              <p className="text-sm font-semibold text-ink">
                {formatBR(summary.lastVisit)}
              </p>
            </div>
          </div>
          <div className={cn(cardClass, "flex items-center gap-3 p-5")}>
            <span className="grid size-10 place-items-center rounded-xl bg-[#f3e8ff] text-[#7e22ce]">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <p className="text-[10px] font-semibold tracking-wide text-muted uppercase">
                Privacidade
              </p>
              <p className="text-[11px] text-muted">Você vê apenas seus dados (RN05)</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <section className={cn(cardClass, "min-w-0 p-5 sm:p-6")}>
          <h2 className="text-base font-semibold text-ink">Meu histórico de frequência</h2>
          <p className="mt-0.5 text-[11px] text-muted">
            Consulte seus check-ins por período (HU07).
          </p>

          <form className="mt-3 mb-3 flex flex-wrap items-end gap-2 rounded-xl border border-line bg-[#f8faff] p-3">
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
              icon={<CalendarDays className="size-6" />}
              title="Sem registros no período"
              description="Ajuste as datas para consultar outro intervalo."
            />
          ) : (
            <div className="max-h-[380px] overflow-auto rounded-xl border border-line">
              <table className="w-full min-w-[380px] border-collapse text-left">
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

        <section className={cn(cardClass, "p-5 sm:p-6")}>
          <WeeklyChart points={weekly} />
          <div className="mt-4 rounded-xl bg-[#f8faff] px-3.5 py-3 text-[10px] leading-relaxed text-muted">
            A frequência é registrada pela recepção no check-in. Cada dia permite
            apenas um registro por aluno (RN04).
          </div>
        </section>
      </div>
    </div>
  );
}
