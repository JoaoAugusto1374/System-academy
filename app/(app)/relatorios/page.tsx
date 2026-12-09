import type { Metadata } from "next";
import {
  CalendarCheck,
  Download,
  FileText,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { requireRole } from "@/lib/session";
import { attendanceRanking, listAttendance, listStudents } from "@/lib/data";
import {
  addDaysISO,
  formatBR,
  todayISO,
  weekdayShort,
} from "@/lib/date";
import { PrintButton } from "@/components/print-button";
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
  title: "Relatórios — FitControl",
};

function validDate(value: string | undefined) {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export default async function RelatoriosPage({
  searchParams,
}: {
  searchParams: Promise<{ de?: string; ate?: string }>;
}) {
  await requireRole(["admin"]);
  const params = await searchParams;
  const today = todayISO();
  const from = validDate(params.de) ? (params.de as string) : addDaysISO(today, -30);
  const to = validDate(params.ate) ? (params.ate as string) : today;

  const students = listStudents();
  const ranking = attendanceRanking(from, to);
  const attendance = listAttendance({ from, to });
  const presentStudents = ranking.filter((row) => Number(row.total) > 0);
  const activeStudents = students.filter((student) => student.status === "ativa");
  const newStudents = students.filter(
    (student) => student.joinedAt >= from && student.joinedAt <= to,
  );

  const planMap = new Map<
    string,
    { active: number; expired: number; cancelled: number; total: number }
  >();
  students.forEach((student) => {
    const plan = student.planName ?? "Sem plano";
    const entry = planMap.get(plan) ?? {
      active: 0,
      expired: 0,
      cancelled: 0,
      total: 0,
    };
    entry.total += 1;
    if (student.status === "ativa") entry.active += 1;
    if (student.status === "vencida") entry.expired += 1;
    if (student.status === "cancelada") entry.cancelled += 1;
    planMap.set(plan, entry);
  });
  const planRows = Array.from(planMap.entries()).sort((a, b) => b[1].total - a[1].total);

  const csvHref = `/relatorios/csv?de=${from}&ate=${to}`;

  return (
    <div>
      <div className="no-print">
        <PageHeader
          title="Relatórios"
          subtitle="Indicadores de alunos matriculados e frequência para apoio à decisão."
        >
          <a href={csvHref} className={btnSecondary}>
            <Download className="size-4" />
            Exportar CSV
          </a>
          <PrintButton />
        </PageHeader>

        <form className="mb-5 flex flex-wrap items-end gap-2 rounded-[22px] border border-line bg-white p-4">
          <label className="min-w-[150px] flex-1">
            <span className="mb-1 block text-[10px] font-semibold text-muted uppercase">
              Período de
            </span>
            <input type="date" name="de" defaultValue={from} className={inputClass} />
          </label>
          <label className="min-w-[150px] flex-1">
            <span className="mb-1 block text-[10px] font-semibold text-muted uppercase">
              Até
            </span>
            <input type="date" name="ate" defaultValue={to} className={inputClass} />
          </label>
          <button type="submit" className={btnSecondary}>
            Atualizar relatório
          </button>
          <span className="ml-auto text-[11px] text-muted">
            Gerado em {formatBR(today)} · {weekdayShort(today)}
          </span>
        </form>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2 xl:grid-cols-5">
        {[
          {
            label: "Alunos cadastrados",
            value: students.length,
            icon: Users,
            tone: "bg-primary-soft text-primary",
          },
          {
            label: "Matrículas ativas",
            value: activeStudents.length,
            icon: UserCheck,
            tone: "bg-[#e6f7f1] text-success",
          },
          {
            label: "Check-ins no período",
            value: attendance.length,
            icon: CalendarCheck,
            tone: "bg-[#f3e8ff] text-[#7e22ce]",
          },
          {
            label: "Alunos com presença",
            value: presentStudents.length,
            icon: TrendingUp,
            tone: "bg-warning-soft text-warning",
          },
          {
            label: "Novos alunos",
            value: newStudents.length,
            icon: FileText,
            tone: "bg-[#e0f2fe] text-[#0369a1]",
          },
        ].map((item) => (
          <div key={item.label} className={cn(cardClass, "p-4")}>
            <span className={cn("grid size-8 place-items-center rounded-lg", item.tone)}>
              <item.icon className="size-4" />
            </span>
            <p className="mt-3 text-[10px] font-semibold tracking-[0.06em] text-[#8492ad] uppercase">
              {item.label}
            </p>
            <p className="mt-1 text-xl font-semibold text-ink">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1.45fr]">
        <section className={cn(cardClass, "min-w-0 p-5")}>
          <h2 className="text-base font-semibold text-ink">
            Alunos por plano e situação
          </h2>
          <p className="mt-0.5 text-[11px] text-muted">
            Distribuição com base na matrícula mais recente de cada aluno.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[340px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line text-[10px] tracking-[0.08em] text-[#8492ad] uppercase">
                  <th className="py-2 pr-2 font-semibold">Plano</th>
                  <th className="px-2 py-2 text-center font-semibold">Ativas</th>
                  <th className="px-2 py-2 text-center font-semibold">Vencidas</th>
                  <th className="px-2 py-2 text-center font-semibold">Cancel.</th>
                  <th className="py-2 pl-2 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {planRows.map(([plan, counts]) => (
                  <tr key={plan} className="text-[12px]">
                    <td className="py-2.5 pr-2 font-semibold text-[#3c4a6b]">{plan}</td>
                    <td className="px-2 py-2.5 text-center text-success">{counts.active}</td>
                    <td className="px-2 py-2.5 text-center text-warning">{counts.expired}</td>
                    <td className="px-2 py-2.5 text-center text-danger">{counts.cancelled}</td>
                    <td className="py-2.5 pl-2 text-right font-semibold">{counts.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 space-y-2">
            {planRows.map(([plan, counts]) => {
              const percent = Math.round((counts.total / Math.max(students.length, 1)) * 100);
              return (
                <div key={plan}>
                  <div className="flex items-center justify-between text-[10px] text-muted">
                    <span className="font-semibold text-[#3c4a6b]">{plan}</span>
                    <span>{percent}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#eef2fa]">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

        </section>

        <section className={cn(cardClass, "min-w-0 p-5")}>
          <h2 className="text-base font-semibold text-ink">
            Frequência por aluno no período
          </h2>
          <p className="mt-0.5 text-[11px] text-muted">
            {formatBR(from)} a {formatBR(to)} · {attendance.length} check-ins.
          </p>
          {ranking.length === 0 ? (
            <EmptyState title="Sem dados de frequência" />
          ) : (
            <div className="mt-4 max-h-[520px] overflow-auto">
              <table className="w-full min-w-[440px] border-collapse text-left">
                <thead className="sticky top-0 bg-white">
                  <tr className="border-b border-line text-[10px] tracking-[0.08em] text-[#8492ad] uppercase">
                    <th className="py-2 pr-2 font-semibold">Aluno</th>
                    <th className="px-2 py-2 font-semibold">Plano</th>
                    <th className="px-2 py-2 font-semibold">Situação</th>
                    <th className="px-2 py-2 text-center font-semibold">Check-ins</th>
                    <th className="py-2 pl-2 text-right font-semibold">Último</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {ranking.map((row) => (
                    <tr key={row.id} className="text-[12px]">
                      <td className="py-2.5 pr-2">
                        <div className="flex items-center gap-2">
                          <Avatar name={row.name} size="sm" />
                          <span className="font-semibold text-ink">{row.name}</span>
                        </div>
                      </td>
                      <td className="px-2 py-2.5 text-muted">{row.planName ?? "—"}</td>
                      <td className="px-2 py-2.5">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-2 py-2.5 text-center font-semibold text-[#3c4a6b]">
                        {row.total}
                      </td>
                      <td className="py-2.5 pl-2 text-right text-muted">
                        {formatBR(row.lastVisit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <footer className="mt-6 flex flex-col gap-1 border-t border-line pt-3 text-[10px] text-muted sm:flex-row sm:items-center sm:justify-between">
        <span>FitControl · Relatório gerencial — IFCE Campus Tauá</span>
        <span>
          Período: {formatBR(from)} a {formatBR(to)} · emitido em {formatBR(today)}
        </span>
      </footer>
    </div>
  );
}

