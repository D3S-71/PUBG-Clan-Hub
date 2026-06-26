import { Router } from "express";
import { db, playersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreatePlayerBody,
  UpdatePlayerBody,
  GetPlayerParams,
  UpdatePlayerParams,
  DeletePlayerParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/players", async (req, res) => {
  const players = await db.select().from(playersTable).orderBy(playersTable.id);
  res.json(
    players.map((p) => ({
      ...p,
      joinedAt: p.joinedAt?.toISOString() ?? null,
    }))
  );
});

router.post("/players", async (req, res) => {
  const parsed = CreatePlayerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const [player] = await db
    .insert(playersTable)
    .values(parsed.data)
    .returning();
  res.status(201).json({ ...player, joinedAt: player.joinedAt?.toISOString() ?? null });
});

router.get("/players/:id", async (req, res) => {
  const params = GetPlayerParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [player] = await db
    .select()
    .from(playersTable)
    .where(eq(playersTable.id, params.data.id));
  if (!player) {
    res.status(404).json({ error: "Player not found" });
    return;
  }
  res.json({ ...player, joinedAt: player.joinedAt?.toISOString() ?? null });
});

router.patch("/players/:id", async (req, res) => {
  const params = UpdatePlayerParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const parsed = UpdatePlayerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const [updated] = await db
    .update(playersTable)
    .set(parsed.data)
    .where(eq(playersTable.id, params.data.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Player not found" });
    return;
  }
  res.json({ ...updated, joinedAt: updated.joinedAt?.toISOString() ?? null });
});

router.delete("/players/:id", async (req, res) => {
  const params = DeletePlayerParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [deleted] = await db
    .delete(playersTable)
    .where(eq(playersTable.id, params.data.id))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Player not found" });
    return;
  }
  res.status(204).send();
});

export default router;
