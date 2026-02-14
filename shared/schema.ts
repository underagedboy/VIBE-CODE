import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  color: text("color").default("#000000"),
  estimatedDuration: integer("estimated_duration").notNull(), // in minutes
  completed: boolean("completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const stopwatchSessions = pgTable("stopwatch_sessions", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id"), // Can be null if just a generic stopwatch run
  label: text("label"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  duration: integer("duration"), // in milliseconds
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true, createdAt: true });
export const insertSessionSchema = createInsertSchema(stopwatchSessions).omit({ id: true, createdAt: true });

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type StopwatchSession = typeof stopwatchSessions.$inferSelect;
export type InsertStopwatchSession = z.infer<typeof insertSessionSchema>;

// AI Response Types
export const aiPlanSchema = z.object({
  analysis: z.string(),
  timeBlocks: z.array(z.object({
    taskName: z.string(),
    durationMinutes: z.number(),
    label: z.string(),
    color: z.string().optional()
  }))
});

export type AiPlanResponse = z.infer<typeof aiPlanSchema>;
export * from "./models/chat";
