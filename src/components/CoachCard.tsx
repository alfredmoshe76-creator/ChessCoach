"use client";

import React from "react";
import { Coach } from "@/lib/coaches";

interface CoachCardProps {
  coach: Coach;
  onSelect: (coach: Coach) => void;
  colorChoice?: "random" | "white" | "black";
}

const CoachCard: React.FC<CoachCardProps> = ({ coach, onSelect, colorChoice = "random" }) => {
  const levelDots = Array.from({ length: 10 }, (_, i) => (
    <div
      key={i}
      className={`w-2.5 h-2.5 rounded-full transition-colors ${
        i < coach.level ? "bg-white" : "bg-white/20"
      }`}
    />
  ));

  return (
    <button
      onClick={() => onSelect(coach)}
      className="coach-card w-full text-left rounded-2xl overflow-hidden bg-stone-800/80 hover:bg-stone-700/80 border border-stone-700/50 hover:border-stone-600/80 group"
    >
      {/* Gradient header */}
      <div className={`h-2 bg-gradient-to-r ${coach.color}`} />

      <div className="p-5">
        <div className="flex items-start gap-4">
          <span className="text-5xl group-hover:scale-110 transition-transform">
            {coach.avatar}
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white">{coach.name}</h3>
            </div>
            <p className="text-sm text-stone-400">{coach.title}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-mono bg-stone-700 px-2 py-0.5 rounded text-amber-400">
                ELO {coach.elo}
              </span>
              <span className="text-xs bg-stone-700 px-2 py-0.5 rounded text-blue-400">
                {coach.specialty}
              </span>
            </div>
          </div>
        </div>

        {/* Level indicator */}
        <div className="mt-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-stone-500">Skill Level</span>
            <span className="text-xs font-medium text-stone-400">Level {coach.level}/10</span>
          </div>
          <div className="flex gap-1">{levelDots}</div>
        </div>

        <p className="mt-3 text-sm text-stone-400 leading-relaxed line-clamp-2">
          {coach.description}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-stone-500">
            Play as: {colorChoice.charAt(0).toUpperCase() + colorChoice.slice(1)}
          </span>
          <span className="text-sm font-medium text-emerald-400 group-hover:text-emerald-300 transition-colors flex items-center gap-1">
            Play Now <span className="text-lg">→</span>
          </span>
        </div>
      </div>
    </button>
  );
};

export default CoachCard;
