"use client";

import { Chess, type PieceSymbol, type Square } from "chess.js";
import { ArrowUpDown, ChessKnight, Download, Mail, Trophy, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { LEVELS, type Level } from "@/lib/chess-bot";
import { isChessMove, MAX_GAME_PLIES, PROMOTIONS, type ChessMove } from "@/lib/chess-game";
import { ChessBoard, focusSquare, pieceNames } from "./chess-board";
import { ChessPiece } from "./pieces";
import styles from "./chess.module.css";

const BOT_MOVE_PAUSE_MS = 400;
const COMPACT_QUERY = "(max-width: 767px)";
const FOCUSABLE = 'button:not([disabled]):not([tabindex="-1"]), a[href], [tabindex="0"]';
const STORAGE_KEY = "portfolio-chess";
const PIECE_ORDER: PieceSymbol[] = ["q", "r", "b", "n", "p"];
const PIECE_VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const LEVEL_LABELS: Record<Level, string> = { casual: "Casual", serious: "Serious" };

type Saved = { history: ChessMove[]; level: Level; flipped: boolean };
type Outcome = { kind: "win" | "loss" | "draw"; title: string; detail?: string };

function waitForBotPace(startedAt: number, signal: AbortSignal) {
  const remaining = BOT_MOVE_PAUSE_MS - (performance.now() - startedAt);
  if (remaining <= 0 || signal.aborted) return;

  return new Promise<void>(resolve => {
    function finish() {
      window.clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    }

    const timer = window.setTimeout(finish, remaining);
    signal.addEventListener("abort", finish, { once: true });
  });
}

function replay(history: readonly ChessMove[]) {
  const game = new Chess();
  for (const move of history) game.move(move);
  return game;
}

/** The saved game, or null when storage is unavailable, empty or holds anything that is not a legal game. */
function loadSaved(): Saved | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const { history, level, flipped } = data as Record<string, unknown>;
    if (!Array.isArray(history) || history.length >= MAX_GAME_PLIES || !history.every(isChessMove)) return null;
    replay(history);
    return { history, level: level === "serious" ? "serious" : "casual", flipped: flipped === true };
  } catch {
    return null;
  }
}

function save(state: Saved) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private browsing or a full quota: the game simply is not kept.
  }
}

function gameOutcome(game: Chess, moveCount: number): Outcome | undefined {
  if (game.isCheckmate()) {
    return game.turn() === "b"
      ? { kind: "win", title: "Checkmate. You got me!" }
      : { kind: "loss", title: "Checkmate. Guess you’re hiring me." };
  }
  const detail = game.isStalemate() ? "Draw by stalemate."
    : game.isThreefoldRepetition() ? "Draw by threefold repetition."
    : game.isInsufficientMaterial() ? "Draw by insufficient material."
    : game.isDrawByFiftyMoves() ? "Draw by the fifty-move rule."
    : moveCount >= MAX_GAME_PLIES ? "This game reached the move limit."
    : undefined;
  return detail ? { kind: "draw", title: "Draw. Let’s talk anyway.", detail } : undefined;
}

function describeCaptures(pieces: PieceSymbol[]) {
  if (!pieces.length) return "nothing";
  return PIECE_ORDER.flatMap(type => {
    const count = pieces.filter(piece => piece === type).length;
    return count ? [`${count} ${pieceNames[type].toLowerCase()}${count > 1 ? "s" : ""}`] : [];
  }).join(", ");
}

/** One side's row beside the board: who it is, what they have captured, and their material lead. */
function Tray({ name, side, captures, lead, thinking }: { name: string; side: "w" | "b"; captures: PieceSymbol[]; lead: number; thinking?: boolean }) {
  const sorted = PIECE_ORDER.flatMap(type => captures.filter(piece => piece === type));
  return (
    <div className={styles.tray}>
      <span className={styles.trayName}>{name}</span>
      <span className="sr-only">has captured {describeCaptures(captures)}.</span>
      <span className={styles.trayPieces} aria-hidden="true">
        {sorted.map((type, index) => <ChessPiece key={`${type}${index}`} className={styles.trayPiece} type={type} side={side === "w" ? "b" : "w"} />)}
        {lead > 0 && <span className={styles.trayLead}>+{lead}</span>}
      </span>
      {thinking && <span className={styles.thinking} aria-hidden="true">thinking<i /><i /><i /></span>}
    </div>
  );
}

export default function ChessGame({ cv, email }: { cv?: string; email?: string }) {
  const [history, setHistory] = useState<ChessMove[]>([]);
  const [selected, setSelected] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<ChessMove | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [level, setLevel] = useState<Level>("casual");
  const [flipped, setFlipped] = useState(false);
  // Storage is read after hydration, so the first paint always matches the server.
  const [restored, setRestored] = useState(false);
  // Below 768px the board lives in a bottom sheet, opened from a button in the hero.
  const [compact, setCompact] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const request = useRef<AbortController | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const firstPromotion = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const [sound, setSound] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const moveList = useRef<HTMLOListElement>(null);

  // Create audio only in response to the visitor turning it on.
  function toggleSound() {
    if (sound) {
      setSound(false);
      void audio.current?.suspend();
      return;
    }
    if (!window.AudioContext) return;
    const context = audio.current ?? new AudioContext();
    audio.current = context;
    void context.resume().then(() => setSound(true)).catch(() => setSound(false));
  }

  useEffect(() => () => {
    void audio.current?.close();
    audio.current = null;
  }, []);

  async function requestBotMove(nextHistory: ChessMove[], botLevel: Level) {
    if (request.current) return;
    const controller = new AbortController();
    const startedAt = performance.now();
    request.current = controller;
    setWaiting(true);
    setFailed(false);

    const timeout = window.setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch("/api/chess/move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: nextHistory, level: botLevel }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Bot request failed");
      const payload: unknown = await response.json();
      if (request.current !== controller) return;
      if (!payload || typeof payload !== "object" || !("move" in payload)) throw new Error("Invalid bot reply");

      const position = replay(nextHistory);
      if (position.isGameOver() && payload.move === null) return;
      if (position.isGameOver() || !isChessMove(payload.move)) throw new Error("Invalid bot move");

      const actual = position.move(payload.move);
      if (actual.promotion !== payload.move.promotion) throw new Error("Invalid bot promotion");
      await waitForBotPace(startedAt, controller.signal);
      if (request.current !== controller) return;
      controller.signal.throwIfAborted();
      setHistory([...nextHistory, payload.move]);
    } catch {
      if (request.current === controller) setFailed(true);
    } finally {
      window.clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        setWaiting(false);
      }
    }
  }

  useEffect(() => {
    function restore() {
      const saved = loadSaved();
      if (saved) {
        setHistory(saved.history);
        setLevel(saved.level);
        setFlipped(saved.flipped);
        // A game saved while the bot was thinking resumes with the bot's reply.
        const position = replay(saved.history);
        if (position.turn() === "b" && !position.isGameOver()) void requestBotMove(saved.history, saved.level);
      }
      setRestored(true);
    }
    restore();
    return () => {
      const pending = request.current;
      request.current = null;
      pending?.abort();
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia(COMPACT_QUERY);
    const sync = () => {
      setCompact(query.matches);
      if (!query.matches) setSheetOpen(false);
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Animate only a fresh board, once per tab, including the first mobile opening.
  useEffect(() => {
    if (!restored || !grid.current || (compact && !sheetOpen) || history.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("chess-intro")) return;
      sessionStorage.setItem("chess-intro", "played");
    } catch { return; }
    const animations = Array.from(grid.current.querySelectorAll<SVGElement>("[data-piece]"), (piece, i) =>
      piece.animate([
        { transform: `translateY(${piece.dataset.side === "w" ? 28 : -28}%)`, opacity: .35 },
        { transform: "translateY(0)", opacity: 1 },
      ], { duration: 380, delay: (i % 8) * 36 + (piece.dataset.piece === "p" ? 95 : 0), easing: "cubic-bezier(.2,.7,.3,1)", fill: "backwards" })
    );
    return () => animations.forEach(animation => animation.cancel());
  }, [restored, compact, sheetOpen, history]);

  const modal = compact && sheetOpen;
  useEffect(() => {
    if (!modal) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    closer.current?.focus({ preventScroll: true });
    return () => { root.style.overflow = previous; };
  }, [modal]);

  useEffect(() => {
    if (promotion) firstPromotion.current?.focus();
  }, [promotion]);

  const game = useMemo(() => replay(history), [history]);
  const outcome = gameOutcome(game, history.length);
  const locked = Boolean(outcome || waiting || promotion || game.turn() !== "w");
  const moves = selected ? game.moves({ square: selected, verbose: true }) : [];
  const targets = new Set(moves.map(move => move.to));
  const lastMove = history.at(-1);
  const finished = Boolean(outcome);

  const playedPly = useRef(0);
  useEffect(() => {
    const moved = history.length > playedPly.current;
    playedPly.current = history.length;
    const context = audio.current;
    if (!sound || !context || !moved || (compact && !sheetOpen)) return;
    const notes = outcome?.kind === "win" ? [523, 659, 784, 1047] : [game.turn() === "b" ? 392 : 294];
    notes.forEach((frequency, i) => {
      const start = context.currentTime + i * .105;
      const tone = context.createOscillator();
      const gain = context.createGain();
      tone.frequency.value = frequency;
      tone.type = "triangle";
      gain.gain.setValueAtTime(.001, start);
      gain.gain.exponentialRampToValueAtTime(.11, start + .005);
      gain.gain.exponentialRampToValueAtTime(.001, start + .13);
      tone.connect(gain).connect(context.destination);
      tone.start(start);
      tone.stop(start + .14);
    });
  }, [history.length, game, outcome?.kind, sound, compact, sheetOpen]);

  // Only an unfinished game is kept; the level and orientation are always remembered.
  useEffect(() => {
    if (restored) save({ history: finished ? [] : history, level, flipped });
  }, [restored, history, level, flipped, finished]);

  const { notation, captures, lead } = useMemo(() => {
    const taken: Record<"w" | "b", PieceSymbol[]> = { w: [], b: [] };
    const played = game.history({ verbose: true });
    for (const move of played) if (move.captured) taken[move.color].push(move.captured);
    let balance = 0;
    for (const row of game.board()) for (const piece of row) if (piece) balance += (piece.color === "w" ? 1 : -1) * PIECE_VALUE[piece.type];
    const rows: [string, string | undefined][] = [];
    for (let index = 0; index < played.length; index += 2) rows.push([played[index].san, played[index + 1]?.san]);
    return { notation: rows, captures: taken, lead: balance };
  }, [game]);

  useEffect(() => {
    const list = moveList.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [notation.length]);

  function closeSheet() {
    setSheetOpen(false);
    launcher.current?.focus({ preventScroll: true });
  }

  /** Keeps Tab inside the open sheet and lets Escape close it once nothing on the board is pending. */
  function trapFocus(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!modal) return;
    if (event.key === "Escape") {
      if (promotion) return;
      event.stopPropagation();
      if (selected) setSelected(null);
      else closeSheet();
      return;
    }
    if (event.key !== "Tab" || !sheet.current) return;
    const focusable = Array.from(sheet.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(element => element.getClientRects().length > 0);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function play(move: ChessMove) {
    const nextHistory = [...history, move];
    setHistory(nextHistory);
    setSelected(null);
    setPromotion(null);
    if (!replay(nextHistory).isGameOver() && nextHistory.length < MAX_GAME_PLIES) void requestBotMove(nextHistory, level);
  }

  function pickSquare(square: Square) {
    if (locked || request.current) return;
    const move = moves.find(candidate => candidate.to === square);
    if (move) {
      const pending = { from: move.from, to: move.to };
      if (move.promotion) setPromotion(pending);
      else play(pending);
      return;
    }
    setSelected(selected !== square && game.get(square)?.color === "w" ? square : null);
  }

  function newGame() {
    const pending = request.current;
    request.current = null;
    pending?.abort();
    setHistory([]);
    setSelected(null);
    setPromotion(null);
    setWaiting(false);
    setFailed(false);
  }

  function cancelPromotion() {
    if (promotion) focusSquare(grid.current, promotion.from);
    setPromotion(null);
  }

  const status = outcome?.title
    ?? (promotion ? "Choose a piece for your pawn." : null)
    ?? (waiting ? "Bot is thinking…" : null)
    ?? (failed ? "The bot didn’t reply. Your move is still on the board." : null)
    ?? (game.isCheck() ? "You’re in check. Your move." : null)
    ?? (lastMove ? `Bot played ${lastMove.from} to ${lastMove.to}. Your move.` : "You're White. Your move.");

  // The result ties back to the wager: a win or a draw invites an email, a loss offers the CV.
  const mail = email ? { href: `mailto:${email}`, label: "Email me", icon: Mail, download: false } : undefined;
  const resume = cv ? { href: cv, label: "Download CV", icon: Download, download: true } : undefined;
  const action = outcome?.kind === "loss" ? resume ?? mail : mail ?? resume;
  const top = flipped ? "w" : "b";
  const bottom = flipped ? "b" : "w";
  const tray = (side: "w" | "b") => (
    <Tray
      name={side === "w" ? "You" : "Bot"}
      side={side}
      captures={captures[side]}
      lead={side === "w" ? lead : -lead}
      thinking={side === "b" && waiting}
    />
  );

  return (
    <section className={styles.game} aria-labelledby="hero-chess-title">
      <div className={styles.launch}>
        <button ref={launcher} className="button secondary" type="button" aria-haspopup="dialog" aria-expanded={sheetOpen} aria-controls="chess-sheet" onClick={() => setSheetOpen(true)}>
          <ChessKnight size={18} strokeWidth={1.5} aria-hidden="true" />Play me at chess
        </button>
        <p aria-hidden="true">If I win, you hire me. If you win, I&apos;ll settle for an interview.</p>
      </div>
      {modal && <div className={styles.backdrop} onClick={closeSheet} />}
      <div
        ref={sheet}
        id="chess-sheet"
        className={styles.sheet}
        data-open={sheetOpen || undefined}
        role={modal ? "dialog" : undefined}
        aria-modal={modal || undefined}
        aria-labelledby={modal ? "hero-chess-title" : undefined}
        onKeyDown={trapFocus}
      >
        <button ref={closer} className={styles.close} type="button" aria-label="Close the chess board" onClick={closeSheet}><X size={20} aria-hidden="true" /></button>
        <div className={styles.heading}>
          <h2 id="hero-chess-title">Up for a challenge?</h2>
          <button className={styles.reset} type="button" onClick={newGame}>New game</button>
        </div>
        <p className={styles.subtitle}>If I win, you hire me. If you win, I&apos;ll settle for an interview.</p>
        <p id="chess-instructions" className="sr-only">Play White against the bot. Use the arrow keys to move between squares. Press Enter or Space to select a piece or move it. Press Escape to clear a selection.</p>
        <div className={styles.toolbar}>
          <div className={styles.levels} role="radiogroup" aria-label="Difficulty">
            {LEVELS.map(option => (
              <button key={option} type="button" role="radio" aria-checked={level === option} onClick={() => setLevel(option)}>{LEVEL_LABELS[option]}</button>
            ))}
          </div>
          <button className={styles.flip} type="button" aria-label="Move sounds" aria-pressed={sound}
            title={sound ? "Mute moves" : "Enable move sounds"} onClick={toggleSound}>
            {sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <button className={styles.flip} type="button" aria-label="Flip board" aria-pressed={flipped} title="Flip board" onClick={() => setFlipped(!flipped)}>
            <ArrowUpDown size={17} aria-hidden="true" />
          </button>
        </div>
        {tray(top)}
        <div className={styles.boardWrap} data-surface="dark">
          <ChessBoard
            game={game}
            selected={selected}
            targets={targets}
            lastMove={lastMove}
            locked={locked}
            flipped={flipped}
            grid={grid}
            onSelect={pickSquare}
            onClear={() => setSelected(null)}
          />
          {outcome && (
            <div className={styles.result} data-kind={outcome.kind}>
              {outcome.kind === "win" && <Trophy className={styles.trophy} size={34} aria-hidden="true" />}
              <p className={styles.resultTitle}>{outcome.title}</p>
              {outcome.kind === "win" && <p className={styles.resultDetail}>
                You beat my bot in {notation.length} {notation.length === 1 ? "move" : "moves"}. How about that interview? — Awab
              </p>}
              {outcome.detail && <p className={styles.resultDetail}>{outcome.detail}</p>}
              <div className={styles.resultActions}>
                {action && <a className="button primary" href={action.href} download={action.download || undefined}><action.icon size={17} aria-hidden="true" />{action.label}</a>}
                <button className={styles.reset} type="button" onClick={newGame}>New game</button>
              </div>
            </div>
          )}
        </div>
        {tray(bottom)}
        <div className={styles.feedback}>
          <p className={styles.status} role="status" aria-atomic="true">{status}</p>
          {promotion && (
            <div className={styles.promotion} role="group" aria-label="Promote pawn" onKeyDown={event => {
              if (event.key === "Escape") cancelPromotion();
            }}>
              {PROMOTIONS.map((piece, index) => (
                <button key={piece} ref={index === 0 ? firstPromotion : undefined} type="button" onClick={() => {
                  focusSquare(grid.current, promotion.to);
                  play({ ...promotion, promotion: piece });
                }}>{pieceNames[piece]}</button>
              ))}
              <button type="button" onClick={cancelPromotion}>Cancel</button>
            </div>
          )}
          {failed && !outcome && <button className={styles.retry} type="button" onClick={() => {
            if (lastMove) focusSquare(grid.current, lastMove.to);
            void requestBotMove(history, level);
          }}>Retry bot move</button>}
        </div>
        <ol ref={moveList} className={styles.moves} aria-label="Moves" tabIndex={notation.length ? 0 : -1}>
          {notation.length ? notation.map(([white, black], index) => (
            <li key={index} data-latest={index === notation.length - 1 || undefined}>
              <span className={styles.moveNumber}>{index + 1}.</span><span>{white}</span><span>{black}</span>
            </li>
          )) : <li className={styles.movesEmpty} aria-hidden="true"><span>Move history</span><span>·</span><span>Waiting for White</span></li>}
        </ol>
      </div>
    </section>
  );
}
