"use client";

import React from "react";

interface MoveHistoryProps {
  moves: string[];
  currentMoveIndex: number;
}

const MoveHistory: React.FC<MoveHistoryProps> = ({ moves, currentMoveIndex }) => {
  const movePairs: { num: number; white: string; black?: string }[] = [];

  for (let i = 0; i < moves.length; i += 2) {
    movePairs.push({
      num: Math.floor(i / 2) + 1,
      white: moves[i],
      black: moves[i + 1],
    });
  }

  return (
    <div className="flex flex-col h-full">
      <h3 className="text-lg font-bold text-white mb-3 px-2 flex items-center gap-2">
        <span className="text-2xl">📋</span> Move History
      </h3>
      <div className="flex-1 overflow-y-auto pr-1">
        {movePairs.length === 0 ? (
          <p className="text-stone-500 text-sm italic px-2">No moves yet. White to play.</p>
        ) : (
          <div className="space-y-0.5">
            {movePairs.map((pair) => (
              <div
                key={pair.num}
                className="flex items-center text-sm rounded px-2 py-1"
              >
                <span className="text-stone-500 w-8 font-mono text-right mr-3">
                  {pair.num}.
                </span>
                <span
                  className={`flex-1 font-mono px-2 py-0.5 rounded ${
                    pair.white
                      ? "text-emerald-300 bg-emerald-900/20"
                      : "text-stone-600"
                  }`}
                >
                  {pair.white || "..."}
                </span>
                <span
                  className={`flex-1 font-mono px-2 py-0.5 rounded ${
                    pair.black
                      ? "text-blue-300 bg-blue-900/20"
                      : "text-stone-600"
                  }`}
                >
                  {pair.black || ""}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MoveHistory;
