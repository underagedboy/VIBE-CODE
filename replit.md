# replit.md

## Overview

This is a **Digital Countdown Timer & Stopwatch Web Application** — a productivity-focused timer tool with a premium, glassmorphic dark UI. It features a countdown timer with iOS-style wheel pickers, a stopwatch with lap tracking, task management, session history logging, and an AI assistant panel that can generate task plans via OpenAI. The app is built as a full-stack TypeScript application with a React frontend and Express backend, backed by PostgreSQL.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript, bundled by Vite
- **Routing**: Wouter (lightweight client-side router) — single main page at `/`
- **State Management**: TanStack React Query for server state (tasks, sessions); local React state for timer/stopwatch logic
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives, styled with Tailwind CSS and CSS variables
- **Animations**: Framer Motion for tab transitions, circular timer progress, and panel animations
- **Wheel Picker**: Embla Carousel configured for vertical axis scrolling (iOS-style time picker)
- **Styling**: Tailwind CSS with a custom dark glassmorphic theme; CSS variables for theming; custom fonts (Plus Jakarta Sans, Outfit, JetBrains Mono)
- **Path Aliases**: `@/` → `client/src/`, `@shared/` → `shared/`, `@assets/` → `attached_assets/`

### Backend
- **Framework**: Express 5 on Node.js, written in TypeScript (run via `tsx`)
- **API Design**: RESTful JSON API under `/api/` prefix. Route definitions and Zod validation schemas are centralized in `shared/routes.ts` for type-safe client-server contracts
- **AI Integration**: OpenAI API (via Replit AI Integrations environment variables) for task planning — endpoint at `/api/ai/plan`
- **Dev Server**: Vite dev server is mounted as Express middleware in development for HMR; in production, static files are served from `dist/public`
- **Build**: Custom build script (`script/build.ts`) uses Vite for client and esbuild for server, outputting to `dist/`

### Data Storage
- **Database**: PostgreSQL via `DATABASE_URL` environment variable
- **ORM**: Drizzle ORM with `drizzle-zod` for automatic Zod schema generation from table definitions
- **Schema Location**: `shared/schema.ts` (main tables) and `shared/models/chat.ts` (conversation/message tables)
- **Tables**:
  - `tasks` — id, title, description, color, estimatedDuration (minutes), completed, createdAt
  - `stopwatch_sessions` — id, taskId (nullable FK), label, startTime, endTime, duration (ms), createdAt
  - `conversations` — id, title, createdAt (for AI chat integration)
  - `messages` — id, conversationId (FK), role, content, createdAt
- **Migrations**: Drizzle Kit with `db:push` command for schema sync; migration files output to `./migrations`
- **Storage Layer**: `server/storage.ts` implements `IStorage` interface with `DatabaseStorage` class using Drizzle queries

### Replit AI Integrations
The project includes pre-built integration modules in `server/replit_integrations/` and `client/replit_integrations/`:
- **Chat**: Text-based conversation routes and storage (`/api/conversations`)
- **Audio**: Voice recording, streaming playback via AudioWorklet, speech-to-text, text-to-speech
- **Image**: Image generation via `gpt-image-1` model
- **Batch**: Utility for batch processing with rate limiting and retries

### Key Design Decisions

1. **Shared type contracts**: The `shared/` directory contains schema definitions and route contracts used by both client and server, ensuring type safety across the stack without code duplication.

2. **Centralized route definitions**: `shared/routes.ts` defines all API paths, methods, input schemas, and response schemas in one place. Client hooks reference these directly for fetch calls and response parsing.

3. **Client-side timer logic**: Timer and stopwatch state runs entirely in the browser using `setInterval` and React state. The server only stores completed sessions and task metadata — no real-time sync needed.

4. **Component library**: shadcn/ui components are copied into `client/src/components/ui/` (not installed as a package), allowing full customization. The project uses the new-york style variant with extensive Radix UI primitive coverage.

## External Dependencies

- **PostgreSQL**: Required. Connection via `DATABASE_URL` environment variable. Used for all persistent data (tasks, sessions, conversations, messages).
- **OpenAI API**: Used for AI task planning and chat features. Configured via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables (Replit AI Integrations).
- **Google Fonts**: Loaded via CDN in `client/index.html` for typography (DM Sans, Fira Code, Geist Mono, Architects Daughter).
- **npm packages of note**: `framer-motion` (animations), `embla-carousel-react` (wheel pickers), `date-fns` (time formatting), `recharts` (charts), `wouter` (routing), `zod` (validation), `drizzle-orm` + `drizzle-zod` (database), `connect-pg-simple` (session store).