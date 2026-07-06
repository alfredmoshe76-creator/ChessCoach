import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChessCoach - Play Chess Against AI Coaches",
  description: "Play chess against AI coaches at every skill level, from beginner to grandmaster. Practice openings, tactics, and endgames.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gradient-to-br from-stone-900 via-slate-900 to-stone-800 text-white antialiased min-h-screen">{children}</body>
    </html>
  );
}
