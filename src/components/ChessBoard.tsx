"use client";

import React, { useCallback } from "react";
import { Chess, Square } from "chess.js";
import { getPieceUnicode } from "@/lib/pieces";

interface ChessBoardProps {
  fen: string;
  selectedSquare: Square | null;
  legalMoves: string[];
  lastMove: { from: string; to: string } | null;
  checkSquare: Square | null;
  onSquareClick: (square: Square) => void;
  boardFlipped?: boolean;
  isThinking?: boolean;
}

const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  selectedSquare,
  legalMoves,
  lastMove,
  checkSquare,
  onSquareClick,
  boardFlipped = false,
  isThinking = false,
}) => {
  const chess = new Chess(fen);
  const board = chess.board();

  const getSquareName = (row: number, col: number): Square => {
    const files = "abcdefgh";
    const actualRow = boardFlipped ? 7 - row : row;
    const actualCol = boardFlipped ? 7 - col : col;
    return (`${files[actualCol]}${actualRow + 1}` as Square);
  };

  const isLastMoveSquare = (row: number, col: number): boolean => {
    if (!lastMove) return false;
    const square = getSquareName(row, col);
    return square === lastMove.from || square === lastMove.to;
  };

  const isLegalMoveTarget = (row: number, col: number): boolean => {
    if (!selectedSquare) return false;
    const square = getSquareName(row, col);
    return legalMoves.includes(square);
  };

  const isCaptureTarget = (row: number, col: number): boolean => {
    if (!selectedSquare) return false;
    const square = getSquareName(row, col);
    return legalMoves.includes(square) && board[row][col] !== null;
  };

  const handleSquareClick = (row: number, col: number) => {
    const square = getSquareName(row, col);
    onSquareClick(square);
  };

  const files = boardFlipped ? "hgfedcba" : "abcdefgh";
  const ranks = boardFlipped ? ["1", "2", "3", "4", "5", "6", "7", "8"] : ["8", "7", "6", "5", "4", "3", "2", "1"];

  return (
    <div className="relative select-none">
      {/* Rank labels (left) */}
      <div className="absolute -left-6 top-0 bottom-0 flex flex-col justify-around text-xs font-medium text-stone-400">
        {ranks.map((rank) => (
          <span key={rank} className="flex items-center justify-center h-[12.5%]">
            {rank}
          </span>
        ))}
      </div>

      {/* Board */}
      <div
        className="grid grid-cols-8 border-2 border-stone-700 rounded-sm overflow-hidden shadow-2xl"
        style={{ boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)" }}
      >
        {Array.from({ length: 8 }, (_, row) =>
          Array.from({ length: 8 }, (_, col) => {
            const piece = board[row][col];
            const isLight = (row + col) % 2 === 0;
            const square = getSquareName(row, col);
            const isSelected = selectedSquare === square;
            const isLastMove = isLastMoveSquare(row, col);
            const isCheck = checkSquare === square;
            const isLegal = isLegalMoveTarget(row, col);
            const isCapture = isCaptureTarget(row, col);

            let bgClass = isLight ? "bg-[#f0d9b5]" : "bg-[#b58863]";
            if (isSelected) bgClass = isLight ? "bg-[#f7ec5a]" : "bg-[#dac34a]";
            else if (isCheck) bgClass = "bg-[#ff6b6b]";
            else if (isLastMove) bgClass = isLight ? "bg-[#f7f683]" : "bg-[#baca44]";

            return (
              <div
                key={`${row}-${col}`}
                className={`relative flex items-center justify-center aspect-square ${bgClass} cursor-pointer transition-colors duration-100`}
                onClick={() => handleSquareClick(row, col)}
              >
                {/* Piece */}
                {piece && (
                  <span
                    className={`piece ${piece.color === "w" ? "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" : "text-stone-900 drop-shadow-[0_1px_2px_rgba(255,255,255,0.3)]"}`}
                    style={{
                      filter: piece.color === "w"
                        ? "drop-shadow(0 1px 2px rgba(0,0,0,0.6))"
                        : "drop-shadow(0 1px 2px rgba(255,255,255,0.2))",
                    }}
                  >
                    {getPieceUnicode(piece.color, piece.type)}
                  </span>
                )}

                {/* Legal move indicator */}
                {isLegal && !isCapture && (
                  <div className="legal-move-dot" />
                )}

                {/* Capture ring indicator */}
                {isCapture && <div className="legal-capture-ring" />}

                {/* Thinking indicator */}
                {isThinking && row === 3 && col === 3 && (
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <div className="flex gap-1">
                      <div className="thinking-dot w-2 h-2 bg-white rounded-full" />
                      <div className="thinking-dot w-2 h-2 bg-white rounded-full" />
                      <div className="thinking-dot w-2 h-2 bg-white rounded-full" />
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* File labels (bottom) */}
      <div className="flex justify-around -mt-0 pl-0 text-xs font-medium text-stone-400">
        {files.split("").map((file) => (
          <span key={file} className="w-[12.5%] text-center">
            {file}
          </span>
        ))}
      </div>
    </div>
  );
};

export default ChessBoard;
