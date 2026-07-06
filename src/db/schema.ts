import { pgTable, serial, text, integer, timestamp, varchar, jsonb } from "drizzle-orm/pg-core";

export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  coachId: varchar("coach_id", { length: 50 }).notNull(),
  coachName: varchar("coach_name", { length: 100 }).notNull(),
  playerColor: varchar("player_color", { length: 5 }).notNull().default("white"),
  result: varchar("result", { length: 20 }).notNull().default("ongoing"),
  moves: jsonb("moves").notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const gameSnapshots = pgTable("game_snapshots", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").notNull(),
  fen: text("fen").notNull(),
  moveNumber: integer("move_number").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
