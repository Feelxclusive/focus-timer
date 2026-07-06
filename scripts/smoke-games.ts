/**
 * End-to-end engine smoke test: two bots play every registered mode to
 * completion. Fails loudly on infinite games or engine crashes.
 * Run with: npx tsx scripts/smoke-games.ts
 */
import { GAME_MODULES } from "../src/config/games.config";
import { defaultConfig, type MatchPlayer } from "../src/core/types";
import { getBotLevel } from "../src/modules/bot/bot.config";
import { simulateThrow } from "../src/modules/bot/botEngine";

let failures = 0;

for (const mod of GAME_MODULES) {
  const nPlayers = Math.max(2, mod.minPlayers);
  const players: MatchPlayer[] = Array.from({ length: nPlayers }, (_, i) => ({
    name: `Bot ${i + 1}`,
    botLevelId: i === 0 ? "club" : "casual",
  }));
  const config = { ...defaultConfig(mod), seed: 42 };
  try {
    for (let run = 0; run < 25; run++) {
      const engine = mod.createEngine(config);
      let state = engine.initialState(players);
      let guard = 0;
      while (!engine.isFinished(state) && guard++ < 5000) {
        const level = getBotLevel(players[engine.currentPlayerIndex(state)].botLevelId!);
        state = engine.applyDart(state, simulateThrow(engine.botTarget(state), level));
      }
      if (!engine.isFinished(state)) throw new Error(`game did not finish within ${guard} darts`);
      engine.summaries(state, players); // must not throw
      const w = engine.winnerIndex(state);
      if (w !== null && (w < 0 || w >= nPlayers)) throw new Error(`invalid winner index ${w}`);
    }
    console.log(`✓ ${mod.name}`);
  } catch (e) {
    failures++;
    console.error(`✗ ${mod.name}: ${(e as Error).message}`);
  }
}

if (failures > 0) process.exit(1);
console.log("Alle Modi ok.");
