import type { GameModule } from "@/core/types";
import { createJdcEngine, type JdcState } from "./engine";
import JdcScreen from "./Screen";

export const jdcModule: GameModule<JdcState> = {
  id: "jdc",
  name: "JDC Challenge",
  icon: "🏅",
  shortDescription: "Offizielle JDC-Trainingsroutine mit Notenskala – tracke deinen Skill.",
  rules:
    "Teil 1: Shanghai-Runden auf 10–15 (je 3 Darts, nur die Zielzahl zählt, Shanghai = +100 Bonus).\n" +
    "Teil 2: Je 1 Dart auf die Doppel 1–20 (Treffer = 50 Punkte) und zum Abschluss aufs Bullseye (50 + 50 Bonus).\n" +
    "Teil 3: Shanghai-Runden auf 15–20.\n" +
    "Gesamtscore auf der offiziellen JDC-Skala: Weiß 0–149, Lila 150–299, Gelb 300–449, Grün 450–599, Blau 600–699, Rot 700–849, Schwarz 850+.",
  minPlayers: 1,
  maxPlayers: 4,
  supportsBots: true,
  metricLabel: "JDC-Score",
  options: [],
  createEngine: createJdcEngine,
  Screen: JdcScreen,
};
