import { pgTable, serial, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const clanTable = pgTable("clan", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  tag: text("tag").notNull(),
  motto: text("motto"),
  description: text("description"),
  logoUrl: text("logo_url"),
  founded: text("founded"),
  region: text("region"),
  link1: text("link1"),
  link2: text("link2"),
  link3: text("link3"),
});

export const insertClanSchema = createInsertSchema(clanTable).omit({ id: true });
export type InsertClan = z.infer<typeof insertClanSchema>;
export type Clan = typeof clanTable.$inferSelect;
