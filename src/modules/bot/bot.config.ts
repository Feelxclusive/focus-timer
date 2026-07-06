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
  /**
   * Weaker players don't aim trebles while scoring — they go for the fat
   * single bed. When true, a "treble" aim is downgraded to the single bed
   * of the same segment (finishing darts are unaffected).
   */
  safeScoring: boolean;
  targetAverage: string;
}

export const BOT_LEVELS: BotLevel[] = [
  {
    id: "beginner",
    name: "Anfänger",
    description: "Wirft grob Richtung Scheibe – ideal für die ersten Spiele.",
    sigmaMm: 34,
    doubleSigmaFactor: 1.1,
    safeScoring: true,
    targetAverage: "≈ 20–30 Punkte / Aufnahme",
  },
  {
    id: "casual",
    name: "Kneipenspieler",
    description: "Trifft die Scheibe zuverlässig, die 20 mit etwas Glück.",
    sigmaMm: 22,
    doubleSigmaFactor: 1.05,
    safeScoring: false,
    targetAverage: "≈ 30–40 Punkte / Aufnahme",
  },
  {
    id: "club",
    name: "Vereinsspieler",
    description: "Solides Scoring, verwertet einfache Finishes.",
    sigmaMm: 15,
    doubleSigmaFactor: 1.0,
    safeScoring: false,
    targetAverage: "≈ 40–55 Punkte / Aufnahme",
  },
  {
    id: "advanced",
    name: "Fortgeschritten",
    description: "Konstantes Treble-Scoring, gefährlich auf Doppeln.",
    sigmaMm: 10.5,
    doubleSigmaFactor: 1.0,
    safeScoring: false,
    targetAverage: "≈ 60–80 Punkte / Aufnahme",
  },
  {
    id: "semipro",
    name: "Halbprofi",
    description: "Turnierniveau – lässt kaum Aufnahmen aus.",
    sigmaMm: 8,
    doubleSigmaFactor: 0.97,
    safeScoring: false,
    targetAverage: "≈ 80–95 Punkte / Aufnahme",
  },
  {
    id: "pro",
    name: "Profi",
    description: "PDC-Tour-Niveau. Viel Erfolg.",
    sigmaMm: 6.3,
    doubleSigmaFactor: 0.95,
    safeScoring: false,
    targetAverage: "≈ 95–105 Punkte / Aufnahme",
  },
];

export function getBotLevel(id: string): BotLevel {
  return BOT_LEVELS.find((l) => l.id === id) ?? BOT_LEVELS[0];
}
