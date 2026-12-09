import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import { loginAction } from "@/lib/actions";
import { getSession } from "@/lib/session";
import { Logo } from "@/components/logo";
import { Flash } from "@/components/flash";
import { btnPrimary, inputClass, labelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Entrar — FitControl",
};

const DEMO_ACCOUNTS = [
  {
    label: "Administrador",
    name: "Alice Maria",
    email: "admin@fitcontrol.com",
    password: "admin123",
    tone: "bg-[#dbeafe] text-[#1d4ed8]",
  },
  {
    label: "Recepcionista",
    name: "Bruna Lima",
    email: "recepcao@fitcontrol.com",
    password: "recepcao123",
    tone: "bg-[#dcfce7] text-[#15803d]",
  },
  {
    label: "Instrutor",
    name: "Diego Ramos",
    email: "instrutor@fitcontrol.com",
    password: "instrutor123",
    tone: "bg-[#f3e8ff] text-[#7e22ce]",
  },
  {
    label: "Aluno",
    name: "Ana Clara",
    email: "aluno@fitcontrol.com",
    password: "aluno123",
    tone: "bg-[#fef3c7] text-[#b45309]",
  },
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const session = await getSession();
  if (session) {
    redirect(session.role === "student" ? "/minha-area" : "/dashboard");
  }
  const { erro } = await searchParams;

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.02fr_1fr]">
      <section className="relative hidden overflow-hidden bg-sidebar p-10 text-white lg:flex lg:flex-col xl:p-14">
        <div className="pointer-events-none absolute -top-24 -right-20 size-[420px] rounded-full bg-[#1e3a8a]/60 blur-3xl" />
        <div className="pointer-events-none absolute bottom-[-140px] -left-20 size-[360px] rounded-full bg-[#0e7490]/30 blur-3xl" />
        <div className="relative">
          <Logo dark />
        </div>

        <div className="relative mt-auto max-w-[520px]">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-white/70">
            <span className="size-1.5 rounded-full bg-[#58d7a8]" />
            IFCE Campus Tauá · Gestão de Academia
          </p>
          <h1 className="text-[42px] leading-[1.05] font-semibold tracking-tight xl:text-[50px]">
            Toda a academia
            <br />
            <span className="text-[#8fb4ff]">em um só lugar.</span>
          </h1>
          <p className="mt-5 max-w-[440px] text-[15px] leading-relaxed text-white/55">
            Cadastre alunos, controle matrículas e planos, registre a frequência
            e acompanhe os indicadores da academia em tempo real.
          </p>

          <div className="mt-9 grid gap-2.5 text-[13px] text-white/65">
            {[
              { icon: Users, text: "Alunos e matrículas sempre atualizados" },
              { icon: CalendarCheck, text: "Check-in diário sem duplicidade" },
              { icon: BarChart3, text: "Relatórios de frequência e planos" },
              { icon: ShieldCheck, text: "Acesso protegido por perfil" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3">
                <span className="grid size-7 place-items-center rounded-lg bg-white/[0.07]">
                  <CheckCircle2 className="size-4 text-[#58d7a8]" />
                </span>
                {item.text}
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-12 flex items-center justify-between border-t border-white/10 pt-5 text-[11px] text-white/35">
          <span>Tauá, CE · 2026</span>
          <span>Protótipo acadêmico</span>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <h2 className="text-[28px] font-semibold tracking-tight text-ink">
            Bem-vindo de volta
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Entre com seu acesso para gerenciar a academia.
          </p>

          <div className="mt-7">
            <Flash erro={erro} />
          </div>

          <form action={loginAction} className="space-y-4">
            <label className="block">
              <span className={labelClass}>E-mail</span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#98a2b3]" />
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="seu.email@fitcontrol.com"
                  className={`${inputClass} pl-10`}
                />
              </span>
            </label>

            <label className="block">
              <span className={labelClass}>Senha</span>
              <span className="relative block">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#98a2b3]" />
                <input
                  type="password"
                  name="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={`${inputClass} pl-10`}
                />
              </span>
            </label>

            <button type="submit" className={`${btnPrimary} w-full`}>
              Entrar no sistema
              <ArrowRight className="size-4" />
            </button>
          </form>

          <div className="mt-8">
            <div className="mb-3 flex items-center gap-3">
              <span className="h-px flex-1 bg-line" />
              <span className="text-[11px] font-medium text-muted">
                Acessos de demonstração
              </span>
              <span className="h-px flex-1 bg-line" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <form key={account.email} action={loginAction}>
                  <input type="hidden" name="email" value={account.email} />
                  <input type="hidden" name="password" value={account.password} />
                  <button
                    type="submit"
                    className="w-full rounded-xl border border-line bg-white p-3 text-left transition hover:border-[#c9d4ea] hover:bg-[#f8faff]"
                  >
                    <span
                      className={`mb-2 grid size-7 place-items-center rounded-lg text-[10px] font-bold ${account.tone}`}
                    >
                      {account.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)}
                    </span>
                    <span className="block text-[11px] font-semibold text-ink">
                      {account.label}
                    </span>
                    <span className="block truncate text-[10px] text-muted">
                      {account.email}
                    </span>
                  </button>
                </form>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              Clique em um perfil para entrar automaticamente. As senhas seguem o
              padrão do perfil + <b>123</b> (ex.: admin123).
            </p>
          </div>

          <p className="mt-10 text-center text-[11px] text-[#98a2b3]">
            FitControl · Sistema de Gestão de Academia — IFCE Campus Tauá
          </p>
        </div>
      </section>
    </main>
  );
}
