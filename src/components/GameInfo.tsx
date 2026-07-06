"use client";

import React from "react";
import { getPieceUnicode } from "@/lib/pieces";
import { Chess } from "chess.js";

interface GameInfoProps {
  fen: string;
  playerColor: "w" | "b";
  coachName: string;
  coachAvatar: string;
  playerTime: number;
  coachTime: number;
  isThinking: boolean;
  gameResult: string | null;
  capturedByWhite: string[];
  capturedByBlack: string[];
  onResign: () => void;
  onNewGame: () => void;
  onFlipBoard: () => void;
}

const GameInfo: React.FC<GameInfoProps> = ({
  fen,
  playerColor,
  coachName,
  coachAvatar,
  playerTime,
  coachTime,
  isThinking,
  gameResult,
  capturedByWhite,
  capturedByBlack,
  onResign,
  onNewGame,
  onFlipBoard,
}) => {
  const chess = new Chess(fen);
  const isPlayerTurn = chess.turn() === playerColor;
  const isGameOver = chess.isGameOver() || !!gameResult;

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const sortPieces = (pieces: string[]) => {
    const order = ["q", "r", "b", "n", "p"];
    return [...pieces].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  };

  const getMaterialAdvantage = (): string => {
    const pieceValues: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
    const whiteValue = capturedByWhite.reduce((sum, p) => sum + (pieceValues[p] || 0), 0);
    const blackValue = capturedByBlack.reduce((sum, p) => sum + (pieceValues[p] || 0), 0);
    const diff = whiteValue - blackValue;
    if (diff > 0) return `+${diff}`;
    if (diff < 0) return `${diff}`;
    return "";
  };

  const materialAdvantage = getMaterialAdvantage();

  const getStatusText = (): string => {
    if (gameResult) return gameResult;
    if (chess.isCheck()) return isPlayerTurn ? "You're in check!" : `${coachName} is in check!`;
    if (isThinking) return `${coachName} is thinking...`;
    if (isGameOver) return "Game Over";
    return isPlayerTurn ? "Your turn" : `${coachName}'s turn`;
  };

  return (
    <div className="space-y-4">
      {/* Coach info */}
      <div className="glass-dark rounded-xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-4xl">{coachAvatar}</span>
          <div>
            <h3 className="text-lg font-bold text-white">{coachName}</h3>
            <div className="flex items-center gap-2">
              <span className="text-sm text-stone-400">AI Coach</span>
            </div>
          </div>
        </div>
        {/* Coach captured pieces */}
        <div className="flex items-center gap-1 min-h-[1.5rem]">
          {sortPieces(capturedByBlack).map((p, i) => (
            <span key={i} className="text-stone-300 text-lg drop-shadow">
              {getPieceUnicode("b" as "w" | "b", p)}
            </span>
          ))}
        </div>
        {/* Coach timer */}
        <div className={`mt-2 px-3 py-1.5 rounded-lg font-mono text-lg text-center transition-colors ${
          !isPlayerTurn && !isGameOver
            ? "bg-blue-600 text-white"
            : "bg-stone-800 text-stone-400"
        }`}>
          {formatTime(coachTime)}
          {isThinking && !isGameOver && (
            <span className="ml-2 inline-flex gap-0.5">
              <span className="thinking-dot w-1.5 h-1.5 bg-blue-300 rounded-full inline-block" />
              <span className="thinking-dot w-1.5 h-1.5 bg-blue-300 rounded-full inline-block" style={{ animationDelay: "0.2s" }} />
              <span className="thinking-dot w-1.5 h-1.5 bg-blue-300 rounded-full inline-block" style={{ animationDelay: "0.4s" }} />
            </span>
          )}
        </div>
      </div>

      {/* Game Status */}
      <div className={`text-center px-4 py-3 rounded-xl font-semibold text-sm ${
        gameResult
          ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
          : chess.isCheck()
          ? "bg-red-500/20 text-red-300 border border-red-500/30"
          : isThinking
          ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
          : isPlayerTurn
          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
          : "bg-stone-700/30 text-stone-400 border border-stone-600/30"
      }`}>
        {getStatusText()}
        {materialAdvantage && (
          <span className="ml-2 text-xs opacity-75">({materialAdvantage})</span>
        )}
      </div>

      {/* Player info */}
      <div className="glass-dark rounded-xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-4xl">🎮</span>
          <div>
            <h3 className="text-lg font-bold text-white">You</h3>
            <span className="text-sm text-stone-400">
              Playing as {playerColor === "w" ? "White" : "Black"}
            </span>
          </div>
        </div>
        {/* Player captured pieces */}
        <div className="flex items-center gap-1 min-h-[1.5rem]">
          {sortPieces(capturedByWhite).map((p, i) => (
            <span key={i} className="text-white text-lg drop-shadow">
              {getPieceUnicode("w", p)}
            </span>
          ))}
        </div>
        {/* Player timer */}
        <div className={`mt-2 px-3 py-1.5 rounded-lg font-mono text-lg text-center transition-colors ${
          isPlayerTurn && !isGameOver
            ? "bg-emerald-600 text-white"
            : "bg-stone-800 text-stone-400"
        }`}>
          {formatTime(playerTime)}
        </div>
      </div>

      {/* Game controls */}
      <div className="space-y-2">
        <button
          onClick={onResign}
          disabled={isGameOver}
          className="w-full py-2.5 px-4 rounded-lg bg-red-600/80 hover:bg-red-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          🏳️ Resign
        </button>
        <button
          onClick={onNewGame}
          className="w-full py-2.5 px-4 rounded-lg bg-blue-600/80 hover:bg-blue-700 text-white font-medium transition-colors"
        >
          🔄 New Game
        </button>
        <button
          onClick={onFlipBoard}
          className="w-full py-2.5 px-4 rounded-lg bg-stone-700/80 hover:bg-stone-600 text-white font-medium transition-colors"
        >
          🔄 Flip Board
        </button>
      </div>
    </div>
  );
};

export default GameInfo;
