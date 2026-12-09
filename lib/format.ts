import type { EffectiveStatus, Role } from "@/lib/types";

export function brl(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function parsePriceToCents(value: string) {
  const normalized = value.replace(/\./g, "").replace(",", ".").trim();
  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100);
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_TONES = [
  "bg-[#dbeafe] text-[#1d4ed8]",
  "bg-[#ede9fe] text-[#6d28d9]",
  "bg-[#dcfce7] text-[#15803d]",
  "bg-[#fef3c7] text-[#b45309]",
  "bg-[#ffe4e6] text-[#be123c]",
  "bg-[#e0f2fe] text-[#0369a1]",
];

export function avatarTone(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % 997;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export function roleLabel(role: Role) {
  switch (role) {
    case "admin":
      return "Administrador";
    case "reception":
      return "Recepcionista";
    case "instructor":
      return "Instrutor";
    case "student":
      return "Aluno";
  }
}

export function statusMeta(status: EffectiveStatus) {
  switch (status) {
    case "ativa":
      return {
        label: "Ativa",
        className: "bg-success-soft text-success",
        dot: "bg-success",
      };
    case "vencida":
      return {
        label: "Vencida",
        className: "bg-warning-soft text-warning",
        dot: "bg-[#d97706]",
      };
    case "cancelada":
      return {
        label: "Cancelada",
        className: "bg-danger-soft text-danger",
        dot: "bg-danger",
      };
    default:
      return {
        label: "Sem matrícula",
        className: "bg-[#eef1f8] text-muted",
        dot: "bg-[#98a2b3]",
      };
  }
}

export function roleTone(role: Role) {
  switch (role) {
    case "admin":
      return "bg-primary-soft text-primary-dark";
    case "reception":
      return "bg-[#e6f7f1] text-[#0f9d76]";
    case "instructor":
      return "bg-[#f3e8ff] text-[#7e22ce]";
    default:
      return "bg-[#eef1f8] text-muted";
  }
}
