import type { Metadata } from "next";
import Link from "next/link";
import {
  KeyRound,
  Pencil,
  Plus,
  Power,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { requireRole } from "@/lib/session";
import { activeStudentOptions, userRows } from "@/lib/data";
import { formatBR } from "@/lib/date";
import { roleLabel, roleTone } from "@/lib/format";
import {
  createUserAction,
  resetPasswordAction,
  toggleUserAction,
  updateUserAction,
} from "@/lib/actions";
import { Flash } from "@/components/flash";
import { ConfirmSubmit } from "@/components/confirm-submit";
import {
  Avatar,
  btnGhost,
  btnPrimary,
  btnSecondary,
  cardClass,
  Field,
  inputClass,
  PageHeader,
} from "@/components/ui";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Usuários & Permissões — FitControl",
};

export default async function UsuariosPage({
  searchParams,
}: {
  searchParams: Promise<{ editar?: string; erro?: string; ok?: string }>;
}) {
  const session = await requireRole(["admin"]);
  const params = await searchParams;
  const users = userRows();
  const students = activeStudentOptions();
  const editing = params.editar
    ? (users.find((user) => user.id === Number(params.editar)) ?? null)
    : null;

  const counts = {
    total: users.length,
    admin: users.filter((user) => user.role === "admin").length,
    staff: users.filter(
      (user) => user.role === "reception" || user.role === "instructor",
    ).length,
    student: users.filter((user) => user.role === "student").length,
    inactive: users.filter((user) => user.active === 0).length,
  };

  return (
    <div>
      <PageHeader
        title="Usuários & Permissões"
        subtitle="Gerencie contas e perfis de acesso para proteger as informações do sistema."
      >
        <Link href="#form-usuario" className={btnPrimary}>
          <Plus className="size-4" />
          {editing ? "Editar usuário" : "Novo usuário"}
        </Link>
      </PageHeader>

      <Flash erro={params.erro} ok={params.ok} />

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "Total de contas", value: counts.total },
          { label: "Administradores", value: counts.admin },
          { label: "Equipe", value: counts.staff },
          { label: "Acessos de aluno", value: counts.student },
        ].map((item) => (
          <div key={item.label} className={cn(cardClass, "px-4 py-3")}>
            <p className="text-[10px] font-semibold tracking-[0.08em] text-[#8492ad] uppercase">
              {item.label}
            </p>
            <p className="mt-1 text-xl font-semibold text-ink">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.55fr_minmax(350px,1fr)]">
        <section className={cn(cardClass, "min-w-0 p-4 sm:p-5")}>
          <div className="mb-3 flex items-center gap-2 text-[11px] text-muted">
            <ShieldCheck className="size-4" />
            Acesso restrito por perfil (RNF02). {counts.inactive} conta(s) inativa(s).
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[550px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line text-[10px] tracking-[0.08em] text-[#8492ad] uppercase">
                  <th className="py-2 pr-3 font-semibold">Usuário</th>
                  <th className="px-3 py-2 font-semibold">Perfil</th>
                  <th className="px-3 py-2 font-semibold">Vínculo</th>
                  <th className="px-3 py-2 font-semibold">Situação</th>
                  <th className="py-2 pl-3 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((user) => (
                  <tr key={user.id} className="text-[13px]">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={user.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">
                            {user.name}
                            {user.id === session.id && (
                              <span className="ml-1.5 rounded bg-primary-soft px-1 py-0.5 text-[9px] font-semibold text-primary-dark">
                                você
                              </span>
                            )}
                          </p>
                          <p className="truncate text-[10px] text-muted">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold",
                          roleTone(user.role),
                        )}
                      >
                        {roleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[11px] text-muted">
                      {user.studentName ?? "—"}
                      <span className="block text-[9px]">
                        desde {formatBR(user.createdAt.slice(0, 10))}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold",
                          user.active
                            ? "bg-success-soft text-success"
                            : "bg-[#eef1f8] text-muted",
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            user.active ? "bg-success" : "bg-[#98a2b3]",
                          )}
                        />
                        {user.active ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="py-3 pl-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/usuarios?editar=${user.id}#form-usuario`}
                          className={btnGhost}
                          title="Editar usuário"
                          aria-label={`Editar ${user.name}`}
                        >
                          <Pencil className="size-3.5" />
                        </Link>
                        {user.id !== session.id && (
                          <form action={toggleUserAction}>
                            <input type="hidden" name="id" value={user.id} />
                            <ConfirmSubmit
                              message={`${user.active ? "Desativar" : "Reativar"} o acesso de ${user.name}?`}
                              className={btnGhost}
                              title={user.active ? "Desativar acesso" : "Reativar acesso"}
                            >
                              <Power className="size-3.5" />
                            </ConfirmSubmit>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="form-usuario" className={cn(cardClass, "h-fit p-5")}>
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
                <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary">
                  {editing ? <Pencil className="size-4" /> : <UserCog className="size-4" />}
                </span>
                {editing ? "Editar usuário" : "Novo usuário"}
              </h2>
              <p className="mt-1 text-[11px] text-muted">
                {editing
                  ? `Atualizando ${editing.name}. Deixe a senha em branco para mantê-la.`
                  : "Crie uma conta e defina o perfil de acesso."}
              </p>
            </div>
            {editing && (
              <Link
                href="/usuarios"
                className="grid size-8 place-items-center rounded-lg border border-line text-muted hover:bg-[#f3f6fd]"
                aria-label="Cancelar edição"
              >
                <X className="size-4" />
              </Link>
            )}
          </div>

          <form action={editing ? updateUserAction : createUserAction} className="space-y-3">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Field label="Nome completo">
              <input
                name="name"
                required
                defaultValue={editing?.name ?? ""}
                placeholder="Ex.: Alice Maria"
                className={inputClass}
              />
            </Field>
            <Field label="E-mail de acesso">
              <input
                type="email"
                name="email"
                required
                defaultValue={editing?.email ?? ""}
                placeholder="nome@fitcontrol.com"
                className={inputClass}
              />
            </Field>
            {!editing && (
              <Field label="Senha inicial" hint="Mínimo de 6 caracteres.">
                <input
                  type="password"
                  name="password"
                  required
                  minLength={6}
                  placeholder="••••••"
                  className={inputClass}
                />
              </Field>
            )}
            <Field label="Perfil de acesso">
              <select
                name="role"
                defaultValue={editing?.role ?? "reception"}
                className={inputClass}
              >
                <option value="admin">Administrador</option>
                <option value="reception">Recepcionista</option>
                <option value="instructor">Instrutor</option>
                <option value="student">Aluno</option>
              </select>
            </Field>
            <Field
              label="Aluno vinculado"
              hint="Obrigatório para o perfil Aluno (acesso somente aos próprios dados)."
            >
              <select
                name="studentId"
                defaultValue={editing?.studentId ?? ""}
                className={inputClass}
              >
                <option value="">Sem vínculo</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </Field>

            <div className="flex gap-2 pt-1">
              <button type="submit" className={`${btnPrimary} flex-1`}>
                {editing ? "Salvar alterações" : "Criar acesso"}
              </button>
              {editing && (
                <Link href="/usuarios" className={btnSecondary}>
                  Cancelar
                </Link>
              )}
            </div>
          </form>

          {editing && (
            <form
              action={resetPasswordAction}
              className="mt-4 space-y-2 border-t border-line pt-4"
            >
              <input type="hidden" name="id" value={editing.id} />
              <Field label="Redefinir senha" hint="A nova senha deve ter ao menos 6 caracteres.">
                <div className="flex gap-2">
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    placeholder="Nova senha"
                    className={inputClass}
                  />
                  <button type="submit" className={btnSecondary}>
                    <KeyRound className="size-4" />
                    Salvar
                  </button>
                </div>
              </Field>
            </form>
          )}

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#f8faff] px-3 py-2.5 text-[10px] leading-relaxed text-muted">
            <Users className="mt-0.5 size-3.5 shrink-0" />
            Permissões: administrador gerencia tudo; recepção cuida de alunos,
            matrículas e frequência; instrutor consulta; aluno vê apenas os próprios
            dados.
          </div>
        </section>
      </div>
    </div>
  );
}
