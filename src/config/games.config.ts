import type { GameModule } from "@/core/types";
import { x01Module } from "@/modules/games/x01";
import { cricketModule } from "@/modules/games/cricket";
import { aroundTheClockModule } from "@/modules/games/around-the-clock";
import { shanghaiModule } from "@/modules/games/shanghai";
import { killerModule } from "@/modules/games/killer";
import { halveItModule } from "@/modules/games/halve-it";
import { bermudaModule } from "@/modules/games/bermuda";
import { jdcModule } from "@/modules/games/jdc";

/**
 * Central game registry. Adding a new mode = drop a module folder under
 * src/modules/games/<name> and add one line here — nothing else changes.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const GAME_MODULES: GameModule<any>[] = [
  x01Module,
  cricketModule,
  aroundTheClockModule,
  shanghaiModule,
  killerModule,
  halveItModule,
  bermudaModule,
  jdcModule,
];

export function getGameModule(id: string): GameModule | undefined {
  return GAME_MODULES.find((m) => m.id === id);
}
