import Link from "next/link";
import { Bell, LogOut, Search } from "lucide-react";
import { logoutAction } from "@/lib/actions";
import { roleLabel } from "@/lib/format";
import { Avatar } from "@/components/ui";

export function Topbar({
  name,
  role,
}: {
  name: string;
  role: "admin" | "reception" | "instructor" | "student";
}) {
  return (
    <header className="no-print sticky top-0 z-30 hidden items-center justify-between gap-6 border-b border-line/80 bg-canvas/85 px-8 py-4 backdrop-blur lg:flex">
      {role === "student" ? (
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-[11px] font-semibold text-muted">
          <span className="size-1.5 rounded-full bg-primary" />
          Área do aluno · dados pessoais
        </span>
      ) : (
        <form action="/alunos" className="relative w-full max-w-[380px]">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#98a2b3]" />
          <input
            type="search"
            name="q"
            placeholder="Pesquisar aluno, matrícula ou plano..."
            className="h-10 w-full rounded-xl border border-line bg-white pr-16 pl-10 text-sm outline-none transition placeholder:text-[#9aa6bf] focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md border border-line px-1.5 py-0.5 text-[10px] font-medium text-[#98a2b3]">
            ⌘K
          </span>
        </form>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Notificações"
          className="relative grid size-10 place-items-center rounded-xl border border-line bg-white text-muted transition hover:text-ink"
        >
          <Bell className="size-[18px]" />
          <span className="absolute top-2 right-2 size-1.5 rounded-full bg-primary ring-2 ring-white" />
        </button>

        <Link
          href={role === "student" ? "/minha-area" : "/dashboard"}
          className="flex items-center gap-3 rounded-xl border border-line bg-white py-1.5 pr-3 pl-1.5"
        >
          <Avatar name={name} size="sm" />
          <span className="flex flex-col leading-tight">
            <span className="text-[13px] font-semibold text-ink">{name}</span>
            <span className="flex items-center gap-1 text-[10px] text-muted">
              <span className="size-1.5 rounded-full bg-[#22c55e]" />
              {roleLabel(role)}
            </span>
          </span>
        </Link>

        <form action={logoutAction}>
          <button
            type="submit"
            aria-label="Sair do sistema"
            title="Sair"
            className="grid size-10 place-items-center rounded-xl border border-line bg-white text-muted transition hover:border-[#f3d6d3] hover:bg-danger-soft hover:text-danger"
          >
            <LogOut className="size-[17px]" />
          </button>
        </form>
      </div>
    </header>
  );
}
