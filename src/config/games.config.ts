import type { GameModule } from "@/core/types";
import { x01Module } from "@/modules/games/x01";

/**
 * Central game registry. Adding a new mode = drop a module folder under
 * src/modules/games/<name> and add one line here — nothing else changes.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const GAME_MODULES: GameModule<any>[] = [x01Module];

export function getGameModule(id: string): GameModule | undefined {
  return GAME_MODULES.find((m) => m.id === id);
}
