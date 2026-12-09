import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col lg:flex-row lg:gap-4 lg:p-4">
      <Sidebar user={session} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar name={session.name} role={session.role} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-6 lg:py-6">
          {children}
        </main>
        <footer className="no-print mx-auto flex w-full max-w-[1440px] flex-col gap-1 px-4 py-5 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            FitControl · Sistema de Gestão de Academia — IFCE Campus Tauá
          </span>
          <span>Tauá, CE · 2026</span>
        </footer>
      </div>
    </div>
  );
}
