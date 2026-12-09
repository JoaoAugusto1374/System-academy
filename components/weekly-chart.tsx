import type { WeeklyPoint } from "@/lib/types";
import { formatBRShort, weekdayShort } from "@/lib/date";

const WIDTH = 320;
const HEIGHT = 112;
const TOP = 16;
const BOTTOM = 88;

export function WeeklyChart({ points }: { points: WeeklyPoint[] }) {
  const max = Math.max(...points.map((point) => point.count), 1);
  const peak = points.reduce(
    (best, point) => (point.count > best.count ? point : best),
    points[0] ?? { date: "", label: "", count: 0 },
  );
  const peakIndex = points.findIndex((point) => point.date === peak.date);

  const coordinates = points.map((point, index) => {
    const x =
      points.length === 1 ? WIDTH / 2 : (index / (points.length - 1)) * WIDTH;
    const y = BOTTOM - (point.count / max) * (BOTTOM - TOP);
    return { x, y, ...point };
  });

  const line = coordinates
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`)
    .join(" ");
  const area = coordinates.length
    ? `${line} L${coordinates[coordinates.length - 1].x},${BOTTOM} L${coordinates[0].x},${BOTTOM} Z`
    : "";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink">Frequência Semanal</h3>
          <p className="text-[11px] text-muted">
            {peak.count > 0
              ? `Pico: ${peak.count} check-in${peak.count === 1 ? "" : "s"} · ${weekdayShort(peak.date)}`
              : "Sem registros no período"}
          </p>
        </div>
        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-semibold text-primary-dark">
          7 dias
        </span>
      </div>

      <div className="rounded-2xl bg-[#f7f9ff] px-3 pt-3 pb-2">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label="Gráfico de frequência dos últimos 7 dias"
        >
          <defs>
            <linearGradient id="fit-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[TOP, (TOP + BOTTOM) / 2, BOTTOM].map((y) => (
            <line
              key={y}
              x1="0"
              x2={WIDTH}
              y1={y}
              y2={y}
              stroke="#dbe3f2"
              strokeWidth="1"
              strokeDasharray="4 5"
            />
          ))}

          {area && <path d={area} fill="url(#fit-area)" />}
          {line && (
            <path
              d={line}
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {coordinates.map((point, index) => (
            <g key={point.date}>
              <circle
                cx={point.x}
                cy={point.y}
                r={index === peakIndex && peak.count > 0 ? 4.5 : 2.8}
                fill={index === peakIndex && peak.count > 0 ? "#1d4ed8" : "#ffffff"}
                stroke="#2563eb"
                strokeWidth="2"
              />
            </g>
          ))}
        </svg>

        <div className="mt-1 flex justify-between px-0.5">
          {points.map((point) => (
            <span
              key={point.date}
              title={formatBRShort(point.date)}
              className="text-[10px] font-medium text-[#8492ad]"
            >
              {point.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
