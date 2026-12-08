import { ChessBishop, ChessKnight, ChessPawn, ChessQueen, ChessRook } from "lucide-react";

const icons = { rook: ChessRook, knight: ChessKnight, bishop: ChessBishop, queen: ChessQueen, pawn: ChessPawn };

export type Piece = keyof typeof icons;

export const pieceNames: Record<Piece, string> = { rook: "Rook", knight: "Knight", bishop: "Bishop", queen: "Queen", pawn: "Pawn" };

/** Decorative line icon of a chess piece, used beside titles and labels. */
export function PieceIcon({ piece, size = 18 }: { piece: Piece; size?: number }) {
  const Icon = icons[piece];
  return <Icon className="chess-accent" size={size} strokeWidth={1.5} aria-hidden="true" focusable="false" />;
}
