import type { GameModule } from "@/core/types";
import { createAtcEngine, type AtcState } from "./engine";
import AtcScreen from "./Screen";

export const aroundTheClockModule: GameModule<AtcState> = {
  id: "around-the-clock",
  name: "Around the Clock",
  icon: "🕐",
  shortDescription: "1 bis 20 der Reihe nach – wer zuerst durch ist, gewinnt.",
  rules:
    "Triff die Zahlen 1 bis 20 (und optional Bull) der Reihe nach. Erst nach einem Treffer geht es zur nächsten Zahl. " +
    "In der Doubles-/Trebles-Variante zählen nur Doppel- bzw. Triple-Treffer. Wer zuerst alle Ziele abgeräumt hat, gewinnt.",
  minPlayers: 1,
  maxPlayers: 8,
  supportsBots: true,
  metricLabel: "Treffer",
  options: [
    {
      type: "select",
      key: "variant",
      label: "Variante",
      choices: [
        { value: "single", label: "Singles (jeder Treffer)" },
        { value: "double", label: "Nur Doubles" },
        { value: "treble", label: "Nur Trebles" },
      ],
      default: "single",
    },
    { type: "toggle", key: "includeBull", label: "Bull als letztes Ziel", default: true },
  ],
  createEngine: createAtcEngine,
  Screen: AtcScreen,
};
