import type { Chess, PieceSymbol } from "chess.js";
import type { ChessMove } from "./chess-game";

export const LEVELS = ["casual", "serious"] as const;
export type Level = (typeof LEVELS)[number];

const VALUE: Record<PieceSymbol, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const MATE = 100_000;
const TIME_BUDGET_MS = 250;
const MAX_DEPTH = 3;
const QUIESCENCE_DEPTH = 3;

/**
 * chess.js's public `moves()` builds notation for every move, which costs about 2ms a call.
 * Its internal generator is roughly fifty times faster, so the search uses it. The package is
 * pinned to an exact version, tests/chess-bot.test.mjs covers this path, and `chooseMove`
 * falls back to a random legal move if these internals ever change.
 */
type EngineMove = { from: number; to: number; piece: PieceSymbol; captured?: PieceSymbol; promotion?: PieceSymbol };
type Engine = Pick<Chess, "board" | "turn" | "isCheck"> & { _moves(): EngineMove[]; _makeMove(move: EngineMove): void; _undoMove(): unknown };
type Clock = { deadline: number; nodes: number };

class OutOfTime extends Error {}

const squareName = (square: number) => `${"abcdefgh"[square & 15]}${8 - (square >> 4)}`;

function toChessMove(move: EngineMove): ChessMove {
  return { from: squareName(move.from), to: squareName(move.to), ...(move.promotion ? { promotion: move.promotion } : {}) } as ChessMove;
}

/** Material plus a small pull towards the centre and pawn advancement, from the side to move's point of view. */
function evaluate(game: Engine) {
  let score = 0;
  const board = game.board();
  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 8; column++) {
      const piece = board[row][column];
      if (!piece) continue;
      const centre = (Math.min(column, 7 - column) + Math.min(row, 7 - row)) * 4;
      const advance = piece.type === "p" ? (piece.color === "w" ? 6 - row : row - 1) * 6 : 0;
      const placement = piece.type === "k" || piece.type === "r" ? 0 : centre;
      const value = VALUE[piece.type] + placement + advance;
      score += piece.color === "w" ? value : -value;
    }
  }
  return game.turn() === "w" ? score : -score;
}

/** Most valuable victim first, so alpha-beta cuts early. */
function ordered(moves: EngineMove[]) {
  const weight = (move: EngineMove) => (move.captured ? 10 * VALUE[move.captured] - VALUE[move.piece] : 0) + (move.promotion ? 800 : 0);
  return moves.sort((a, b) => weight(b) - weight(a));
}

function tick(clock: Clock) {
  if (++clock.nodes % 64 === 0 && performance.now() > clock.deadline) throw new OutOfTime();
}

/** Plays a move, scores the reply from the opponent's side, and always restores the position. */
function visit(game: Engine, move: EngineMove, score: () => number) {
  game._makeMove(move);
  try {
    return -score();
  } finally {
    game._undoMove();
  }
}

/** Follows captures past the search horizon, so the bot does not grab a defended piece. */
function quiesce(game: Engine, alpha: number, beta: number, depth: number, clock: Clock): number {
  tick(clock);
  const standing = evaluate(game);
  if (depth === 0 || standing >= beta) return standing;
  let best = Math.max(alpha, standing);
  for (const move of ordered(game._moves().filter(candidate => candidate.captured))) {
    const score = visit(game, move, () => quiesce(game, -beta, -best, depth - 1, clock));
    if (score >= beta) return score;
    if (score > best) best = score;
  }
  return best;
}

function search(game: Engine, depth: number, alpha: number, beta: number, clock: Clock): number {
  tick(clock);
  const moves = game._moves();
  if (!moves.length) return game.isCheck() ? -MATE - depth : 0;
  if (depth === 0) return quiesce(game, alpha, beta, QUIESCENCE_DEPTH, clock);
  let best = alpha;
  for (const move of ordered(moves)) {
    const score = visit(game, move, () => search(game, depth - 1, -beta, -best, clock));
    if (score >= beta) return score;
    if (score > best) best = score;
  }
  return best;
}

function searchMove(game: Engine, random: () => number, budgetMs: number): ChessMove | undefined {
  const moves = ordered(game._moves());
  const clock = { deadline: performance.now() + budgetMs, nodes: 0 };
  let scored: { move: EngineMove; score: number }[] = [];
  // Deepen one ply at a time and keep the last depth that finished inside the time budget.
  for (let depth = 0; depth < MAX_DEPTH; depth++) {
    try {
      scored = moves.map(move => ({ move, score: visit(game, move, () => search(game, depth, -MATE * 2, MATE * 2, clock)) }));
    } catch (error) {
      if (!(error instanceof OutOfTime)) throw error;
      break;
    }
  }
  if (!scored.length) return undefined;
  const top = Math.max(...scored.map(entry => entry.score));
  // Choosing among near-equal moves keeps games from repeating.
  const candidates = scored.filter(entry => entry.score >= top - 12);
  return toChessMove(candidates[Math.floor(random() * candidates.length)].move);
}

/** Picks the bot's move. Casual plays any legal move; Serious runs a short, time-boxed alpha-beta search. */
export function chooseMove(game: Chess, level: Level, random: () => number = Math.random, budgetMs = TIME_BUDGET_MS): ChessMove {
  if (level === "serious") {
    try {
      const choice = searchMove(game as unknown as Engine, random, budgetMs);
      if (choice) return choice;
    } catch {
      // Fall through to a random legal move.
    }
  }
  const moves = game.moves({ verbose: true });
  const { from, to, promotion } = moves[Math.floor(random() * moves.length)];
  return { from, to, promotion } as ChessMove;
}
