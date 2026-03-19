import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import MemoryStore from "memorystore";

const VALID_KEYS = ["ALIENPRO", "Balnoor97"];

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const SessionStore = MemoryStore(session);
  app.use(session({
    secret: process.env.SESSION_SECRET || 'super_secret',
    resave: false,
    saveUninitialized: false,
    store: new SessionStore({ checkPeriod: 86400000 }),
    cookie: { 
      secure: false, // Set to false to allow session cookies over HTTP (standard for many deployments unless behind full HTTPS)
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    }
  }));

  // Auth routes
  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      if (VALID_KEYS.includes(input.key)) {
        (req.session as any).user = `Tester (${input.key})`;
        res.json({ success: true, user: (req.session as any).user });
      } else {
        res.status(401).json({ message: "Invalid tester key" });
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    res.json({ user: (req.session as any).user || null });
  });

  // Middleware to check auth for mutations
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Player routes
  app.get(api.players.list.path, async (req, res) => {
    const tier = req.query.tier as string | undefined;
    const gameMode = req.query.gameMode as string | undefined;
    
    let allPlayers = await storage.getPlayers(tier, gameMode === "Overall" ? undefined : gameMode);

    if (gameMode === "Overall") {
      // Aggregate: group by player name, sum all points, keep one row per player
      const playerMap = new Map<string, typeof allPlayers[0]>();
      for (const p of allPlayers) {
        if (playerMap.has(p.name)) {
          const existing = playerMap.get(p.name)!;
          playerMap.set(p.name, { ...existing, points: existing.points + p.points });
        } else {
          playerMap.set(p.name, { ...p });
        }
      }
      const aggregated = Array.from(playerMap.values()).sort((a, b) => b.points - a.points);
      return res.json(aggregated);
    }

    res.json(allPlayers);
  });

  app.get(api.players.get.path, async (req, res) => {
    const player = await storage.getPlayer(Number(req.params.id));
    if (!player) return res.status(404).json({ message: 'Player not found' });
    res.json(player);
  });

  app.get(api.players.stats.path, async (req, res) => {
    const stats = await (storage as any).getPlayerStats(req.params.name);
    res.json(stats);
  });

  app.post(api.players.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.players.create.input.parse(req.body);
      const player = await storage.createPlayer(input);
      res.status(201).json(player);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put(api.players.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.players.update.input.parse(req.body);
      const player = await storage.updatePlayer(Number(req.params.id), input);
      res.json(player);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.players.delete.path, requireAuth, async (req, res) => {
    await storage.deletePlayer(Number(req.params.id));
    res.status(204).send();
  });

  // Seed DB
  const existing = await storage.getPlayers();
  if (existing.length === 0) {
    await storage.createPlayer({ name: "Technoblade", tier: "HT1", region: "NA", points: 2500, gameMode: "Sword PvP" });
    await storage.createPlayer({ name: "Dream", tier: "HT2", region: "NA", points: 2200, gameMode: "Sword PvP" });
    await storage.createPlayer({ name: "Fruitberries", tier: "HT1", region: "NA", points: 2400, gameMode: "Sword PvP" });
    await storage.createPlayer({ name: "ALIENPRO", tier: "HT1", region: "EU", points: 3000, gameMode: "Mace PvP" });
    await storage.createPlayer({ name: "Balnoor97", tier: "HT2", region: "EU", points: 2800, gameMode: "Mace PvP" });
    await storage.createPlayer({ name: "ClownPierce", tier: "LT1", region: "NA", points: 1900, gameMode: "Mace PvP" });
    
    // Additional game modes
    await storage.createPlayer({ name: "Minemanner", tier: "HT1", region: "EU", points: 3200, gameMode: "Nethpot" });
    await storage.createPlayer({ name: "Wallibear", tier: "HT2", region: "NA", points: 2100, gameMode: "Axe" });
    await storage.createPlayer({ name: "Dante", tier: "HT1", region: "EU", points: 2900, gameMode: "Crystal" });
    await storage.createPlayer({ name: "Quackity", tier: "LT2", region: "NA", points: 1500, gameMode: "SMP" });
  }

  return httpServer;
}
