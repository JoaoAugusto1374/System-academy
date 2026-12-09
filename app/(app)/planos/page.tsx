import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarRange,
  Pencil,
  Plus,
  Power,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { requireRole } from "@/lib/session";
import { getPlan, listPlans } from "@/lib/data";
import { brl } from "@/lib/format";
import {
  createPlanAction,
  togglePlanAction,
  updatePlanAction,
} from "@/lib/actions";
import { Flash } from "@/components/flash";
import {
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
  title: "Planos & Valores — FitControl",
};

export default async function PlanosPage({
  searchParams,
}: {
  searchParams: Promise<{
    editar?: string;
    erro?: string;
    ok?: string;
  }>;
}) {
  const session = await requireRole(["admin", "reception"]);
  const params = await searchParams;
  const plans = listPlans();
  const isAdmin = session.role === "admin";
  const editing = isAdmin && params.editar ? getPlan(Number(params.editar)) : null;
  const bestValueId = plans.reduce(
    (best, plan) => (plan.priceCents / plan.durationDays < best.ratio ? { id: plan.id, ratio: plan.priceCents / plan.durationDays } : best),
    { id: plans[0]?.id ?? 0, ratio: Number.POSITIVE_INFINITY },
  ).id;

  return (
    <div>
      <PageHeader
        title="Planos & Valores"
        subtitle="Opções padronizadas de contratação com valor e duração."
      >
        {isAdmin && (
          <Link href="#form-plano" className={btnPrimary}>
            <Plus className="size-4" />
            {editing ? "Editar plano" : "Novo plano"}
          </Link>
        )}
      </PageHeader>

      <Flash erro={params.erro} ok={params.ok} />

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {plans.map((plan) => {
          const monthly = Math.round(plan.priceCents / Math.max(plan.durationDays / 30, 1));
          const isEditing = editing?.id === plan.id;
          return (
            <article
              key={plan.id}
              className={cn(
                cardClass,
                "relative flex flex-col p-5",
                isEditing && "ring-2 ring-primary/30",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary">
                  <Wallet className="size-5" />
                </span>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {plan.id === bestValueId && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-1 text-[9px] font-bold text-success">
                      <BadgeCheck className="size-3" />
                      Melhor valor
                    </span>
                  )}
                  <span
                    className={cn(
                      "rounded-full px-2 py-1 text-[9px] font-bold",
                      plan.active
                        ? "bg-primary-soft text-primary-dark"
                        : "bg-[#eef1f8] text-muted",
                    )}
                  >
                    {plan.active ? "Ativo" : "Inativo"}
                  </span>
                </div>
              </div>

              <h2 className="mt-4 text-lg font-semibold text-ink">{plan.name}</h2>
              <p className="mt-1 min-h-[36px] text-[11px] leading-relaxed text-muted">
                {plan.description || "Sem descrição cadastrada."}
              </p>

              <div className="mt-4 flex items-end gap-1.5">
                <span className="text-2xl font-semibold tracking-tight text-ink">
                  {brl(plan.priceCents)}
                </span>
                <span className="pb-1 text-[11px] text-muted">
                  / {plan.durationDays} dias
                </span>
              </div>
              <p className="mt-1 text-[10px] text-muted">
                equivalente a {brl(monthly)} por mês
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarRange className="size-3.5" />
                  {plan.durationDays} dias
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="size-3.5" />
                  {plan.students} aluno{plan.students === 1 ? "" : "s"}
                </span>
              </div>

              {isAdmin && (
                <div className="mt-3 flex items-center justify-between">
                  <Link
                    href={`/planos?editar=${plan.id}#form-plano`}
                    className={btnGhost}
                  >
                    <Pencil className="size-3.5" />
                    Editar
                  </Link>
                  <form action={togglePlanAction}>
                    <input type="hidden" name="id" value={plan.id} />
                    <button type="submit" className={btnGhost} title="Ativar/desativar plano">
                      <Power className="size-3.5" />
                      {plan.active ? "Desativar" : "Ativar"}
                    </button>
                  </form>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {isAdmin ? (
        <section id="form-plano" className={cn(cardClass, "mt-4 max-w-3xl p-5 sm:p-6")}>
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
                <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary">
                  {editing ? <Pencil className="size-4" /> : <Plus className="size-4" />}
                </span>
                {editing ? "Editar plano" : "Novo plano"}
              </h2>
              <p className="mt-1 text-[11px] text-muted">
                Planos ativos ficam disponíveis para novas matrículas.
              </p>
            </div>
            {editing && (
              <Link
                href="/planos"
                className="grid size-8 place-items-center rounded-lg border border-line text-muted hover:bg-[#f3f6fd]"
                aria-label="Cancelar edição"
              >
                <X className="size-4" />
              </Link>
            )}
          </div>

          <form action={editing ? updatePlanAction : createPlanAction} className="space-y-3">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nome do plano *">
                <input
                  name="name"
                  required
                  defaultValue={editing?.name ?? ""}
                  placeholder="Ex.: Anual"
                  className={inputClass}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Duração (dias) *">
                  <input
                    type="number"
                    min="1"
                    name="durationDays"
                    required
                    defaultValue={editing?.durationDays ?? 30}
                    className={inputClass}
                  />
                </Field>
                <Field label="Valor (R$) *">
                  <input
                    name="price"
                    required
                    inputMode="decimal"
                    defaultValue={
                      editing ? (editing.priceCents / 100).toFixed(2).replace(".", ",") : ""
                    }
                    placeholder="70,00"
                    className={inputClass}
                  />
                </Field>
              </div>
            </div>
            <Field label="Descrição">
              <textarea
                name="description"
                rows={2}
                defaultValue={editing?.description ?? ""}
                placeholder="Benefícios e condições do plano..."
                className={`${inputClass} h-auto py-2.5`}
              />
            </Field>
            <div className="flex gap-2 pt-1">
              <button type="submit" className={btnPrimary}>
                {editing ? "Salvar plano" : "Criar plano"}
              </button>
              {editing && (
                <Link href="/planos" className={btnSecondary}>
                  Cancelar
                </Link>
              )}
            </div>
          </form>
        </section>
      ) : (
        <p className="mt-4 text-[11px] text-muted">
          Perfil recepcionista: consulta de planos em modo somente leitura. Apenas
          administradores podem criar ou alterar valores.
        </p>
      )}
    </div>
  );
}
