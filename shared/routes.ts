import { z } from "zod";
import { insertTaskSchema, insertSessionSchema, tasks, stopwatchSessions, aiPlanSchema } from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  tasks: {
    list: {
      method: "GET" as const,
      path: "/api/tasks" as const,
      responses: {
        200: z.array(z.custom<typeof tasks.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/tasks" as const,
      input: insertTaskSchema,
      responses: {
        201: z.custom<typeof tasks.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: "PATCH" as const,
      path: "/api/tasks/:id" as const,
      input: insertTaskSchema.partial(),
      responses: {
        200: z.custom<typeof tasks.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/tasks/:id" as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
  sessions: {
    list: {
      method: "GET" as const,
      path: "/api/sessions" as const,
      responses: {
        200: z.array(z.custom<typeof stopwatchSessions.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/sessions" as const,
      input: insertSessionSchema,
      responses: {
        201: z.custom<typeof stopwatchSessions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  ai: {
    plan: {
      method: "POST" as const,
      path: "/api/ai/plan" as const,
      input: z.object({
        tasks: z.array(z.object({
          name: z.string(),
          duration: z.string().optional(), // User input string like "2 hours" or "30 mins"
        })),
        preferences: z.string().optional()
      }),
      responses: {
        200: aiPlanSchema,
        500: errorSchemas.internal
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
