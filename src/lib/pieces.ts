/**
 * Chess piece unicode characters.
 */

export const PIECES: Record<string, string> = {
  wK: "♔",
  wQ: "♕",
  wR: "♖",
  wB: "♗",
  wN: "♘",
  wP: "♙",
  bK: "♚",
  bQ: "♛",
  bR: "♜",
  bB: "♝",
  bN: "♞",
  bP: "♟",
};

export function getPieceUnicode(color: "w" | "b", type: string): string {
  return PIECES[`${color}${type.toUpperCase()}`] || "";
}
