# Home Screen Builder

A full-stack web application that lets merchandisers configure a mobile app home screen. Users can visually edit an image carousel, text section, and call-to-action (CTA), preview changes in a simulated device frame, save drafts, publish versions, and roll back to any previous revision.

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Architecture](#architecture)
4. [Project Structure](#project-structure)
5. [User Roles & Permissions](#user-roles--permissions)
6. [Home Screen Config Schema](#home-screen-config-schema)
7. [Database Seed](#database-seed)
8. [Prerequisites](#prerequisites)
9. [Environment Variables](#environment-variables)
10. [Setup & Run](#setup--run)
11. [API Endpoints](#api-endpoints)
12. [Available Scripts](#available-scripts)
13. [Tradeoffs & Assumptions](#tradeoffs--assumptions)
14. [Decision Log](#decision-log)

---

## Features

| Area                          | Details                                                                                                                                                                                                                       |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Builder**                   | Image carousel (add, edit, remove, drag-and-drop reorder), text section (title, description, colours), CTA (label, URL, colours). Sections are also drag-and-drop reorderable.                                                |
| **Live preview**              | Mobile device frame toggling between small (375 px) and large (430 px) widths; updates instantly as the config changes.                                                                                                       |
| **Draft / Save / Publish**    | Edits stay in an in-memory draft until the user clicks **Save** (creates a new immutable revision). **Publish** marks a revision as the live version. An unsaved-changes indicator and success/error toasts provide feedback. |
| **Revision history**          | Chronological list of all saved revisions. Any revision can be **restored** (creates a new revision with the old config). The currently published revision is highlighted.                                                    |
| **Authentication**            | Register / Login with email + password. Passwords are hashed with bcrypt; sessions use signed JWT tokens (7-day expiry).                                                                                                      |
| **Role-based access control** | Three roles — **VIEWER**, **EDITOR**, **ADMIN** — with a hierarchical guard (higher role inherits all lower permissions).                                                                                                     |

---

## Tech Stack

### Frontend (`frontend/`)

| Concern       | Library                                                                 |
| ------------- | ----------------------------------------------------------------------- |
| Framework     | **Next.js 14** (App Router) + **React 18** + **TypeScript**             |
| Styling       | **Tailwind CSS** + **MUI (Material UI v7)** + **@emotion**              |
| Server state  | **@tanstack/react-query v5** (fetching, caching, mutations)             |
| Client state  | React **Context API** (`AuthContext`, `BuilderContext`, `ToastContext`) |
| Drag-and-drop | **@dnd-kit** (core + sortable)                                          |
| Validation    | **Zod v4** (shared config validation)                                   |
| Icons         | **@mui/icons-material**                                                 |

### Backend (`backend/`)

| Concern    | Library                                                                      |
| ---------- | ---------------------------------------------------------------------------- |
| Framework  | **NestJS 10** (Express adapter)                                              |
| ORM        | **Prisma** (PostgreSQL)                                                      |
| Auth       | **bcryptjs** (password hashing), **jsonwebtoken** (JWT signing/verification) |
| Validation | **Zod v4** (request body validation)                                         |
| Runtime    | **Node.js** (compiled with **@swc/core** via ts-node for dev)                |

---

## Architecture

```
┌─────────────────────────────────────────────┐
│              Browser (React)                │
│                                             │
│  AuthContext ◄── Login / Register pages      │
│  BuilderContext ◄── Carousel / Text / CTA   │
│  ToastContext ◄── Success / error toasts     │
│  React Query ◄── Revisions, published data  │
│                                             │
│  ┌──────────────┐   ┌──────────────────┐    │
│  │ Builder Panel│   │ Device Preview   │    │
│  └──────────────┘   └──────────────────┘    │
└──────────────┬──────────────────────────────┘
               │  HTTP/JSON
               │  Authorization: Bearer <JWT>
               ▼
┌──────────────────────────────────────────────┐
│   Next.js Frontend (localhost:3000)           │
│   /api/* proxy routes (optional pass-through) │
└──────────────┬───────────────────────────────┘
               │  HTTP/JSON
               ▼
┌──────────────────────────────────────────────┐
│   NestJS Backend (localhost:3001)             │
│                                              │
│   AuthController   POST /auth/register       │
│                    POST /auth/login           │
│                                              │
│   HomeScreenController (JWT + RolesGuard)    │
│     GET  /home-screen                        │
│     GET  /home-screen/revisions              │
│     POST /home-screen/revisions      [EDITOR]│
│     POST .../publish                 [EDITOR]│
│     POST .../restore                 [EDITOR]│
│                                              │
│   PublicHomeScreenController (no auth)       │
│     GET  /home-screen/published              │
└──────────────┬───────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────┐
│         PostgreSQL (via Prisma ORM)          │
│                                              │
│   User  ─  HomeScreen  ─  HomeScreenRevision │
└──────────────────────────────────────────────┘
```

### State management split

- **Draft config** (what the user is editing) lives in `BuilderContext` (React state).
- **Server state** (revisions, published config) is managed by React Query.
- The two meet in `HydrateDraftFromServer`, which seeds the draft from the latest server revision on first load.

---

## Project Structure

```
mobile-app-home-screen-builder/
├── backend/                    # NestJS API server
│   ├── prisma/
│   │   ├── schema.prisma       # Data model (User, HomeScreen, HomeScreenRevision)
│   │   ├── seed.ts             # Seeds admin user + default home screen
│   │   └── migrations/         # PostgreSQL migration SQL
│   └── src/
│       ├── main.ts             # Bootstrap (CORS, port 3001)
│       ├── app.module.ts
│       ├── auth/               # Register, Login, JWT, AuthGuard, RolesGuard
│       ├── home-screen/        # CRUD + publish/restore, Zod validation
│       └── prisma/             # PrismaService (singleton)
│
├── frontend/                   # Next.js 14 App Router
│   ├── app/
│   │   ├── page.tsx            # Main builder page (protected)
│   │   ├── login/page.tsx      # Login form
│   │   ├── register/page.tsx   # Registration form
│   │   ├── preview/page.tsx    # Public-facing preview (no auth)
│   │   └── api/home-screen/    # Next.js route handlers (proxy to backend)
│   ├── components/
│   │   ├── builder/            # CarouselEditor, CTASectionEditor, TextSectionEditor, SortableSectionWrapper
│   │   └── preview/            # ConfigPreview, DeviceFrame, MobileFrame, PreviewContent
│   ├── contexts/               # AuthContext, BuilderContext, ToastContext
│   ├── hooks/                  # useAuth, useHomeScreen, useRevisions, usePublishedConfig, …
│   └── lib/                    # api-client, config-schema (Zod), prisma client, query-keys
│
└── README.md                   # ← You are here
```

---

## User Roles & Permissions

The application uses a **hierarchical** role system. A higher role automatically inherits all permissions of lower roles.

| Role     | Level | Permissions                                                                                               |
| -------- | :---: | --------------------------------------------------------------------------------------------------------- |
| `VIEWER` |   0   | Read the current home screen config and revision list. Cannot save, publish, or restore.                  |
| `EDITOR` |   1   | Everything a VIEWER can do, **plus** save new revisions, publish a revision, and restore a past revision. |
| `ADMIN`  |   2   | Everything an EDITOR can do. Reserved for future admin-only operations (e.g. user management).            |

New accounts created through the `/register` endpoint default to the **VIEWER** role.

**How it works:** The `AuthGuard` extracts and verifies the JWT from the `Authorization: Bearer <token>` header, attaching the decoded payload (including `role`) to the request. The `RolesGuard` then checks the route's `@Roles()` decorator against the user's role level. If the user's level is below the minimum required, a `403 Forbidden` response is returned.

---

## Home Screen Config Schema

Every saved revision stores a JSON `config` blob validated by a shared **Zod** schema:

```jsonc
{
  "carousel": {
    "images": [
      {
        "id": "<uuid>",
        "url": "https://…",
        "aspectRatio": "portrait | landscape | square",
      },
    ],
  },
  "textSection": {
    "title": "Welcome",
    "description": "Discover our collection",
    "titleColor": "#000000",
    "descriptionColor": "#333333",
  },
  "cta": {
    "label": "Shop Now",
    "url": "https://example.com/shop",
    "backgroundColor": "#1976d2",
    "textColor": "#ffffff",
  },
  "sectionOrder": ["carousel", "textSection", "cta"],
}
```

The `sectionOrder` array controls the visual order of sections in the preview and can be rearranged via drag-and-drop in the builder.

---

## Database Seed

Running the seed script (`pnpm db:seed` inside `backend/`) performs two actions:

1. **Creates an admin user** (if one does not already exist):

   | Field    | Value                                      |
   | -------- | ------------------------------------------ |
   | Email    | `admin@admin.com`                          |
   | Password | `admin123` (hashed with bcrypt, 10 rounds) |
   | Role     | `ADMIN`                                    |

2. **Creates a default home screen** with one initial revision containing the default config (empty carousel, "Welcome" text section, "Shop Now" CTA).

> **Tip:** After seeding, log in with the admin credentials to immediately start editing. Create additional users via the `/register` page — they will be assigned the `VIEWER` role by default.

---

## Prerequisites

| Dependency             | Minimum version                      |
| ---------------------- | ------------------------------------ |
| **Node.js**            | 18+                                  |
| **pnpm** (recommended) | 8+ (npm/yarn also work)              |
| **PostgreSQL**         | 14+ (must be running and accessible) |

---

## Environment Variables

### Backend (`backend/.env`)

| Variable          | Required | Default                               | Description                                                                             |
| ----------------- | :------: | ------------------------------------- | --------------------------------------------------------------------------------------- |
| `DATABASE_URL`    | **Yes**  | —                                     | PostgreSQL connection string, e.g. `postgresql://user:pass@localhost:5432/home_builder` |
| `JWT_SECRET`      |    No    | `dev-jwt-secret-change-in-production` | Secret key used to sign and verify JWT tokens. **Change this in production.**           |
| `PORT`            |    No    | `3001`                                | Port the NestJS server listens on.                                                      |
| `FRONTEND_ORIGIN` |    No    | `http://localhost:3000`               | Allowed CORS origin for the frontend.                                                   |

### Frontend (`frontend/.env`)

| Variable                   | Required | Default                               | Description                                                                                    |
| -------------------------- | :------: | ------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` |    No    | `""` (same origin)                    | Base URL for API requests. Set to `http://localhost:3001` when running the backend separately. |
| `JWT_SECRET`               |    No    | `dev-jwt-secret-change-in-production` | Must match the backend `JWT_SECRET` if the frontend verifies tokens via its own API routes.    |

---

## Setup & Run

### 1. Clone the repository

```bash
git clone https://github.com/Dwayne01/mobile-app-home-screen-builder.git
cd mobile-app-home-screen-builder
```

### 2. Install dependencies

```bash
# Backend
cd backend
pnpm install        # or npm install

# Frontend
cd ../frontend
pnpm install        # or npm install
```

### 3. Configure environment

```bash
# Backend — create a .env file
cat > backend/.env << 'EOF'
DATABASE_URL="postgresql://user:password@localhost:5432/home_builder"
JWT_SECRET="change-me-in-production"
PORT=3001
FRONTEND_ORIGIN="http://localhost:3000"
EOF

# Frontend — create a .env file
cat > frontend/.env << 'EOF'
NEXT_PUBLIC_API_BASE_URL="http://localhost:3001"
JWT_SECRET="change-me-in-production"
EOF
```

> Make sure the `JWT_SECRET` values match in both files.

### 4. Set up the database

```bash
cd backend

# Generate the Prisma client
pnpm prisma generate

# Run migrations (creates tables in PostgreSQL)
pnpm prisma migrate dev

# Seed admin user + default home screen
pnpm db:seed
```

### 5. Start the application

Open **two terminal windows**:

```bash
# Terminal 1 — Backend (NestJS on port 3001)
cd backend
pnpm start:dev
```

```bash
# Terminal 2 — Frontend (Next.js on port 3000)
cd frontend
pnpm dev
```

### 6. Open the app

- **Builder:** [http://localhost:3000](http://localhost:3000) — log in with `admin@admin.com` / `admin123`
- **Public preview (no auth):** [http://localhost:3000/preview](http://localhost:3000/preview)

---

## API Endpoints

All endpoints are served by the NestJS backend (default `http://localhost:3001`).

### Authentication (no auth required)

| Method | Path             | Body                  | Description                                                             |
| ------ | ---------------- | --------------------- | ----------------------------------------------------------------------- |
| `POST` | `/auth/register` | `{ email, password }` | Create a new user (defaults to VIEWER role). Returns JWT + user object. |
| `POST` | `/auth/login`    | `{ email, password }` | Authenticate. Returns JWT + user object.                                |

### Home Screen (JWT required)

| Method | Path                                 | Min Role | Description                                               |
| ------ | ------------------------------------ | -------- | --------------------------------------------------------- |
| `GET`  | `/home-screen`                       | VIEWER   | Current home screen data (latest + published revisions).  |
| `GET`  | `/home-screen/revisions`             | VIEWER   | List all revisions (id, version, isPublished, createdAt). |
| `GET`  | `/home-screen/revisions/:id`         | VIEWER   | Single revision detail including config.                  |
| `POST` | `/home-screen/revisions`             | EDITOR   | Save a new revision. Body = config JSON.                  |
| `POST` | `/home-screen/revisions/:id/publish` | EDITOR   | Mark a revision as published.                             |
| `POST` | `/home-screen/revisions/:id/restore` | EDITOR   | Create a new revision from an old one's config.           |

### Public (no auth)

| Method | Path                     | Description                                      |
| ------ | ------------------------ | ------------------------------------------------ |
| `GET`  | `/home-screen/published` | Returns the currently published config (or 404). |

---

## Available Scripts

### Backend (`backend/`)

| Script          | Command                   | Description                                        |
| --------------- | ------------------------- | -------------------------------------------------- |
| Dev server      | `pnpm start:dev`          | Start NestJS with nodemon + ts-node (hot reload).  |
| Build           | `pnpm build`              | Compile TypeScript to `dist/`.                     |
| Start           | `pnpm start`              | Run the compiled production build.                 |
| Prisma generate | `pnpm prisma generate`    | Regenerate the Prisma client after schema changes. |
| Migrate         | `pnpm prisma migrate dev` | Create and apply new migrations.                   |
| Seed            | `pnpm db:seed`            | Seed admin user and default home screen.           |

### Frontend (`frontend/`)

| Script     | Command      | Description                            |
| ---------- | ------------ | -------------------------------------- |
| Dev server | `pnpm dev`   | Start Next.js dev server on port 3000. |
| Build      | `pnpm build` | Production build.                      |
| Start      | `pnpm start` | Serve the production build.            |
| Lint       | `pnpm lint`  | Run ESLint.                            |

---

## Tradeoffs & Assumptions

| Decision                               | Tradeoff                                                                                                                            |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Single home screen (single tenant)** | One logical home screen per deployment. No multi-tenant routing or per-tenant data isolation.                                       |
| **JSON config in a `JSONB` column**    | Flexible, easy to version, and simple to restore. Not ideal for querying individual fields inside the config.                       |
| **Immutable revisions**                | Every save creates a new row; restores also create a new row. No in-place updates. History is preserved but storage grows linearly. |
| **JWT auth (7-day expiry)**            | Stateless and simple; no refresh-token rotation or token revocation. Suitable for an internal tool, not production-grade.           |
| **Last save wins**                     | No optimistic locking or version conflict detection. Acceptable for single-user editing; would need locking for concurrent editors. |
| **MUI + Tailwind**                     | MUI handles components and accessibility; Tailwind handles spacing, grid, and utility classes. Slight overlap in layout concerns.   |
| **React Query + Context**              | Server state (revisions) in React Query; draft state in Context. Clean separation but components must interact with both.           |
| **@dnd-kit for drag-and-drop**         | Accessible, touch-friendly, keyboard-navigable. Only the handle triggers drag to avoid accidental moves.                            |
| **PostgreSQL required**                | Prisma schema targets PostgreSQL (`JSONB`, enums). SQLite is not supported without schema changes.                                  |

---

## Decision Log

See [frontend/DECISION_LOG.md](./frontend/DECISION_LOG.md) for detailed notes on AI usage, changes/rejections, and improvement ideas.
