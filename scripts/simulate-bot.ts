/**
 * Tuning harness for bot.config.ts: simulates solo 501 double-out legs per
 * difficulty level and prints the resulting 3-dart average and checkout rate.
 * Run with: npx tsx scripts/simulate-bot.ts
 */
import { BOT_LEVELS } from "../src/modules/bot/bot.config";
import { simulateThrow } from "../src/modules/bot/botEngine";
import { createX01Engine } from "../src/modules/games/x01/engine";

const LEGS = 400;

for (const level of BOT_LEVELS) {
  const engine = createX01Engine({ startScore: 501, outMode: "double", bestOfLegs: 1, bestOfSets: 1 });
  let darts = 0;
  let points = 0;
  let coDarts = 0;
  let coHits = 0;
  for (let i = 0; i < LEGS; i++) {
    let state = engine.initialState([{ name: "bot", botLevelId: level.id }]);
    let guard = 0;
    while (!engine.isFinished(state) && guard++ < 2000) {
      state = engine.applyDart(state, simulateThrow(engine.botTarget(state), level));
    }
    const p = state.players[0];
    darts += p.dartsThrown;
    points += p.pointsScored;
    coDarts += p.checkoutDarts;
    coHits += p.checkoutHits;
  }
  const avg = ((points / darts) * 3).toFixed(1);
  const co = ((coHits / coDarts) * 100).toFixed(0);
  console.log(
    `${level.name.padEnd(18)} sigma=${String(level.sigmaMm).padEnd(5)} 3-dart-avg=${avg.padStart(5)}  checkout=${co.padStart(3)}%  (Ziel: ${level.targetAverage})`,
  );
}
