import { Router } from "express";
import { db, mapsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GetMapParams } from "@workspace/api-zod";

const router = Router();

router.get("/maps", async (req, res) => {
  const maps = await db.select().from(mapsTable).orderBy(mapsTable.id);
  res.json(maps);
});

router.get("/maps/:id", async (req, res) => {
  const params = GetMapParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [map] = await db
    .select()
    .from(mapsTable)
    .where(eq(mapsTable.id, params.data.id));
  if (!map) {
    res.status(404).json({ error: "Map not found" });
    return;
  }
  res.json(map);
});

export default router;
