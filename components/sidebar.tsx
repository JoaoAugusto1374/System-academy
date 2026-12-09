"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarCheck,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { logoutAction } from "@/lib/actions";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/cn";
import type { Role, SessionUser } from "@/lib/types";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: Role[];
};

const NAV: NavItem[] = [
  {
    href: "/dashboard",
    label: "Início / Dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "reception", "instructor"],
  },
  {
    href: "/alunos",
    label: "Alunos",
    icon: Users,
    roles: ["admin", "reception", "instructor"],
  },
  {
    href: "/matriculas",
    label: "Matrículas",
    icon: ClipboardList,
    roles: ["admin", "reception"],
  },
  {
    href: "/frequencia",
    label: "Registro de Frequência",
    icon: CalendarCheck,
    roles: ["admin", "reception", "instructor"],
  },
  {
    href: "/planos",
    label: "Planos & Valores",
    icon: Wallet,
    roles: ["admin", "reception"],
  },
  {
    href: "/relatorios",
    label: "Relatórios",
    icon: BarChart3,
    roles: ["admin"],
  },
  {
    href: "/usuarios",
    label: "Usuários & Permissões",
    icon: ShieldCheck,
    roles: ["admin"],
  },
  {
    href: "/minha-area",
    label: "Minha Área",
    icon: UserRound,
    roles: ["student"],
  },
];

export function Sidebar({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const items = NAV.filter((item) => item.roles.includes(user.role));

  return (
    <>
      <aside className="no-print sticky top-4 hidden h-[calc(100vh-2rem)] w-[264px] shrink-0 flex-col rounded-[26px] bg-sidebar p-4 text-white lg:flex">
        <div className="px-2 py-2">
          <Logo dark />
        </div>

        <p className="mt-6 mb-2 px-3 text-[10px] font-semibold tracking-[0.16em] text-white/35 uppercase">
          Navegação
        </p>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {items.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition",
                  active
                    ? "bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                    : "text-white/60 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon
                  className={cn(
                    "size-[18px]",
                    active ? "text-[#8fb4ff]" : "text-white/40",
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
          <div className="flex items-center gap-2 text-[11px] font-medium text-white/55">
            <span className="size-1.5 rounded-full bg-[#58d7a8]" />
            Tauá, CE · 2026
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-white/30">
            FitControl · versão demonstrativa
          </p>
        </div>
      </aside>

      <div className="no-print sticky top-0 z-40 border-b border-line bg-canvas/90 px-4 pt-3 pb-2 backdrop-blur lg:hidden">
        <div className="mb-2 flex items-center justify-between gap-2">
          <Logo compact />
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-muted shadow-sm">
              {user.name.split(" ")[0]}
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                aria-label="Sair"
                className="grid size-7 place-items-center rounded-full bg-white text-muted shadow-sm"
              >
                <LogOut className="size-3.5" />
              </button>
            </form>
          </div>
        </div>
        <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto pb-1">
          {items.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition",
                  active
                    ? "bg-sidebar text-white"
                    : "bg-white text-muted shadow-sm",
                )}
              >
                <Icon className="size-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
