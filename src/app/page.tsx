"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { coaches, Coach } from "@/lib/coaches";
import CoachCard from "@/components/CoachCard";
import ColorSelector from "@/components/ColorSelector";
import Link from "next/link";

export default function HomePage() {
  const router = useRouter();
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const [colorChoice, setColorChoice] = useState<"random" | "white" | "black">("random");
  const [filterLevel, setFilterLevel] = useState<number | null>(null);

  const filteredCoaches = filterLevel
    ? coaches.filter((c) => c.level === filterLevel)
    : coaches;

  const handleSelectCoach = (coach: Coach) => {
    setSelectedCoach(coach);
  };

  const handleStartGame = () => {
    if (!selectedCoach) return;

    let colorParam = "";
    if (colorChoice === "white") colorParam = "?color=white";
    else if (colorChoice === "black") colorParam = "?color=black";

    router.push(`/game/${selectedCoach.id}${colorParam}`);
  };

  const levelGroups = [
    { label: "Beginner (1-3)", levels: [1, 2, 3] },
    { label: "Intermediate (4-6)", levels: [4, 5, 6] },
    { label: "Advanced (7-9)", levels: [7, 8, 9] },
    { label: "Expert (10)", levels: [10] },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-900 via-slate-900 to-stone-800">
      {/* Header */}
      <header className="border-b border-stone-700/50 bg-stone-900/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">♟️</span>
              <div>
                <h1 className="text-2xl font-bold text-white">ChessCoach</h1>
                <p className="text-sm text-stone-400">Play against AI coaches at any level</p>
              </div>
            </div>
            <Link
              href="/history"
              className="text-stone-400 hover:text-white transition-colors flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-stone-800"
            >
              <span>📊</span>
              <span className="hidden sm:inline">Game History</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Choose Your Coach
          </h2>
          <p className="text-lg text-stone-400 max-w-2xl mx-auto">
            Select an AI coach matching your skill level. Each coach has a unique playing style
            and personality. Practice openings, tactics, or endgames against the perfect opponent.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 space-y-4">
          {/* Level filter */}
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() => setFilterLevel(null)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filterLevel === null
                  ? "bg-blue-600 text-white"
                  : "bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-stone-300"
              }`}
            >
              All Coaches
            </button>
            {levelGroups.map((group) => (
              <button
                key={group.label}
                onClick={() => {
                  if (filterLevel && group.levels.includes(filterLevel)) {
                    setFilterLevel(null);
                  } else {
                    setFilterLevel(group.levels[0]);
                  }
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterLevel && group.levels.includes(filterLevel)
                    ? "bg-blue-600 text-white"
                    : "bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-stone-300"
                }`}
              >
                {group.label}
              </button>
            ))}
          </div>
        </div>

        {/* Coach grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
          {filteredCoaches.map((coach) => (
            <CoachCard
              key={coach.id}
              coach={coach}
              onSelect={handleSelectCoach}
              colorChoice={colorChoice}
            />
          ))}
        </div>

        {/* Start game panel */}
        {selectedCoach && (
          <div className="fixed bottom-0 left-0 right-0 z-40 animate-fade-in">
            <div className="bg-stone-800/95 backdrop-blur border-t border-stone-700/50 shadow-2xl">
              <div className="max-w-7xl mx-auto px-4 py-5">
                <div className="flex flex-col md:flex-row items-center gap-4">
                  {/* Selected coach info */}
                  <div className="flex items-center gap-3 flex-1">
                    <span className="text-4xl">{selectedCoach.avatar}</span>
                    <div>
                      <h3 className="text-lg font-bold text-white">{selectedCoach.name}</h3>
                      <p className="text-sm text-stone-400">
                        ELO {selectedCoach.elo} • Level {selectedCoach.level}/10
                      </p>
                    </div>
                  </div>

                  {/* Color selector */}
                  <div className="w-full md:w-72">
                    <p className="text-xs text-stone-500 mb-1.5 text-center">Choose your color</p>
                    <ColorSelector value={colorChoice} onChange={setColorChoice} />
                  </div>

                  {/* Start button */}
                  <button
                    onClick={handleStartGame}
                    className="w-full md:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold text-lg transition-all shadow-lg shadow-emerald-600/30 hover:shadow-emerald-500/40 hover:scale-105"
                  >
                    Start Game →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Spacer for fixed panel */}
        {selectedCoach && <div className="h-32" />}
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-800 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-stone-500 text-sm">
            ♟️ ChessCoach — Practice chess against AI coaches at every skill level.
          </p>
          <p className="text-stone-600 text-xs mt-2">
            Built with Next.js, Drizzle ORM, and PostgreSQL.
          </p>
        </div>
      </footer>
    </div>
  );
}
