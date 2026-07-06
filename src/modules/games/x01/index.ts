import type { GameModule } from "@/core/types";
import { createX01Engine, type X01State } from "./engine";
import X01Screen from "./Screen";

export const x01Module: GameModule<X01State> = {
  id: "x01",
  name: "X01",
  icon: "🎯",
  shortDescription: "Der Klassiker: 501, 301 oder 701 – runter auf exakt 0.",
  rules:
    "Jeder Spieler startet mit der gewählten Punktzahl und zieht seine Würfe ab. " +
    "Wer zuerst exakt 0 erreicht, gewinnt das Leg. Bei Double Out muss der letzte Dart ein Doppel (oder Bullseye) sein, " +
    "bei Master Out ein Doppel oder Triple. Wer unter 0 (oder bei Double/Master Out auf 1) fällt, hat überworfen (Bust) – " +
    "die Aufnahme zählt nicht.",
  minPlayers: 1,
  maxPlayers: 8,
  supportsBots: true,
  metricLabel: "3-Dart-Average",
  options: [
    {
      type: "select",
      key: "startScore",
      label: "Startpunktzahl",
      choices: [
        { value: 301, label: "301" },
        { value: 501, label: "501" },
        { value: 701, label: "701" },
        { value: 1001, label: "1001" },
      ],
      default: 501,
    },
    {
      type: "select",
      key: "outMode",
      label: "Ausstieg",
      choices: [
        { value: "double", label: "Double Out" },
        { value: "single", label: "Single Out" },
        { value: "master", label: "Master Out" },
      ],
      default: "double",
    },
    {
      type: "select",
      key: "bestOfLegs",
      label: "Best of Legs",
      choices: [1, 3, 5, 7, 9, 11].map((n) => ({ value: n, label: String(n) })),
      default: 1,
    },
    {
      type: "select",
      key: "bestOfSets",
      label: "Best of Sets",
      choices: [1, 3, 5, 7].map((n) => ({ value: n, label: String(n) })),
      default: 1,
    },
  ],
  createEngine: createX01Engine,
  Screen: X01Screen,
};
