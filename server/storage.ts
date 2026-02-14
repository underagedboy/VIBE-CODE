import { tasks, stopwatchSessions, type Task, type InsertTask, type StopwatchSession, type InsertStopwatchSession } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Tasks
  getTasks(): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, updates: Partial<InsertTask>): Promise<Task>;
  deleteTask(id: number): Promise<void>;

  // Sessions
  getSessions(): Promise<StopwatchSession[]>;
  createSession(session: InsertStopwatchSession): Promise<StopwatchSession>;
}

export class DatabaseStorage implements IStorage {
  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks).orderBy(desc(tasks.createdAt));
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async updateTask(id: number, updates: Partial<InsertTask>): Promise<Task> {
    const [updatedTask] = await db
      .update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    
    if (!updatedTask) {
      throw new Error(`Task with id ${id} not found`);
    }
    
    return updatedTask;
  }

  async deleteTask(id: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  async getSessions(): Promise<StopwatchSession[]> {
    return await db.select().from(stopwatchSessions).orderBy(desc(stopwatchSessions.startTime));
  }

  async createSession(session: InsertStopwatchSession): Promise<StopwatchSession> {
    const [newSession] = await db.insert(stopwatchSessions).values(session).returning();
    return newSession;
  }
}

export const storage = new DatabaseStorage();
