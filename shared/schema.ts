import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  tier: text("tier").notNull(),
  region: text("region").notNull().default("Global"),
  points: integer("points").notNull().default(0),
  gameMode: text("game_mode").notNull().default("Mace PvP"),
  tag: text("tag"),
});

export const insertPlayerSchema = createInsertSchema(players).omit({ id: true });

export type Player = typeof players.$inferSelect;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type UpdatePlayerRequest = Partial<InsertPlayer>;
