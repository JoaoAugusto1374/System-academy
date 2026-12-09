import { attendanceRanking } from "@/lib/data";
import { addDaysISO, todayISO } from "@/lib/date";
import { getSession } from "@/lib/session";

function csvCell(value: string | number | null) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return new Response("Acesso restrito.", { status: 403 });
  }

  const url = new URL(request.url);
  const today = todayISO();
  const from = url.searchParams.get("de") ?? addDaysISO(today, -30);
  const to = url.searchParams.get("ate") ?? today;
  const rows = attendanceRanking(from, to);

  const header = ["Aluno", "Plano", "Situacao", "Check-ins", "Ultimo check-in"];
  const lines = [
    header.map(csvCell).join(";"),
    ...rows.map((row) =>
      [
        row.name,
        row.planName ?? "Sem plano",
        row.status,
        Number(row.total),
        row.lastVisit ?? "",
      ]
        .map(csvCell)
        .join(";"),
    ),
  ];

  const csv = `\uFEFF${lines.join("\r\n")}`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="frequencia-${from}-a-${to}.csv"`,
    },
  });
}
