'use client';

import type { BusinessEntry } from './service';

/**
 * Balkendiagramm der letzten Monate: Ist-Umsatz als Balken (Serie-1-Blau),
 * Monatsziel als neutrale Referenzlinie pro Balken. Inline-SVG, keine Lib.
 */
export function MonthlyBars({ history }: { history: BusinessEntry[] }) {
  const entries = history.slice(-6);
  if (entries.length === 0) return null;

  const W = 320;
  const H = 120;
  const PAD_TOP = 16;
  const PAD_BOTTOM = 18;
  const plotH = H - PAD_TOP - PAD_BOTTOM;
  const max = Math.max(...entries.map((e) => Math.max(e.actual, e.goal))) * 1.05;
  const slot = W / entries.length;
  const barW = Math.min(28, slot * 0.5);

  const y = (v: number) => PAD_TOP + plotH - (v / max) * plotH;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      role="img"
      aria-label="Umsatz der letzten Monate im Vergleich zum Monatsziel"
    >
      {/* Grundlinie */}
      <line x1={0} y1={H - PAD_BOTTOM} x2={W} y2={H - PAD_BOTTOM} stroke="#383835" strokeWidth={1} />
      {entries.map((e, i) => {
        const cx = i * slot + slot / 2;
        const barH = Math.max(0, H - PAD_BOTTOM - y(e.actual));
        const monthLabel = new Date(`${e.month}-15T12:00:00`).toLocaleDateString('de-DE', {
          month: 'short',
        });
        const isCurrent = i === entries.length - 1;
        return (
          <g key={e.month}>
            <title>
              {monthLabel}: {Math.round(e.actual).toLocaleString('de-DE')} € von{' '}
              {Math.round(e.goal).toLocaleString('de-DE')} € Ziel
            </title>
            {/* Ist-Balken: abgerundetes Datenende oben, Basis auf der Grundlinie */}
            {barH > 0 && (
              <path
                d={roundedTopBar(cx - barW / 2, y(e.actual), barW, barH, Math.min(4, barH))}
                fill="#3987e5"
              />
            )}
            {/* Ziel-Referenzlinie (neutral, kein Serienton) */}
            <line
              x1={cx - barW / 2 - 4}
              x2={cx + barW / 2 + 4}
              y1={y(e.goal)}
              y2={y(e.goal)}
              stroke="#c3c2b7"
              strokeWidth={1.5}
              strokeDasharray="3 2"
            />
            {/* selektives Direktlabel: nur aktueller Monat */}
            {isCurrent && barH > 0 && (
              <text
                x={cx}
                y={y(e.actual) - 5}
                textAnchor="middle"
                fontSize={10}
                fill="#e6ebf2"
                fontWeight={600}
              >
                {Math.round(e.actual / 100) / 10} k€
              </text>
            )}
            <text
              x={cx}
              y={H - 5}
              textAnchor="middle"
              fontSize={10}
              fill="#8b96a8"
            >
              {monthLabel}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function roundedTopBar(x: number, y: number, w: number, h: number, r: number): string {
  return [
    `M ${x} ${y + h}`,
    `L ${x} ${y + r}`,
    `Q ${x} ${y} ${x + r} ${y}`,
    `L ${x + w - r} ${y}`,
    `Q ${x + w} ${y} ${x + w} ${y + r}`,
    `L ${x + w} ${y + h}`,
    'Z',
  ].join(' ');
}
