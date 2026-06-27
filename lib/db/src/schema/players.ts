import { pgTable, serial, text, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const playersTable = pgTable("players", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  role: text("role").notNull(),
  rank: text("rank").notNull(),
  kills: integer("kills").default(0),
  wins: integer("wins").default(0),
  kd: real("kd").default(0),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  isCaptain: boolean("is_captain").default(false),
  team: integer("team"),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const insertPlayerSchema = createInsertSchema(playersTable).omit({ id: true, joinedAt: true });
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof playersTable.$inferSelect;
