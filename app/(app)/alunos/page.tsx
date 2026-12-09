import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarClock,
  Eye,
  Pencil,
  Plus,
  Search,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { requireRole } from "@/lib/session";
import { getStudent, listStudents } from "@/lib/data";
import { formatBR } from "@/lib/date";
import {
  createStudentAction,
  toggleStudentAction,
  updateStudentAction,
} from "@/lib/actions";
import { Flash } from "@/components/flash";
import {
  Avatar,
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
  title: "Alunos — FitControl",
};

export default async function AlunosPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    editar?: string;
    erro?: string;
    ok?: string;
  }>;
}) {
  const session = await requireRole(["admin", "reception", "instructor"]);
  const params = await searchParams;
  const search = params.q ?? "";
  const students = listStudents(search);
  const canManage = session.role === "admin" || session.role === "reception";
  const editing = canManage && params.editar ? getStudent(Number(params.editar)) : null;

  const totals = {
    all: students.length,
    active: students.filter((student) => student.status === "ativa").length,
    expired: students.filter((student) => student.status === "vencida").length,
    none: students.filter((student) => student.status === "sem_matricula").length,
  };

  return (
    <div>
      <PageHeader
        title="Alunos"
        subtitle="Cadastre, atualize e acompanhe os alunos da academia."
      >
        {canManage && (
          <Link href="#form-aluno" className={btnPrimary}>
            <UserPlus className="size-4" />
            {editing ? "Editar aluno" : "Novo aluno"}
          </Link>
        )}
      </PageHeader>

      <Flash erro={params.erro} ok={params.ok} />

      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total", value: totals.all, tone: "text-ink" },
          { label: "Com matrícula ativa", value: totals.active, tone: "text-success" },
          { label: "Matrícula vencida", value: totals.expired, tone: "text-warning" },
          { label: "Sem matrícula", value: totals.none, tone: "text-muted" },
        ].map((item) => (
          <div key={item.label} className={cn(cardClass, "px-4 py-3")}>
            <p className="text-[10px] font-semibold tracking-[0.1em] text-[#8492ad] uppercase">
              {item.label}
            </p>
            <p className={cn("mt-1 text-xl font-semibold", item.tone)}>{item.value}</p>
          </div>
        ))}
      </div>

      <div
        className={cn(
          "grid gap-4",
          canManage && "xl:grid-cols-[1.6fr_minmax(340px,1fr)]",
        )}
      >
        <section className={cn(cardClass, "min-w-0 p-4 sm:p-5")}>
          <form className="mb-4 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#98a2b3]" />
              <input
                type="search"
                name="q"
                defaultValue={search}
                placeholder="Pesquisar por nome, CPF ou telefone..."
                className={`${inputClass} pl-10`}
              />
            </div>
            <button type="submit" className={btnSecondary}>
              Pesquisar
            </button>
          </form>

          <div className="overflow-x-auto">
            {students.length === 0 ? (
              <EmptyState
                icon={<Users className="size-6" />}
                title="Nenhum aluno encontrado"
                description={
                  search
                    ? "Tente outro termo de busca ou limpe o filtro."
                    : "Cadastre o primeiro aluno para começar."
                }
              />
            ) : (
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line text-[10px] tracking-[0.08em] text-[#8492ad] uppercase">
                    <th className="py-2 pr-3 font-semibold">Aluno</th>
                    <th className="px-3 py-2 font-semibold">Plano</th>
                    <th className="px-3 py-2 font-semibold">Situação</th>
                    <th className="px-3 py-2 font-semibold">Último check-in</th>
                    <th className="py-2 pl-3 text-right font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {students.map((student) => (
                    <tr key={student.id} className="group text-[13px]">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={student.name} size="sm" />
                          <div className="min-w-0">
                            <Link
                              href={`/alunos/${student.id}`}
                              className="block truncate font-semibold text-ink hover:text-primary"
                            >
                              {student.name}
                            </Link>
                            <span className="text-[10px] text-muted">
                              {student.cpf}
                              {student.active === 0 && " · cadastro inativo"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-[12px] font-medium text-[#3c4a6b]">
                          {student.planName ?? "—"}
                        </p>
                        {student.startDate && student.endDate && (
                          <p className="text-[10px] text-muted">
                            {formatBR(student.startDate)} → {formatBR(student.endDate)}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={student.status} />
                      </td>
                      <td className="px-3 py-3 text-[12px] text-[#3c4a6b]">
                        {student.lastVisit ? (
                          formatBR(student.lastVisit)
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="py-3 pl-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/alunos/${student.id}`}
                            className={btnGhost}
                            title="Ver perfil"
                            aria-label={`Ver perfil de ${student.name}`}
                          >
                            <Eye className="size-3.5" />
                          </Link>
                          {canManage && (
                            <Link
                              href={`/alunos?editar=${student.id}#form-aluno`}
                              className={btnGhost}
                              title="Editar aluno"
                            >
                              <Pencil className="size-3.5" />
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <p className="mt-3 text-[11px] text-muted">
            {students.length} aluno{students.length === 1 ? "" : "s"} listado
            {students.length === 1 ? "" : "s"}.
          </p>
        </section>

        {canManage && (
          <section id="form-aluno" className={cn(cardClass, "h-fit p-5")}>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
                  <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary">
                    {editing ? <Pencil className="size-4" /> : <Plus className="size-4" />}
                  </span>
                  {editing ? "Editar aluno" : "Novo aluno"}
                </h2>
                <p className="mt-1 text-[11px] text-muted">
                  {editing
                    ? `Atualizando o cadastro de ${editing.name}.`
                    : "Preencha os dados para cadastrar um novo aluno."}
                </p>
              </div>
              {editing && (
                <Link
                  href="/alunos"
                  className="grid size-8 place-items-center rounded-lg border border-line text-muted hover:bg-[#f3f6fd]"
                  aria-label="Cancelar edição"
                >
                  <X className="size-4" />
                </Link>
              )}
            </div>

            <form
              action={editing ? updateStudentAction : createStudentAction}
              className="space-y-3"
            >
              {editing && <input type="hidden" name="id" value={editing.id} />}
              <Field label="Nome completo *">
                <input
                  name="name"
                  required
                  defaultValue={editing?.name ?? ""}
                  placeholder="Ex.: João da Silva"
                  className={inputClass}
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="CPF *">
                  <input
                    name="cpf"
                    required
                    defaultValue={editing?.cpf ?? ""}
                    placeholder="000.000.000-00"
                    className={inputClass}
                  />
                </Field>
                <Field label="Telefone *">
                  <input
                    name="phone"
                    required
                    defaultValue={editing?.phone ?? ""}
                    placeholder="(88) 99999-0000"
                    className={inputClass}
                  />
                </Field>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nascimento">
                  <input
                    type="date"
                    name="birthDate"
                    defaultValue={editing?.birthDate ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label="Entrada na academia">
                  <input
                    type="date"
                    name="joinedAt"
                    defaultValue={editing?.joinedAt ?? new Date().toISOString().slice(0, 10)}
                    className={inputClass}
                  />
                </Field>
              </div>
              <Field label="E-mail">
                <input
                  type="email"
                  name="email"
                  defaultValue={editing?.email ?? ""}
                  placeholder="aluno@email.com"
                  className={inputClass}
                />
              </Field>
              <Field label="Observações">
                <textarea
                  name="notes"
                  rows={2}
                  defaultValue={editing?.notes ?? ""}
                  placeholder="Restrições, preferências de treino..."
                  className={`${inputClass} h-auto py-2.5`}
                />
              </Field>

              <div className="flex gap-2 pt-1">
                <button type="submit" className={`${btnPrimary} flex-1`}>
                  {editing ? "Salvar alterações" : "Cadastrar aluno"}
                </button>
                {editing && (
                  <Link href="/alunos" className={btnSecondary}>
                    Cancelar
                  </Link>
                )}
              </div>
            </form>

            {editing && (
              <form action={toggleStudentAction} className="mt-3 border-t border-line pt-3">
                <input type="hidden" name="id" value={editing.id} />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted hover:text-ink"
                >
                  <CalendarClock className="size-3.5" />
                  {editing.active ? "Desativar cadastro do aluno" : "Reativar cadastro do aluno"}
                </button>
              </form>
            )}
          </section>
        )}
      </div>

      {!canManage && (
        <p className="mt-4 flex items-center gap-2 text-[11px] text-muted">
          <CalendarClock className="size-3.5" />
          Perfil instrutor: consulta de alunos e frequência em modo somente leitura.
        </p>
      )}
    </div>
  );
}
