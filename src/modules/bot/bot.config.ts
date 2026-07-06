/**
 * Bot difficulty tuning lives entirely in this file.
 *
 * `sigmaMm` is the standard deviation (mm) of a 2D Gaussian scatter around
 * the aim point on a regulation board (double ring at 170 mm radius).
 * Smaller sigma = tighter grouping = stronger bot. `doubleSigmaFactor`
 * optionally tightens (<1) or loosens (>1) the scatter on finishing darts,
 * to model players who are better/worse under checkout pressure.
 *
 * The `targetAverage` strings are documentation for tuning, not used by code.
 */
export interface BotLevel {
  id: string;
  name: string;
  description: string;
  sigmaMm: number;
  doubleSigmaFactor: number;
  targetAverage: string;
}

export const BOT_LEVELS: BotLevel[] = [
  {
    id: "beginner",
    name: "Anfänger",
    description: "Wirft grob Richtung Scheibe – ideal für die ersten Spiele.",
    sigmaMm: 62,
    doubleSigmaFactor: 1.1,
    targetAverage: "≈ 20–30 Punkte / Aufnahme",
  },
  {
    id: "casual",
    name: "Kneipenspieler",
    description: "Trifft die Scheibe zuverlässig, die 20 mit etwas Glück.",
    sigmaMm: 45,
    doubleSigmaFactor: 1.05,
    targetAverage: "≈ 30–40 Punkte / Aufnahme",
  },
  {
    id: "club",
    name: "Vereinsspieler",
    description: "Solides Scoring, verwertet einfache Finishes.",
    sigmaMm: 30,
    doubleSigmaFactor: 1.0,
    targetAverage: "≈ 40–55 Punkte / Aufnahme",
  },
  {
    id: "advanced",
    name: "Fortgeschritten",
    description: "Konstantes Treble-Scoring, gefährlich auf Doppeln.",
    sigmaMm: 20,
    doubleSigmaFactor: 1.0,
    targetAverage: "≈ 60–80 Punkte / Aufnahme",
  },
  {
    id: "semipro",
    name: "Halbprofi",
    description: "Turnierniveau – lässt kaum Aufnahmen aus.",
    sigmaMm: 14.5,
    doubleSigmaFactor: 0.97,
    targetAverage: "≈ 80–95 Punkte / Aufnahme",
  },
  {
    id: "pro",
    name: "Profi",
    description: "PDC-Tour-Niveau. Viel Erfolg.",
    sigmaMm: 11,
    doubleSigmaFactor: 0.95,
    targetAverage: "≈ 95–105 Punkte / Aufnahme",
  },
];

export function getBotLevel(id: string): BotLevel {
  return BOT_LEVELS.find((l) => l.id === id) ?? BOT_LEVELS[0];
}
