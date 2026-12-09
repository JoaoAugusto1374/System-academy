const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function todayISO(base = new Date()) {
  return `${base.getFullYear()}-${pad(base.getMonth() + 1)}-${pad(base.getDate())}`;
}

export function nowTime(base = new Date()) {
  return `${pad(base.getHours())}:${pad(base.getMinutes())}`;
}

export function parseISO(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function toISO(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function addDaysISO(iso: string, days: number) {
  const date = parseISO(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return toISO(date);
}

export function diffDays(laterISO: string, earlierISO: string) {
  const later = parseISO(laterISO).getTime();
  const earlier = parseISO(earlierISO).getTime();
  return Math.round((later - earlier) / 86_400_000);
}

export function daysUntil(iso: string, from = todayISO()) {
  return diffDays(iso, from);
}

export function formatBR(iso: string | null | undefined) {
  if (!iso) return "—";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatBRShort(iso: string | null | undefined) {
  if (!iso) return "—";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}`;
}

export function weekdayShort(iso: string) {
  const label = WEEKDAYS[parseISO(iso).getUTCDay()] ?? "";
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function lastNDays(n: number, end = todayISO()) {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    days.push(addDaysISO(end, -i));
  }
  return days;
}

export function formatMonthYear(iso: string) {
  const date = parseISO(iso);
  return new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function isBetween(iso: string, from: string, to: string) {
  return iso >= from && iso <= to;
}
