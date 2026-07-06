"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

interface Game {
  id: number;
  coachId: string;
  coachName: string;
  playerColor: string;
  result: string;
  moves: string[];
  createdAt: string;
}

export default function HistoryPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [filterCoach, setFilterCoach] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/games")
      .then((res) => res.json())
      .then((data) => {
        setGames(data.games || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredGames = filterCoach
    ? games.filter((g) => g.coachId === filterCoach)
    : games;

  const uniqueCoaches = [...new Map(games.map((g) => [g.coachId, g.coachName])).entries()];

  const getWins = () => games.filter((g) => g.result.includes("won") || g.result.includes("Checkmate! You won")).length;
  const getLosses = () => games.filter((g) => g.result.includes("lost") || g.result.includes("resigned")).length;
  const getDraws = () => games.filter((g) => g.result.includes("Draw") || g.result.includes("draw")).length;

  const wins = getWins();
  const losses = getLosses();
  const draws = getDraws();
  const total = games.length;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-stone-900 via-slate-900 to-stone-800 flex items-center justify-center">
        <div className="text-white text-xl">Loading games...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-900 via-slate-900 to-stone-800">
      {/* Header */}
      <header className="border-b border-stone-700/50 bg-stone-900/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-white hover:text-stone-300 transition-colors">
            <span className="text-2xl">♟️</span>
            <span className="font-bold text-lg">ChessCoach</span>
          </Link>
          <h1 className="text-xl font-bold text-white">Game History</h1>
          <div className="w-24" />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-stone-800/60 rounded-xl p-4 text-center border border-stone-700/30">
            <p className="text-3xl font-bold text-white">{total}</p>
            <p className="text-sm text-stone-400">Games Played</p>
          </div>
          <div className="bg-emerald-900/30 rounded-xl p-4 text-center border border-emerald-700/30">
            <p className="text-3xl font-bold text-emerald-400">{wins}</p>
            <p className="text-sm text-stone-400">Wins</p>
          </div>
          <div className="bg-red-900/30 rounded-xl p-4 text-center border border-red-700/30">
            <p className="text-3xl font-bold text-red-400">{losses}</p>
            <p className="text-sm text-stone-400">Losses</p>
          </div>
          <div className="bg-yellow-900/30 rounded-xl p-4 text-center border border-yellow-700/30">
            <p className="text-3xl font-bold text-yellow-400">{draws}</p>
            <p className="text-sm text-stone-400">Draws</p>
          </div>
        </div>

        {total > 0 && (
          <div className="mb-4 flex items-center gap-2 text-sm">
            <span className="text-stone-500">Win Rate:</span>
            <span className="text-emerald-400 font-medium">
              {total > 0 ? Math.round((wins / total) * 100) : 0}%
            </span>
          </div>
        )}

        {/* Filter */}
        {uniqueCoaches.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              onClick={() => setFilterCoach(null)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterCoach === null
                  ? "bg-blue-600 text-white"
                  : "bg-stone-800 text-stone-400 hover:bg-stone-700"
              }`}
            >
              All
            </button>
            {uniqueCoaches.map(([id, name]) => (
              <button
                key={id}
                onClick={() => setFilterCoach(filterCoach === id ? null : id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filterCoach === id
                    ? "bg-blue-600 text-white"
                    : "bg-stone-800 text-stone-400 hover:bg-stone-700"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        )}

        {/* Games list */}
        {filteredGames.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-stone-500 text-lg mb-4">No games yet</p>
            <Link
              href="/"
              className="text-blue-400 hover:text-blue-300 underline"
            >
              Play your first game →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredGames
              .slice()
              .reverse()
              .map((game) => {
                const resultColor =
                  game.result.includes("won") || game.result.includes("Checkmate! You won")
                    ? "text-emerald-400"
                    : game.result.includes("Draw")
                    ? "text-yellow-400"
                    : "text-red-400";

                return (
                  <div
                    key={game.id}
                    className="bg-stone-800/60 rounded-xl p-4 border border-stone-700/30 hover:border-stone-600/50 transition-colors cursor-pointer"
                    onClick={() => setSelectedGame(selectedGame?.id === game.id ? null : game)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className={`font-medium ${resultColor}`}>
                          {game.result.length > 30 ? game.result.slice(0, 30) + "..." : game.result}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-stone-500">
                          vs {game.coachName}
                        </span>
                        <span className="text-stone-600">
                          {game.playerColor === "w" ? "White" : "Black"}
                        </span>
                        <span className="text-stone-500">
                          {formatDate(game.createdAt)}
                        </span>
                      </div>
                    </div>
                    {selectedGame?.id === game.id && game.moves.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-stone-700/30">
                        <p className="text-xs text-stone-500 mb-2">Moves:</p>
                        <div className="flex flex-wrap gap-1">
                          {game.moves.map((move, i) => {
                            const moveNum = Math.floor(i / 2) + 1;
                            const isWhite = i % 2 === 0;
                            return (
                              <span key={i} className="text-sm">
                                {isWhite && (
                                  <span className="text-stone-600 mr-1">{moveNum}.</span>
                                )}
                                <span className={`font-mono ${isWhite ? "text-emerald-400/80" : "text-blue-400/80"} ${i === game.moves.length - 1 ? "font-bold" : ""}`}>
                                  {move}
                                </span>
                              </span>
                            );
                          })}
                        </div>
                        <p className="text-xs text-stone-600 mt-2">
                          {game.moves.length} moves total
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        )}
      </main>
    </div>
  );
}
