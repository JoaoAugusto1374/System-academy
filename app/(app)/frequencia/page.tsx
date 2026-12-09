import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Info,
  Search,
  UserCheck,
  Users,
} from "lucide-react";
import { requireRole } from "@/lib/session";
import {
  activeStudentOptions,
  attendanceRanking,
  listAttendance,
} from "@/lib/data";
import {
  addDaysISO,
  formatBR,
  todayISO,
  weekdayShort,
} from "@/lib/date";
import { registerAttendanceAction } from "@/lib/actions";
import { Flash } from "@/components/flash";
import {
  Avatar,
  btnPrimary,
  btnSecondary,
  cardClass,
  EmptyState,
  Field,
  inputClass,
  PageHeader,
} from "@/components/ui";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Frequência — FitControl",
};

function validDate(value: string | undefined) {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export default async function FrequenciaPage({
  searchParams,
}: {
  searchParams: Promise<{
    de?: string;
    ate?: string;
    aluno?: string;
    erro?: string;
    ok?: string;
  }>;
}) {
  const session = await requireRole(["admin", "reception", "instructor"]);
  const params = await searchParams;
  const today = todayISO();
  const from = validDate(params.de) ? (params.de as string) : addDaysISO(today, -7);
  const to = validDate(params.ate) ? (params.ate as string) : today;
  const studentId = params.aluno ? Number(params.aluno) : undefined;

  const attendance = listAttendance({ from, to, studentId });
  const todayRows = listAttendance({ from: today, to: today });
  const uniqueStudents = new Set(attendance.map((row) => row.studentId)).size;
  const students = activeStudentOptions();
  const ranking = attendanceRanking(from, to)
    .filter((row) => Number(row.total) > 0)
    .slice(0, 5);
  const canRegister = session.role !== "instructor";

  return (
    <div>
      <PageHeader
        title="Registro de Frequência"
        subtitle="Check-in diário com data e horário, sem duplicidade no mesmo dia."
      />

      <Flash erro={params.erro} ok={params.ok} />

      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        <div className={cn(cardClass, "flex items-center gap-3 p-4")}>
          <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary">
            <CalendarCheck className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-muted uppercase">
              Check-ins hoje
            </p>
            <p className="text-xl font-semibold text-ink">{todayRows.length}</p>
          </div>
        </div>
        <div className={cn(cardClass, "flex items-center gap-3 p-4")}>
          <span className="grid size-10 place-items-center rounded-xl bg-[#e6f7f1] text-success">
            <UserCheck className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-muted uppercase">
              Alunos no período
            </p>
            <p className="text-xl font-semibold text-ink">{uniqueStudents}</p>
          </div>
        </div>
        <div className={cn(cardClass, "flex items-center gap-3 p-4")}>
          <span className="grid size-10 place-items-center rounded-xl bg-[#f3e8ff] text-[#7e22ce]">
            <Activity className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-muted uppercase">
              Registros no período
            </p>
            <p className="text-xl font-semibold text-ink">{attendance.length}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_minmax(330px,1fr)]">
        <section className={cn(cardClass, "min-w-0 p-4 sm:p-5")}>
          <form className="mb-4 grid gap-2 sm:grid-cols-[1fr_1fr_1.2fr_auto]">
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-muted uppercase">
                De
              </span>
              <input type="date" name="de" defaultValue={from} className={inputClass} />
            </label>
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-muted uppercase">
                Até
              </span>
              <input type="date" name="ate" defaultValue={to} className={inputClass} />
            </label>
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-muted uppercase">
                Aluno
              </span>
              <select name="aluno" defaultValue={studentId ?? ""} className={inputClass}>
                <option value="">Todos os alunos</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className={`${btnSecondary} self-end`}>
              <Search className="size-4" />
              Filtrar
            </button>
          </form>

          {attendance.length === 0 ? (
            <EmptyState
              icon={<Clock className="size-6" />}
              title="Nenhuma presença no período"
              description="Ajuste as datas ou registre um novo check-in."
            />
          ) : (
            <div className="max-h-[560px] overflow-auto rounded-xl border border-line">
              <table className="w-full min-w-[620px] border-collapse text-left">
                <thead className="sticky top-0 bg-[#f8faff]">
                  <tr className="border-b border-line text-[10px] tracking-[0.08em] text-[#8492ad] uppercase">
                    <th className="px-3 py-2.5 font-semibold">Aluno</th>
                    <th className="px-3 py-2.5 font-semibold">Plano</th>
                    <th className="px-3 py-2.5 font-semibold">Data</th>
                    <th className="px-3 py-2.5 font-semibold">Dia</th>
                    <th className="px-3 py-2.5 font-semibold">Horário</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {attendance.map((row) => (
                    <tr key={row.id} className="text-[12px]">
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <Avatar name={row.studentName} size="sm" />
                          <Link
                            href={`/alunos/${row.studentId}`}
                            className="font-semibold text-ink hover:text-primary"
                          >
                            {row.studentName}
                          </Link>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-muted">{row.planName ?? "—"}</td>
                      <td className="px-3 py-2.5 text-[#3c4a6b]">{formatBR(row.date)}</td>
                      <td className="px-3 py-2.5 text-muted">{weekdayShort(row.date)}</td>
                      <td className="px-3 py-2.5 font-medium text-[#3c4a6b]">{row.time}</td>
                      <td className="px-3 py-2.5 text-right">
                        <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[9px] font-semibold text-success">
                          <CheckCircle2 className="size-3" />
                          Presente
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-3 text-[11px] text-muted">
            Exibindo {attendance.length} registro{attendance.length === 1 ? "" : "s"} de{" "}
            {formatBR(from)} a {formatBR(to)}.
          </p>
        </section>

        <div className="flex flex-col gap-4">
          {canRegister ? (
            <section className={cn(cardClass, "p-5")}>
              <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
                <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary">
                  <CalendarCheck className="size-4" />
                </span>
                Check-in rápido
              </h2>
              <p className="mt-1 text-[11px] text-muted">
                {weekdayShort(today)}, {formatBR(today)} · data e horário
                registrados automaticamente.
              </p>

              <form action={registerAttendanceAction} className="mt-4 space-y-3">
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
                <button type="submit" className={`${btnPrimary} w-full`}>
                  <CheckCircle2 className="size-4" />
                  Registrar presença
                </button>
              </form>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-warning-soft px-3 py-2.5 text-[10px] leading-relaxed text-warning">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                RN04: cada aluno pode ter no máximo uma presença por dia nesta
                versão.
              </div>
            </section>
          ) : (
            <section className={cn(cardClass, "p-5")}>
              <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
                <span className="grid size-8 place-items-center rounded-lg bg-[#f3e8ff] text-[#7e22ce]">
                  <Users className="size-4" />
                </span>
                Modo instrutor
              </h2>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                O perfil instrutor consulta a frequência dos alunos para acompanhar
                a assiduidade. O registro de presenças é feito pela recepção.
              </p>
            </section>
          )}

          <section className={cn(cardClass, "p-5")}>
            <h2 className="mb-3 text-base font-semibold text-ink">
              Mais assíduos no período
            </h2>
            {ranking.length === 0 ? (
              <p className="text-[11px] text-muted">Sem dados no período selecionado.</p>
            ) : (
              <ol className="space-y-2">
                {ranking.map((row, index) => (
                  <li key={row.id} className="flex items-center gap-2.5">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#eef2fb] text-[10px] font-bold text-[#5b6a8c]">
                      {index + 1}
                    </span>
                    <Avatar name={row.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-semibold text-ink">
                        {row.name}
                      </p>
                      <p className="text-[10px] text-muted">
                        último em {formatBR(row.lastVisit)}
                      </p>
                    </div>
                    <span className="rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-semibold text-success">
                      {row.total}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
