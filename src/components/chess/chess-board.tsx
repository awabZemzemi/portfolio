import { type Chess, type Square } from "chess.js";
import { useState, type KeyboardEvent, type RefObject } from "react";
import type { ChessMove } from "@/lib/chess-game";
import { ChessPiece } from "./pieces";
import styles from "./chess.module.css";

export const pieceNames = { p: "Pawn", n: "Knight", b: "Bishop", r: "Rook", q: "Queen", k: "King" };
const files = "abcdefgh";

/** Square shown at a display position. White sits at the bottom unless the board is flipped. */
function squareAt(row: number, column: number, flipped: boolean) {
  return (flipped ? `${files[7 - column]}${row + 1}` : `${files[column]}${8 - row}`) as Square;
}

export function focusSquare(grid: HTMLElement | null, square: Square) {
  grid?.querySelector<HTMLButtonElement>(`[data-square="${square}"]`)?.focus({ preventScroll: true });
}

export function ChessBoard({ game, selected, targets, lastMove, locked, flipped = false, grid, onSelect, onClear }: {
  game: Chess;
  selected: Square | null;
  targets: ReadonlySet<Square>;
  lastMove?: ChessMove;
  locked: boolean;
  flipped?: boolean;
  grid: RefObject<HTMLDivElement | null>;
  onSelect: (square: Square) => void;
  onClear: () => void;
}) {
  const [focused, setFocused] = useState<Square>("e2");
  const check = game.isCheck();
  const botDestination = game.turn() === "w" ? lastMove?.to : undefined;

  function navigate(event: KeyboardEvent, row: number, column: number) {
    let nextRow = row;
    let nextColumn = column;
    switch (event.key) {
      case "ArrowUp": nextRow--; break;
      case "ArrowDown": nextRow++; break;
      case "ArrowLeft": nextColumn--; break;
      case "ArrowRight": nextColumn++; break;
      case "Home": nextColumn = 0; break;
      case "End": nextColumn = 7; break;
      case "Escape": onClear(); return;
      default: return;
    }
    event.preventDefault();
    if (nextRow < 0 || nextRow > 7 || nextColumn < 0 || nextColumn > 7) return;
    focusSquare(grid.current, squareAt(nextRow, nextColumn, flipped));
  }

  return (
    <div ref={grid} role="grid" aria-label="Chessboard" aria-describedby="chess-instructions" className={styles.board}>
      {Array.from({ length: 8 }, (_, row) => (
        <div role="row" className={styles.boardRow} key={row}>
          {Array.from({ length: 8 }, (_, column) => {
            const square = squareAt(row, column, flipped);
            const file = square[0];
            const rank = Number(square[1]);
            const piece = game.get(square);
            const legal = targets.has(square);
            const checkedKing = check && piece?.type === "k" && piece.color === game.turn();
            const occupant = piece ? `${piece.color === "w" ? "White" : "Black"} ${pieceNames[piece.type].toLowerCase()}` : "empty";

            return (
              <div role="gridcell" aria-selected={selected === square} key={square}>
                <button
                  type="button"
                  aria-label={`${square}, ${occupant}${legal ? ", legal destination" : ""}${checkedKing ? ", in check" : ""}`}
                  aria-disabled={locked || undefined}
                  tabIndex={focused === square ? 0 : -1}
                  data-square={square}
                  data-tone={(files.indexOf(file) + rank) % 2 ? "dark" : "light"}
                  data-selected={selected === square || undefined}
                  data-last={lastMove?.from === square || lastMove?.to === square || undefined}
                  data-bot-arrival={botDestination === square || undefined}
                  data-check={checkedKing || undefined}
                  onFocus={() => setFocused(square)}
                  onClick={() => onSelect(square)}
                  onKeyDown={event => navigate(event, row, column)}
                  className={styles.square}
                >
                  {column === 0 && <span aria-hidden="true" className={styles.rank}>{rank}</span>}
                  {row === 7 && <span aria-hidden="true" className={styles.file}>{file}</span>}
                  {piece && <ChessPiece className={styles.piece} type={piece.type} side={piece.color} />}
                  {legal && <span aria-hidden="true" className={piece ? styles.capture : styles.destination} />}
                </button>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
