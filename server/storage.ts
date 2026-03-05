import { db } from "./db";
import {
  players,
  type InsertPlayer,
  type Player,
  type UpdatePlayerRequest
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getPlayers(tier?: string, gameMode?: string): Promise<Player[]>;
  getPlayer(id: number): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: number, updates: UpdatePlayerRequest): Promise<Player>;
  deletePlayer(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getPlayers(tier?: string, gameMode?: string): Promise<Player[]> {
    let results = await db.select().from(players);
    if (tier) results = results.filter(p => p.tier === tier);
    if (gameMode) results = results.filter(p => p.gameMode === gameMode);
    return results;
  }

  async getPlayerStats(name: string): Promise<Player[]> {
    return await db.select().from(players).where(eq(players.name, name));
  }

  async getPlayer(id: number): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    return player;
  }

  async createPlayer(player: InsertPlayer): Promise<Player> {
    const [created] = await db.insert(players).values(player).returning();
    return created;
  }

  async updatePlayer(id: number, updates: UpdatePlayerRequest): Promise<Player> {
    const [updated] = await db.update(players).set(updates).where(eq(players.id, id)).returning();
    return updated;
  }

  async deletePlayer(id: number): Promise<void> {
    await db.delete(players).where(eq(players.id, id));
  }
}

export const storage = new DatabaseStorage();
