"use client";

import React from "react";

interface ColorSelectorProps {
  value: "random" | "white" | "black";
  onChange: (value: "random" | "white" | "black") => void;
}

const ColorSelector: React.FC<ColorSelectorProps> = ({ value, onChange }) => {
  const options: { value: "random" | "white" | "black"; label: string; emoji: string }[] = [
    { value: "random", label: "Random", emoji: "🎲" },
    { value: "white", label: "White", emoji: "⬜" },
    { value: "black", label: "Black", emoji: "⬛" },
  ];

  return (
    <div className="flex gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`flex-1 py-3 px-4 rounded-xl font-medium text-sm transition-all ${
            value === option.value
              ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
              : "bg-stone-800/60 text-stone-400 hover:bg-stone-700/60 hover:text-stone-300"
          }`}
        >
          <span className="text-lg block mb-1">{option.emoji}</span>
          {option.label}
        </button>
      ))}
    </div>
  );
};

export default ColorSelector;
