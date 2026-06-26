import { Router } from "express";
import { db, clanTable, playersTable } from "@workspace/db";
import { UpdateClanBody } from "@workspace/api-zod";
import { eq, sum, avg } from "drizzle-orm";

const router = Router();

router.get("/clan", async (req, res) => {
  const [clan] = await db.select().from(clanTable);
  if (!clan) {
    res.status(404).json({ error: "Clan not found" });
    return;
  }
  res.json(clan);
});

router.patch("/clan", async (req, res) => {
  const parsed = UpdateClanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const [existing] = await db.select().from(clanTable);
  if (!existing) {
    res.status(404).json({ error: "Clan not found" });
    return;
  }
  const [updated] = await db
    .update(clanTable)
    .set(parsed.data)
    .where(eq(clanTable.id, existing.id))
    .returning();
  res.json(updated);
});

router.get("/clan/stats", async (req, res) => {
  const players = await db.select().from(playersTable);

  const totalPlayers = players.length;
  const totalKills = players.reduce((acc, p) => acc + (p.kills ?? 0), 0);
  const totalWins = players.reduce((acc, p) => acc + (p.wins ?? 0), 0);
  const avgKd =
    totalPlayers > 0
      ? players.reduce((acc, p) => acc + (p.kd ?? 0), 0) / totalPlayers
      : 0;

  const roleCounts: Record<string, number> = {};
  for (const p of players) {
    roleCounts[p.role] = (roleCounts[p.role] ?? 0) + 1;
  }
  const topRole =
    Object.entries(roleCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";

  const captain = players.find((p) => p.isCaptain);

  res.json({
    totalPlayers,
    totalKills,
    totalWins,
    avgKd: Math.round(avgKd * 100) / 100,
    topRole,
    captainUsername: captain?.username ?? null,
  });
});

export default router;
