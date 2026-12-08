import assert from "node:assert/strict";
import { test } from "node:test";
import { Chess } from "chess.js";
import { chooseMove } from "../src/lib/chess-bot.ts";

const seeded = (seed = 7) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test("the Serious bot captures an undefended queen", () => {
  const game = new Chess("rnbqkbnr/ppp1pppp/8/3Q4/8/8/PPPP1PPP/RNB1KBNR b KQkq - 0 2");
  assert.deepEqual(chooseMove(game, "serious", seeded()), { from: "d8", to: "d5" });
});

test("the Serious bot plays a mate in one", () => {
  const game = new Chess("rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq g3 0 2");
  const move = chooseMove(game, "serious", seeded());
  game.move(move);
  assert.ok(game.isCheckmate(), `expected mate, got ${JSON.stringify(move)}`);
});

for (const level of ["casual", "serious"]) {
  test(`the ${level} bot returns legal moves and leaves the position untouched`, () => {
    const random = seeded(11);
    const game = new Chess();
    for (let ply = 0; ply < 40 && !game.isGameOver(); ply++) {
      const before = game.fen();
      const move = chooseMove(game, level, random, 40);
      assert.equal(game.fen(), before);
      assert.doesNotThrow(() => game.move(move), `illegal move ${JSON.stringify(move)} in ${before}`);
    }
  });
}
