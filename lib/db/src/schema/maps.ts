import { pgTable, serial, text, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const mapsTable = pgTable("maps", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  size: text("size").notNull(),
  terrain: text("terrain").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  fullMapUrl: text("full_map_url"),
  maxPlayers: integer("max_players").default(100),
  isActive: boolean("is_active").default(true),
});

export const insertMapSchema = createInsertSchema(mapsTable).omit({ id: true });
export type InsertMap = z.infer<typeof insertMapSchema>;
export type GameMap = typeof mapsTable.$inferSelect;
