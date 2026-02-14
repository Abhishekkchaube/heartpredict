# HeartGuard - Heart Disease Prediction System

## Overview

HeartGuard is a full-stack web application for predicting heart disease risk. It uses 13 medical parameters (age, sex, blood pressure, cholesterol, etc.) to assess a patient's likelihood of heart disease through a simplified heuristic-based prediction engine. The system supports three user roles: **patients** (submit health data and view predictions), **doctors** (view patient records), and **admins** (manage doctors, view statistics, manage datasets). The app is branded as "HeartGuard" and uses a clean medical-blue design language.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Monorepo Structure
The project uses a three-folder monorepo layout:
- **`client/`** — React frontend (SPA)
- **`server/`** — Express backend (API server)
- **`shared/`** — Shared types, schemas, and route definitions used by both client and server

### Frontend
- **Framework:** React with TypeScript, bundled by Vite
- **Routing:** Wouter (lightweight client-side router)
- **State/Data Fetching:** TanStack React Query for server state management
- **UI Components:** shadcn/ui (new-york style) built on Radix UI primitives
- **Styling:** Tailwind CSS with CSS variables for theming. Custom medical-blue color palette defined in `client/src/index.css`
- **Fonts:** Inter (body) and Plus Jakarta Sans (display/headings)
- **Charts:** Recharts for data visualization (disease statistics)
- **Forms:** React Hook Form with Zod resolvers for validation
- **Path aliases:** `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend
- **Framework:** Express 5 running on Node.js with TypeScript (via tsx)
- **Server entry:** `server/index.ts` creates an HTTP server
- **API pattern:** RESTful JSON API under `/api/` prefix. Routes defined in `server/routes.ts`
- **Route contracts:** Shared route definitions in `shared/routes.ts` with Zod schemas for request/response validation, used by both client and server
- **Authentication:** Simple username/password auth (passwords stored in plain text — this is MVP-level, not production-ready). No session middleware is fully wired yet; auth checking is mostly client-side with a `/api/auth/me` endpoint
- **Prediction logic:** A simplified heuristic scoring function in `server/routes.ts` (not actual ML). It assigns risk scores based on medical parameter thresholds and returns "High Risk", "Moderate Risk", or "Low Risk"
- **Dev mode:** Vite dev server middleware with HMR (`server/vite.ts`)
- **Production:** Static files served from `dist/public` (`server/static.ts`), server bundled with esbuild

### Database
- **Database:** PostgreSQL (required via `DATABASE_URL` environment variable)
- **ORM:** Drizzle ORM with `drizzle-zod` for schema-to-Zod type generation
- **Schema location:** `shared/schema.ts`
- **Migrations:** Drizzle Kit with output to `./migrations/`. Use `npm run db:push` to push schema changes
- **Tables:**
  - `users` — Unified table for patients, doctors, and admins (role-based). Includes fields like fullName, email, phone, specialization (doctors), age/gender (patients)
  - `predictions` — Heart disease prediction records with 13 medical parameters plus result and confidence score, linked to patient via `patientId`
  - `feedback` — User feedback messages
  - `datasets` — Uploaded dataset metadata

### Storage Layer
- `server/storage.ts` defines an `IStorage` interface and `DatabaseStorage` implementation using Drizzle
- Provides CRUD methods for users, predictions, feedback, and datasets

### Build System
- **Dev:** `npm run dev` — runs tsx with Vite HMR middleware
- **Build:** `npm run build` — runs `script/build.ts` which builds client with Vite and server with esbuild
- **Start:** `npm run start` — runs the production bundle from `dist/index.cjs`
- **Type check:** `npm run check` — runs tsc with noEmit

### Role-Based Access
- Routes are protected client-side via a `ProtectedRoute` component that checks the authenticated user's role
- Server-side auth middleware exists as a stub (`requireAuth`) but is not fully enforced

## External Dependencies

### Database
- **PostgreSQL** — Required. Connection string must be provided via `DATABASE_URL` environment variable. Used with `pg` (node-postgres) pool and Drizzle ORM

### Key NPM Packages
- **drizzle-orm / drizzle-kit / drizzle-zod** — ORM, migrations, and schema validation
- **express** — HTTP server framework
- **@tanstack/react-query** — Client-side data fetching and caching
- **wouter** — Client-side routing
- **react-hook-form / @hookform/resolvers** — Form handling with Zod validation
- **recharts** — Charting library for statistics visualization
- **shadcn/ui ecosystem** — Radix UI primitives, class-variance-authority, clsx, tailwind-merge, lucide-react icons
- **date-fns** — Date formatting
- **zod** — Schema validation (shared between client and server)
- **connect-pg-simple** — PostgreSQL session store (listed as dependency, may not be fully wired)

### Replit-Specific
- `@replit/vite-plugin-runtime-error-modal` — Runtime error overlay in development
- `@replit/vite-plugin-cartographer` and `@replit/vite-plugin-dev-banner` — Development-only Replit integration plugins

### No External AI/ML Services
The prediction engine is a local heuristic function, not connected to any external ML service or API. The attached assets reference ML algorithms (Naive Bayes, Decision Trees, Neural Networks) as aspirational goals, but the current implementation uses simple threshold-based scoring.