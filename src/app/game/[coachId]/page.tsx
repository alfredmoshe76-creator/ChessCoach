"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Chess, Square, Move } from "chess.js";
import ChessBoard from "@/components/ChessBoard";
import MoveHistory from "@/components/MoveHistory";
import GameInfo from "@/components/GameInfo";
import { getCoachById, Coach } from "@/lib/coaches";
import { getAIMove, CoachConfig, AIMoveResult } from "@/lib/chess-engine";
import Link from "next/link";

interface GamePageProps {
  params: {
    coachId: string;
  };
}
export default function GamePage({ params }: GamePageProps) {
  const coachId = params.coachId;
  const coach = getCoachById(coachId);
  const [chess] = useState(() => new Chess());
  const [fen, setFen] = useState(chess.fen());
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [checkSquare, setCheckSquare] = useState<Square | null>(null);
  const [moves, setMoves] = useState<string[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [gameResult, setGameResult] = useState<string | null>(null);
  const [thinkingMessage, setThinkingMessage] = useState("");
  const [boardFlipped, setBoardFlipped] = useState(false);
  const [capturedByWhite, setCapturedByWhite] = useState<string[]>([]);
  const [capturedByBlack, setCapturedByBlack] = useState<string[]>([]);
  const [playerTime, setPlayerTime] = useState(600);
  const [coachTime, setCoachTime] = useState(600);
  const [playerColor, setPlayerColor] = useState<"w" | "b">("w");
  const [gameId, setGameId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Determine color based on search params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const color = params.get("color");
    if (color === "black") {
      setPlayerColor("b");
    } else if (color === "white") {
      setPlayerColor("w");
    } else {
      const isWhite = Math.random() > 0.5;
      setPlayerColor(isWhite ? "w" : "b");
    }
    setIsLoading(false);
  }, []);

  // Set board flipped based on player color
  useEffect(() => {
    if (playerColor === "b") {
      setBoardFlipped(true);
    }
  }, [playerColor]);

  // Trigger AI first move when player is black
  useEffect(() => {
    if (isReady && !isLoading && playerColor === "b" && moves.length === 0 && !gameResult) {
      setIsThinking(true);
    }
  }, [isReady, isLoading, playerColor, moves.length, gameResult]);

  // Save game on ready
  useEffect(() => {
    if (!isLoading && coach && isReady) {
      fetch("/api/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coachId: coach.id,
          coachName: coach.name,
          playerColor,
          result: "ongoing",
          moves: [],
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.game?.id) {
            setGameId(data.game.id);
          }
        })
        .catch(() => {});
    }
  }, [isLoading, coach, playerColor, isReady]);

  // Mark as ready after color is set
  useEffect(() => {
    if (!isLoading) {
      setIsReady(true);
    }
  }, [isLoading]);

  // Timer
  useEffect(() => {
    if (gameResult) return;

    timerRef.current = setInterval(() => {
      const chessState = new Chess(fen);
      if (chessState.turn() === playerColor) {
        setPlayerTime((prev) => {
          if (prev <= 1) {
            setGameResult("You lost on time");
            updateGameResult("You lost on time");
            return 0;
          }
          return prev - 1;
        });
      } else {
        setCoachTime((prev) => {
          if (prev <= 1) {
            setGameResult("You won on time!");
            updateGameResult("You won on time!");
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [fen, gameResult, playerColor]);

  const updateGameResult = useCallback(
    (result: string) => {
      if (gameId) {
        fetch("/api/games", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: gameId, result }),
        }).catch(() => {});
      }
    },
    [gameId]
  );

  const updateGameMoves = useCallback(
    (newMoves: string[]) => {
      if (gameId) {
        fetch("/api/games", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: gameId, moves: newMoves }),
        }).catch(() => {});
      }
    },
    [gameId]
  );

  const getCapturedPieces = useCallback((move: Move) => {
    if (move.captured) {
      return move.captured;
    }
    return null;
  }, []);

  const handleGameOver = useCallback(() => {
    let result = "";
    if (chess.isCheckmate()) {
      result = chess.turn() === playerColor ? "Checkmate! You lost." : "Checkmate! You won! 🎉";
    } else if (chess.isStalemate()) {
      result = "Stalemate! Draw.";
    } else if (chess.isThreefoldRepetition()) {
      result = "Threefold repetition! Draw.";
    } else if (chess.isInsufficientMaterial()) {
      result = "Insufficient material! Draw.";
    } else if (chess.isDraw()) {
      result = "Draw.";
    } else {
      result = "Game Over";
    }
    setGameResult(result);
    updateGameResult(result);
  }, [chess, playerColor, updateGameResult]);

  const handleSquareClick = useCallback(
    (square: Square) => {
      if (gameResult || isThinking) return;

      const chessState = new Chess(fen);
      if (chessState.turn() !== playerColor) return;

      const piece = chessState.get(square);

      if (selectedSquare) {
        try {
          const move = chessState.move({
            from: selectedSquare,
            to: square,
            promotion: "q",
          });

          if (move) {
            // Valid move - execute on main chess instance
            const mainMove = chess.move({ from: selectedSquare, to: square, promotion: "q" });
            if (!mainMove) return;

            const captured = getCapturedPieces(mainMove);
            if (captured) {
              if (playerColor === "w") {
                setCapturedByWhite((prev) => [...prev, captured]);
              } else {
                setCapturedByBlack((prev) => [...prev, captured]);
              }
            }

            setFen(chess.fen());
            const newMoves = [...moves, mainMove.san];
            setMoves(newMoves);
            updateGameMoves(newMoves);
            setLastMove({ from: selectedSquare, to: square });

            if (chess.isCheck()) {
              const board = chess.board();
              for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                  const p = board[r][c];
                  if (p?.type === "k" && p.color === chess.turn()) {
                    const files = "abcdefgh";
                    setCheckSquare(`${files[c]}${r + 1}` as Square);
                  }
                }
              }
            } else {
              setCheckSquare(null);
            }

            setSelectedSquare(null);
            setLegalMoves([]);

            if (chess.isGameOver()) {
              handleGameOver();
              return;
            }

            // Trigger AI move
            setIsThinking(true);
          } else {
            // Invalid move - check if clicking own piece
            if (piece && piece.color === playerColor) {
              setSelectedSquare(square);
              setLegalMoves(
                chessState
                  .moves({ square, verbose: true })
                  .map((m) => m.to)
              );
            } else {
              setSelectedSquare(null);
              setLegalMoves([]);
            }
          }
        } catch {
          if (piece && piece.color === playerColor) {
            setSelectedSquare(square);
            setLegalMoves(
              chessState
                .moves({ square, verbose: true })
                .map((m) => m.to)
            );
          } else {
            setSelectedSquare(null);
            setLegalMoves([]);
          }
        }
      } else {
        if (piece && piece.color === playerColor) {
          setSelectedSquare(square);
          setLegalMoves(
            chessState
              .moves({ square, verbose: true })
              .map((m) => m.to)
          );
        }
      }
    },
    [fen, selectedSquare, playerColor, gameResult, isThinking, moves, getCapturedPieces, updateGameMoves, handleGameOver]
  );

  // AI move effect
  useEffect(() => {
    if (!isThinking || gameResult || !coach) return;

    const timeout = setTimeout(() => {
      const config: CoachConfig = {
        depth: coach.depth,
        randomness: coach.randomness,
        aggression: coach.aggression,
        playerColor: playerColor === "w" ? "b" : "w",
      };

      const result: AIMoveResult = getAIMove(fen, config);

      if (result.move) {
        try {
          const move = chess.move(result.move);
          if (move) {
            const captured = getCapturedPieces(move);
            if (captured) {
              if (config.playerColor === "w") {
                setCapturedByWhite((prev) => [...prev, captured]);
              } else {
                setCapturedByBlack((prev) => [...prev, captured]);
              }
            }

            setFen(chess.fen());
            const newMoves = [...moves, move.san];
            setMoves(newMoves);
            updateGameMoves(newMoves);
            setLastMove({ from: move.from, to: move.to });
            setThinkingMessage(result.thinking);

            if (chess.isCheck()) {
              const board = chess.board();
              for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                  const p = board[r][c];
                  if (p?.type === "k" && p.color === chess.turn()) {
                    const files = "abcdefgh";
                    setCheckSquare(`${files[c]}${r + 1}` as Square);
                  }
                }
              }
            } else {
              setCheckSquare(null);
            }

            if (chess.isGameOver()) {
              handleGameOver();
            }
          }
        } catch (e) {
          console.error("AI move error:", e);
        }
      }

      setIsThinking(false);
    }, 800 + Math.random() * 1200);

    return () => clearTimeout(timeout);
  }, [isThinking, fen, gameResult, coach, playerColor, moves, getCapturedPieces, updateGameMoves, handleGameOver]);

  const handleResign = useCallback(() => {
    setGameResult("You resigned. Game Over.");
    updateGameResult("You resigned. Game Over.");
  }, [updateGameResult]);

  const handleNewGame = useCallback(() => {
    chess.reset();
    setFen(chess.fen());
    setSelectedSquare(null);
    setLegalMoves([]);
    setLastMove(null);
    setCheckSquare(null);
    setMoves([]);
    setIsThinking(false);
    setGameResult(null);
    setThinkingMessage("");
    setCapturedByWhite([]);
    setCapturedByBlack([]);
    setPlayerTime(600);
    setCoachTime(600);

    if (playerColor === "b") {
      setTimeout(() => setIsThinking(true), 500);
    }
  }, [chess, playerColor]);

  const handleFlipBoard = useCallback(() => {
    setBoardFlipped((prev) => !prev);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-stone-900 via-slate-900 to-stone-800 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="text-6xl animate-bounce">♟️</div>
          <p className="text-white text-xl">Loading game...</p>
        </div>
      </div>
    );
  }

  if (!coach) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-stone-900 via-slate-900 to-stone-800 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-xl mb-4">Coach not found</p>
          <Link href="/" className="text-blue-400 hover:text-blue-300 underline">
            ← Back to coaches
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-900 via-slate-900 to-stone-800">
      {/* Header */}
      <header className="border-b border-stone-700/50 bg-stone-900/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-white hover:text-stone-300 transition-colors">
            <span className="text-2xl">♟️</span>
            <span className="font-bold text-lg hidden sm:inline">ChessCoach</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-2xl">{coach.avatar}</span>
            <span className="text-white font-medium">{coach.name}</span>
            <span className="text-sm text-stone-500">({coach.elo})</span>
          </div>
          <div className="w-20" />
        </div>
      </header>

      {/* Game area */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Board area */}
          <div className="flex-1 flex flex-col items-center">
            {/* Thinking message */}
            {thinkingMessage && !gameResult && (
              <div className="mb-4 px-4 py-2 rounded-lg bg-stone-800/60 text-stone-300 text-sm italic animate-fade-in border border-stone-700/50">
                &ldquo;{thinkingMessage}&rdquo;
              </div>
            )}

            {/* Game result banner */}
            {gameResult && (
              <div className={`mb-4 px-6 py-3 rounded-xl border font-semibold text-lg animate-fade-in ${
                gameResult.includes("won")
                  ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-300"
                  : gameResult.includes("Draw")
                  ? "bg-yellow-500/20 border-yellow-500/30 text-yellow-300"
                  : "bg-red-500/20 border-red-500/30 text-red-300"
              }`}>
                {gameResult}
              </div>
            )}

            {/* Chess Board */}
            <div className="flex items-center gap-6">
              <div className="chess-board-container relative">
                <ChessBoard
                  fen={fen}
                  selectedSquare={selectedSquare}
                  legalMoves={legalMoves}
                  lastMove={lastMove}
                  checkSquare={checkSquare}
                  onSquareClick={handleSquareClick}
                  boardFlipped={boardFlipped}
                  isThinking={isThinking}
                />
              </div>
            </div>

            {/* Mobile game info */}
            <div className="lg:hidden mt-6 w-full max-w-md">
              <GameInfo
                fen={fen}
                playerColor={playerColor}
                coachName={coach.name}
                coachAvatar={coach.avatar}
                playerTime={playerTime}
                coachTime={coachTime}
                isThinking={isThinking}
                gameResult={gameResult}
                capturedByWhite={capturedByWhite}
                capturedByBlack={capturedByBlack}
                onResign={handleResign}
                onNewGame={handleNewGame}
                onFlipBoard={handleFlipBoard}
              />
            </div>
          </div>

          {/* Sidebar */}
          <div className="hidden lg:flex flex-col w-80 gap-4">
            <div className="flex-1 glass-dark rounded-xl p-4">
              <MoveHistory moves={moves} currentMoveIndex={moves.length - 1} />
            </div>
            <GameInfo
              fen={fen}
              playerColor={playerColor}
              coachName={coach.name}
              coachAvatar={coach.avatar}
              playerTime={playerTime}
              coachTime={coachTime}
              isThinking={isThinking}
              gameResult={gameResult}
              capturedByWhite={capturedByWhite}
              capturedByBlack={capturedByBlack}
              onResign={handleResign}
              onNewGame={handleNewGame}
              onFlipBoard={handleFlipBoard}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
