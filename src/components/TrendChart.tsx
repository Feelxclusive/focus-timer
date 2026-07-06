"use client";

/**
 * Single-series trend line (metric per game, chronological). Follows the
 * dataviz ground rules: one axis, thin 2px line, recessive grid, no legend
 * for a single series (the heading above names it), direct label on the
 * latest value, per-point native tooltips; the game list below the chart
 * doubles as the table view.
 */
export default function TrendChart({ points, label }: { points: { date: number; value: number }[]; label: string }) {
  if (points.length < 2) {
    return (
      <div className="flex h-32 items-center justify-center rounded-xl bg-surface-900 text-sm text-gray-500">
        Mindestens 2 Spiele nötig für den Verlauf.
      </div>
    );
  }

  const W = 640;
  const H = 200;
  const PAD = { l: 42, r: 46, t: 14, b: 22 };
  const vals = points.map((p) => p.value);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const span = hi - lo || 1;
  const yMin = Math.max(0, lo - span * 0.15);
  const yMax = hi + span * 0.15;
  const x = (i: number) => PAD.l + (i / (points.length - 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - (v - yMin) / (yMax - yMin)) * (H - PAD.t - PAD.b);

  const ticks = [yMin, (yMin + yMax) / 2, yMax];
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const last = points[points.length - 1];
  const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${label} über ${points.length} Spiele`}>
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="#232937" strokeWidth="1" />
          <text x={PAD.l - 6} y={y(t) + 3.5} textAnchor="end" fontSize="11" fill="#6b7280">
            {fmt(t)}
          </text>
        </g>
      ))}
      <path d={path} fill="none" stroke="#c3f53c" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.value)} r="3.5" fill="#c3f53c" />
          {/* oversized invisible hit target with native tooltip */}
          <circle cx={x(i)} cy={y(p.value)} r="10" fill="transparent">
            <title>{`${new Date(p.date).toLocaleDateString("de-DE")}: ${fmt(p.value)}`}</title>
          </circle>
        </g>
      ))}
      <text x={x(points.length - 1) + 8} y={y(last.value) + 4} fontSize="12" fontWeight="700" fill="#e5e7eb">
        {fmt(last.value)}
      </text>
      <text x={PAD.l} y={H - 6} fontSize="11" fill="#6b7280">
        {new Date(points[0].date).toLocaleDateString("de-DE")}
      </text>
      <text x={W - PAD.r} y={H - 6} textAnchor="end" fontSize="11" fill="#6b7280">
        {new Date(last.date).toLocaleDateString("de-DE")}
      </text>
    </svg>
  );
}
