import type { GameModule, GameScreenProps } from "@/core/types";
import TargetRoundsScreen from "../shared/TargetRoundsScreen";
import {
  anyDoubleTarget,
  anyTrebleTarget,
  bullTarget,
  createTargetRoundsEngine,
  numberTarget,
  type TargetRoundsState,
} from "../shared/targetRounds";

/** Classic Bermuda Triangle sequence: 12–14, Doppel, 15–17, Triple, 18–20, Bull. */
const TARGETS = [
  numberTarget(12),
  numberTarget(13),
  numberTarget(14),
  anyDoubleTarget,
  numberTarget(15),
  numberTarget(16),
  numberTarget(17),
  anyTrebleTarget,
  numberTarget(18),
  numberTarget(19),
  numberTarget(20),
  bullTarget,
];

function BermudaScreen(props: GameScreenProps<TargetRoundsState>) {
  return <TargetRoundsScreen {...props} targets={TARGETS} />;
}

export const bermudaModule: GameModule<TargetRoundsState> = {
  id: "bermuda",
  name: "Bermuda Triangle",
  icon: "🔺",
  shortDescription: "12 bis Bull durchs Dreieck – verfehlen halbiert.",
  rules:
    "Zwölf Runden mit fester Zielfolge: 12, 13, 14, ein beliebiges Doppel, 15, 16, 17, ein beliebiges Triple, 18, 19, 20, Bull. " +
    "Nur Zieltreffer zählen. Eine Aufnahme ohne Treffer halbiert den Punktestand (aufgerundet). Höchste Punktzahl gewinnt.",
  minPlayers: 1,
  maxPlayers: 8,
  supportsBots: true,
  metricLabel: "Punkte",
  options: [],
  createEngine: () => createTargetRoundsEngine(TARGETS),
  Screen: BermudaScreen,
};
