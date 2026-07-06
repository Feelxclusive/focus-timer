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

const TARGETS = [
  numberTarget(15),
  numberTarget(16),
  anyDoubleTarget,
  numberTarget(17),
  numberTarget(18),
  anyTrebleTarget,
  numberTarget(19),
  numberTarget(20),
  bullTarget,
];

function HalveItScreen(props: GameScreenProps<TargetRoundsState>) {
  return <TargetRoundsScreen {...props} targets={TARGETS} />;
}

export const halveItModule: GameModule<TargetRoundsState> = {
  id: "halve-it",
  name: "High-Low (Halve It)",
  icon: "➗",
  shortDescription: "Ziel treffen oder Punkte halbieren – 9 Runden Nervenkitzel.",
  rules:
    "Jede Runde hat ein Ziel (15, 16, Doppel, 17, 18, Triple, 19, 20, Bull). Nur Treffer aufs Ziel zählen als Punkte. " +
    "Bleibt eine Aufnahme komplett ohne Zieltreffer, wird der Punktestand halbiert (aufgerundet). " +
    "Nach der letzten Runde gewinnt die höchste Punktzahl.",
  minPlayers: 1,
  maxPlayers: 8,
  supportsBots: true,
  metricLabel: "Punkte",
  options: [],
  createEngine: () => createTargetRoundsEngine(TARGETS),
  Screen: HalveItScreen,
};
