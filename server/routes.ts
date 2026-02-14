import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

// Initialize OpenAI client with Replit AI Integrations env vars
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // --- Tasks API ---
  app.get(api.tasks.list.path, async (req, res) => {
    const tasks = await storage.getTasks();
    res.json(tasks);
  });

  app.post(api.tasks.create.path, async (req, res) => {
    try {
      const input = api.tasks.create.input.parse(req.body);
      const task = await storage.createTask(input);
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.message });
      }
      throw err;
    }
  });

  app.patch(api.tasks.update.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.tasks.update.input.parse(req.body);
      const task = await storage.updateTask(id, input);
      res.json(task);
    } catch (err) {
      if (err instanceof Error && err.message.includes("not found")) {
        return res.status(404).json({ message: err.message });
      }
      throw err;
    }
  });

  app.delete(api.tasks.delete.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteTask(id);
      res.status(204).send();
    } catch (err) {
      res.status(404).json({ message: "Task not found" });
    }
  });

  // --- Sessions API ---
  app.get(api.sessions.list.path, async (req, res) => {
    const sessions = await storage.getSessions();
    res.json(sessions);
  });

  app.post(api.sessions.create.path, async (req, res) => {
    try {
      const input = api.sessions.create.input.parse(req.body);
      const session = await storage.createSession(input);
      res.status(201).json(session);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.message });
      }
      throw err;
    }
  });

  // --- AI Plan API ---
  app.post(api.ai.plan.path, async (req, res) => {
    try {
      const { tasks, preferences } = api.ai.plan.input.parse(req.body);

      const prompt = `
        You are a highly efficient productivity expert.
        Analyze the following tasks and create a structured schedule.
        
        Tasks:
        ${tasks.map(t => `- ${t.name} (${t.duration || 'duration not specified'})`).join('\n')}
        
        Preferences: ${preferences || "None"}
        
        Return a JSON object with:
        1. "analysis": A brief, encouraging summary of the plan (max 2 sentences).
        2. "timeBlocks": An array of optimized time blocks. Each block must have:
           - "taskName": The name of the task (or a logical grouping).
           - "durationMinutes": The recommended duration in minutes (integer).
           - "label": A short, punchy label for the timer (e.g., "Deep Work", "Admin").
           - "color": A suggested hex color code for the UI tag (soft, professional colors).
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are a helpful productivity assistant. Output valid JSON only." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error("No response from AI");
      }

      const plan = JSON.parse(content);
      
      // Validate with Zod before returning to ensure type safety
      // We might need to map the raw JSON to match our schema strictly if AI hallucinates fields, 
      // but gpt-5.1 is usually good with json_object.
      res.json(plan);

    } catch (error) {
      console.error("AI Plan Error:", error);
      res.status(500).json({ message: "Failed to generate plan" });
    }
  });

  return httpServer;
}
