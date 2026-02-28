# Home Screen Builder

A monolithic full-stack web application for configuring a mobile app home screen. Merchandisers can edit content, preview in real time, save drafts, publish versions, and restore past revisions.

## Features

- **Home Screen Builder**: Image carousel (add, edit, remove, reorder via drag-and-drop), text section (title, description, colors), and CTA (label, URL, colors).
- **Real-time preview**: Mobile device frame with small (375px) and large (430px) widths.
- **Draft / Save / Publish**: Edits stay in draft until Save; Publish marks a revision as live. Unsaved changes indicator and success/error toasts.
- **Revision history**: List of revisions, restore any revision (creates a new revision), and see which is published.
- **Authenticated API**: All data access via backend routes with Bearer token auth.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS, MUI (Material UI), React Query, Context API, @dnd-kit (drag-and-drop).
- **Backend**: NestJS (Node/Express), Prisma, PostgreSQL (via `DATABASE_URL`).
- **Validation**: Zod (shared client/server) describing the home screen config (carousel, text section, CTA).

## Setup

1. **Clone and install**

   ```bash
   cd mobile-app-home-screen-builder
   npm install
   ```

2. **Environment**

   Copy the example env and set at least `DATABASE_URL` and `AUTH_TOKEN`:

   ```bash
   cp .env.example .env
   ```

   Edit `.env`:

   - `DATABASE_URL`: SQLite for local (e.g. `file:./prisma/dev.db`) or a PostgreSQL URL.
   - `AUTH_TOKEN`: Secret used for `Authorization: Bearer <token>`. For local dev you can set `NEXT_PUBLIC_AUTH_TOKEN` to the same value so the UI can call the API.

3. **Database**

   ```bash
   npx prisma migrate dev
   npm run db:seed
   ```

4. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Use the builder to edit the home screen, save, publish, and restore revisions.

## Scripts

- `npm run dev` – Start Next.js dev server.
- `npm run build` – Production build.
- `npm run start` – Start production server.
- `npm run lint` – Run ESLint.
- `npm run db:seed` – Seed the database with a default home screen and one revision.

## Architecture (high-level)

```
Browser (React + Preview)
        │
        │ HTTP (JSON), Authorization: Bearer <token>
        ▼
Next.js frontend (frontend/) ──► NestJS backend (backend/ home-screen module)
                                │
                                ▼
                             Prisma → PostgreSQL
```

- **State**: Draft config lives in React Context; server state (revisions, published) is fetched and mutated via React Query.
- **Config**: Stored as JSON in `HomeScreenRevision.config` (carousel, textSection, cta) in the database, validated against the shared Zod schema. Array order of carousel images is display order.
- **Revisions**: Immutable. Save creates a new revision; Restore creates a new revision from an old one (new row). Publish updates which revision is “live” via a `publishedRevisionId` pointer and `isPublished` flag.

## Tradeoffs and assumptions

- **Single home screen**: One logical home screen per app (single tenant). No multi-tenant or RBAC.
- **JSON config**: Flexible and easy to version; not ideal for querying inside config.
- **Bearer token auth**: Simple and sufficient for the exercise; not a full auth system.
- **SQLite default**: Easiest local run; use PostgreSQL and connection pooling for production scale.
- **Last save wins**: No optimistic locking; suitable for single-user editing.

## Decision Log

See [DECISION_LOG.md](./DECISION_LOG.md) for AI usage, changes/rejections, and improvements.
