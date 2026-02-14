import { storage } from "../server/storage";
import { tasks, stopwatchSessions } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  const existingTasks = await storage.getTasks();
  if (existingTasks.length > 0) {
    console.log("Database already seeded.");
    return;
  }

  // Create some initial tasks
  const task1 = await storage.createTask({
    title: "Deep Work Session",
    description: "Focus on the most important task of the day.",
    color: "#3b82f6", // Blue
    estimatedDuration: 45,
    completed: false
  });

  const task2 = await storage.createTask({
    title: "Email Triage",
    description: "Clear out the inbox.",
    color: "#10b981", // Green
    estimatedDuration: 15,
    completed: false
  });

  const task3 = await storage.createTask({
    title: "Project Planning",
    description: "Review roadmap and next steps.",
    color: "#8b5cf6", // Purple
    estimatedDuration: 30,
    completed: false
  });

  console.log("Seeded tasks:", [task1, task2, task3].map(t => t.title));

  // Create a sample session history
  const now = new Date();
  const thirtyMinsAgo = new Date(now.getTime() - 30 * 60 * 1000);
  
  await storage.createSession({
    taskId: task1.id,
    label: "Deep Work Session",
    startTime: thirtyMinsAgo,
    endTime: now,
    duration: 30 * 60 * 1000 // 30 mins
  });

  console.log("Seeded session history.");
}

seed().catch(console.error);
