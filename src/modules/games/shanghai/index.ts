import type { GameModule } from "@/core/types";
import { createShanghaiEngine, type ShanghaiState } from "./engine";
import ShanghaiScreen from "./Screen";

export const shanghaiModule: GameModule<ShanghaiState> = {
  id: "shanghai",
  name: "Shanghai",
  icon: "🀄",
  shortDescription: "Punkte auf die Rundenzahl – Shanghai gewinnt sofort.",
  rules:
    "In jeder Runde zählt nur die Rundenzahl (Runde 1 → die 1, Runde 2 → die 2 …). Single, Double und Triple zählen entsprechend. " +
    "Wer Single, Double UND Triple der Rundenzahl in einer Aufnahme trifft, wirft ein Shanghai und gewinnt sofort. " +
    "Sonst gewinnt am Ende die höchste Punktzahl.",
  minPlayers: 1,
  maxPlayers: 8,
  supportsBots: true,
  metricLabel: "Punkte",
  options: [
    {
      type: "select",
      key: "to",
      label: "Runden",
      choices: [
        { value: 7, label: "1–7 (klassisch)" },
        { value: 10, label: "1–10" },
        { value: 20, label: "1–20" },
      ],
      default: 7,
    },
  ],
  createEngine: createShanghaiEngine,
  Screen: ShanghaiScreen,
};
