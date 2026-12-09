import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Plus,
  Search,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { requireRole } from "@/lib/session";
import { dashboardData } from "@/lib/data";
import { formatBR, nowTime } from "@/lib/date";
import { brl } from "@/lib/format";
import { registerAttendanceAction } from "@/lib/actions";
import { Flash } from "@/components/flash";
import { WeeklyChart } from "@/components/weekly-chart";
import {
  Avatar,
  btnGhost,
  btnPrimary,
  btnSecondary,
  cardClass,
  EmptyState,
} from "@/components/ui";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Dashboard — FitControl",
};

function greeting(hour: number) {
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; ok?: string }>;
}) {
  const session = await requireRole(["admin", "reception", "instructor"]);
  const { erro, ok } = await searchParams;
  const data = dashboardData();
  const firstName = session.name.split(" ")[0];
  const canRegister = session.role !== "instructor";
  const today = new Date();
  const hour = today.getHours();

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
            Olá, {firstName}! {greeting(hour)}.
          </h1>
          <p className="mt-1 text-sm text-muted">
            Painel Geral · FitControl Tauá — Gestão de Academia · 2026
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-muted">
          <span className="size-1.5 rounded-full bg-[#22c55e]" />
          {formatBR(today.toISOString().slice(0, 10))} · {nowTime()}
        </span>
      </div>

      <Flash erro={erro} ok={ok} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className={cn(cardClass, "p-5")}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#8492ad] uppercase">
                Alunos ativos
              </p>
              <p className="mt-2 text-[30px] leading-none font-semibold tracking-tight text-ink">
                {data.activeStudents}
              </p>
              <p className="mt-2 text-[11px] text-muted">
                {data.totalStudents} cadastrados na academia
              </p>
            </div>
            <span className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary">
              <Users className="size-[18px]" />
            </span>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#eef2fa]">
            <div
              className="h-full rounded-full bg-primary"
              style={{
                width: `${Math.min(
                  100,
                  Math.round(
                    (data.activeStudents / Math.max(data.totalStudents, 1)) * 100,
                  ),
                )}%`,
              }}
            />
          </div>
        </div>

        <div className={cn(cardClass, "p-5")}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#8492ad] uppercase">
                Presentes agora
              </p>
              <p className="mt-2 text-[30px] leading-none font-semibold tracking-tight text-ink">
                {data.presentToday}
              </p>
              <p className="mt-2 text-[11px] text-muted">
                check-ins registrados hoje
              </p>
            </div>
            <span className="grid size-9 place-items-center rounded-xl bg-[#e6f7f1] text-success">
              <Activity className="size-[18px]" />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <div className="flex -space-x-2">
              {data.todayAttendance.slice(0, 4).map((row) => (
                <span key={row.id} className="ring-2 ring-white">
                  <Avatar name={row.studentName} size="sm" />
                </span>
              ))}
            </div>
            <span className="text-[11px] text-muted">
              {data.todayAttendance[0]
                ? `último às ${data.todayAttendance[0].time}`
                : "nenhum check-in ainda"}
            </span>
          </div>
        </div>

        <div className={cn(cardClass, "p-5")}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#8492ad] uppercase">
                Renovações
              </p>
              <p className="mt-2 text-[30px] leading-none font-semibold tracking-tight text-ink">
                {data.pendingRenewals}
              </p>
              <p className="mt-2 text-[11px] text-muted">
                matrículas vencendo em até 7 dias
              </p>
            </div>
            <span className="grid size-9 place-items-center rounded-xl bg-warning-soft text-warning">
              <AlertTriangle className="size-[18px]" />
            </span>
          </div>
          <Link
            href="/matriculas?status=ativa"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-1 text-[10px] font-semibold text-warning transition hover:bg-[#fbe8c9]"
          >
            <AlertTriangle className="size-3" />
            Acompanhar renovações
          </Link>
        </div>

        <div className={cn(cardClass, "p-5")}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#8492ad] uppercase">
                Planos
              </p>
              <p className="mt-2 text-[11px] text-muted">
                opções de contratação ativas
              </p>
            </div>
            <Link
              href="/planos"
              className="grid size-9 place-items-center rounded-xl bg-[#f3e8ff] text-[#7e22ce]"
              aria-label="Ver planos"
            >
              <Wallet className="size-[18px]" />
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {data.plans
              .filter((plan) => plan.active)
              .map((plan) => (
                <span
                  key={plan.id}
                  className="rounded-lg border border-line bg-[#f8faff] px-2 py-1 text-[10px] font-semibold text-[#3c4a6b]"
                >
                  {plan.name}
                  <span className="ml-1 text-muted">{brl(plan.priceCents)}</span>
                </span>
              ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        <section className={cn(cardClass, "p-5 sm:p-6")}>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-ink">
                Frequência & Registro Rápido
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                {canRegister
                  ? "Selecione o aluno para registrar o check-in de hoje."
                  : "Consulta dos check-ins registrados hoje."}
              </p>
            </div>
            <Link href="/alunos" className={btnGhost}>
              <Search className="size-3.5" />
              Buscar aluno
            </Link>
          </div>

          {canRegister && (
            <form
              action={registerAttendanceAction}
              className="mb-4 flex flex-col gap-2 sm:flex-row"
            >
              <select
                name="studentId"
                required
                defaultValue=""
                className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-white px-3.5 text-sm text-ink outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
              >
                <option value="" disabled>
                  Nome do aluno ou matrícula...
                </option>
                {data.students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name}
                  </option>
                ))}
              </select>
              <button type="submit" className={btnPrimary}>
                <Plus className="size-4" />
                Registrar Presença
              </button>
            </form>
          )}

          <div className="overflow-hidden rounded-xl border border-line">
            <div className="hidden grid-cols-[1.6fr_1fr_0.9fr] gap-3 border-b border-line bg-[#f8faff] px-4 py-2.5 text-[10px] font-semibold tracking-[0.08em] text-[#8492ad] uppercase sm:grid">
              <span>Aluno</span>
              <span>Check-in</span>
              <span className="text-right">Status</span>
            </div>
            {data.todayAttendance.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  icon={<CalendarCheck className="size-6" />}
                  title="Nenhum check-in registrado hoje"
                  description="Utilize o formulário acima para registrar a presença do primeiro aluno do dia."
                />
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {data.todayAttendance.map((row) => (
                  <li
                    key={row.id}
                    className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-2.5 sm:grid-cols-[1.6fr_1fr_0.9fr]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar name={row.studentName} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-ink">
                          {row.studentName}
                        </p>
                        <p className="truncate text-[10px] text-muted">
                          {row.planName ?? "Sem plano"}
                        </p>
                      </div>
                    </div>
                    <span className="hidden text-[12px] text-[#3c4a6b] sm:block">
                      Check-in: {row.time}
                    </span>
                    <span className="flex justify-end">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-[10px] font-semibold text-success">
                        <CheckCircle2 className="size-3" />
                        Presente
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-[11px] text-muted">
              Atualizado às {nowTime()}
            </span>
            <Link
              href="/frequencia"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:text-primary-dark"
            >
              Ver histórico completo de frequência
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </section>

        <section className={cn(cardClass, "p-5 sm:p-6")}>
          <h2 className="text-base font-semibold tracking-tight text-ink">
            Ações & Fluxo
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href="/matriculas" className={btnPrimary}>
              <Plus className="size-4" />
              Nova Matrícula
            </Link>
            <Link href="/alunos" className={btnSecondary}>
              <UserPlus className="size-4" />
              Novo Aluno
            </Link>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-ink">Planos de Academia</h3>
              <Link
                href="/planos"
                className="text-[11px] font-semibold text-primary hover:text-primary-dark"
              >
                gerenciar
              </Link>
            </div>
            <ul className="space-y-1.5">
              {data.plans.map((plan) => {
                const bestSeller =
                  data.plans.length > 1 &&
                  plan.students ===
                    Math.max(...data.plans.map((item) => item.students)) &&
                  plan.students > 0;
                const bestValue =
                  plan.durationDays ===
                  Math.max(...data.plans.map((item) => item.durationDays));
                return (
                  <li
                    key={plan.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line bg-[#f8faff] px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate text-[12px] font-semibold text-[#26334f]">
                        {plan.name}
                      </span>
                      {bestSeller && (
                        <span className="rounded-full bg-[#ece9ff] px-1.5 py-0.5 text-[9px] font-bold text-[#6d28d9]">
                          Mais procurado
                        </span>
                      )}
                      {!bestSeller && bestValue && (
                        <span className="rounded-full bg-[#e6f7f1] px-1.5 py-0.5 text-[9px] font-bold text-success">
                          Melhor valor
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 text-[12px] font-semibold text-ink">
                      {brl(plan.priceCents)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <WeeklyChart points={data.weekly} />
          </div>
        </section>
      </div>

      <p className="mt-4 text-[11px] text-muted">
        Dica: use o menu lateral para acessar alunos, matrículas, frequência e
        relatórios.
      </p>
    </div>
  );
}
