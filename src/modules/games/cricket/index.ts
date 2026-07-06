import type { GameModule } from "@/core/types";
import { createCricketEngine, type CricketState } from "./engine";
import CricketScreen from "./Screen";

export const cricketModule: GameModule<CricketState> = {
  id: "cricket",
  name: "Cricket",
  icon: "🦗",
  shortDescription: "15–20 & Bull dreimal treffen – Standard oder Cut-Throat.",
  rules:
    "Es zählen nur 15–20 und Bull. Jede Zahl muss dreimal getroffen werden (Doppel = 2, Triple = 3 Treffer). " +
    "Wer eine Zahl geschlossen hat, punktet mit weiteren Treffern darauf, solange ein Gegner sie noch offen hat. " +
    "Cut-Throat: Punkte werden stattdessen den Gegnern mit offener Zahl aufgebrummt – am Ende gewinnt, wer alles zu hat " +
    "und die wenigsten Punkte kassiert hat.",
  minPlayers: 2,
  maxPlayers: 4,
  supportsBots: true,
  metricLabel: "Marks pro Runde (MPR)",
  options: [
    {
      type: "select",
      key: "variant",
      label: "Variante",
      choices: [
        { value: "standard", label: "Standard" },
        { value: "cutthroat", label: "Cut-Throat" },
      ],
      default: "standard",
    },
  ],
  createEngine: createCricketEngine,
  Screen: CricketScreen,
};
