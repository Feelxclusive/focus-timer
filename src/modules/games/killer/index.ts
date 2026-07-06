import type { GameModule } from "@/core/types";
import { createKillerEngine, type KillerState } from "./engine";
import KillerScreen from "./Screen";

export const killerModule: GameModule<KillerState> = {
  id: "killer",
  name: "Killer",
  icon: "🔪",
  shortDescription: "Werde Killer, nimm den anderen ihre Leben – wer übrig bleibt, gewinnt.",
  rules:
    "Jeder Spieler bekommt eine zufällige Zahl und startet mit gleich vielen Leben. " +
    "Erst das eigene Doppel treffen, um Killer zu werden. Als Killer nimmt jeder Treffer auf das Doppel eines Gegners diesem ein Leben. " +
    "Achtung: Trifft ein Killer sein eigenes Doppel, verliert er selbst ein Leben. Letzter Überlebender gewinnt.",
  minPlayers: 2,
  maxPlayers: 8,
  supportsBots: true,
  metricLabel: "Abgenommene Leben",
  options: [{ type: "number", key: "lives", label: "Leben pro Spieler", min: 1, max: 9, step: 1, default: 3 }],
  createEngine: createKillerEngine,
  Screen: KillerScreen,
};
