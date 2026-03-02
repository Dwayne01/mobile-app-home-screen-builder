# Decision Log

## How AI was used

- **Scaffolding**: Next.js frontend, NestJS backend, Prisma schema, folder structure, and config types/Zod were created with AI assistance and then adjusted to match the spec (separate frontend/backend, PostgreSQL, JWT auth with roles, exact API surface).
- **Implementation**: NestJS controllers/services, Auth module (register/login, JWT, guards), React Query hooks, Context providers, MUI components, and drag-and-drop (DndContext, SortableContext, useSortable) were implemented with AI; logic was reviewed and kept in line with the plan.
- **Fixes**: Build and type errors (Snackbar children type, Prisma `config` type, duplicate imports, unused props, CORS config) were fixed with AI assistance.
- **Documentation**: The comprehensive root README (architecture diagram, role table, seed details, env variable tables, API endpoint reference) was generated with AI from source code inspection.

## What was changed or rejected

- **Architecture**: Moved from a monolithic Next.js app (API routes inside the frontend) to a **separate NestJS backend** (`backend/`) and **Next.js frontend** (`frontend/`). This provides a clearer separation of concerns, proper NestJS dependency injection, and independent scaling.
- **Database**: Switched from SQLite to **PostgreSQL only**. The Prisma schema uses `JSONB` and native enums (`UserRole`) which are PostgreSQL-specific.
- **Auth**: Replaced the simple static `AUTH_TOKEN` Bearer check with a **full authentication system**: User model with hashed passwords (bcrypt), register/login endpoints, signed JWT tokens (7-day expiry), and an `AuthGuard` that verifies the JWT on every protected request.
- **RBAC**: Added a **role-based access control** system with three hierarchical roles (`VIEWER` → `EDITOR` → `ADMIN`). Write operations (save, publish, restore) require at least the `EDITOR` role. New registrations default to `VIEWER`.
- **State**: Plan specified Context API for draft state and React Query for server state; implemented as such. No Zustand.
- **Component library**: Plan specified MUI; used MUI for forms, buttons, dialogs, snackbars, and added `@mui/icons-material` for icons.
- **Drag-and-drop**: Both carousel image reorder and section reorder are implemented via @dnd-kit (handle, animation, touch, keyboard support).

## Key technical tradeoffs

| Decision                           | Tradeoff                                                                                                              |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Separate NestJS backend**        | Clear API boundary and proper DI; requires running two processes in development and coordinating CORS / env vars.     |
| **PostgreSQL (no SQLite)**         | Full `JSONB` and enum support; requires a running PostgreSQL instance even for local dev.                             |
| **JWT auth (7-day, no refresh)**   | Stateless and simple; no token revocation or refresh rotation. Acceptable for an internal tool.                       |
| **Hierarchical RBAC**              | ADMIN inherits EDITOR inherits VIEWER — simple model. No per-resource permissions or custom role definitions.         |
| **MUI + Tailwind**                 | MUI for components and layout patterns; Tailwind for spacing and grid. Clear separation; some overlap in layout.      |
| **React Query for server state**   | Cache, loading, and errors live in React Query; draft in Context. Clean split; components must use both where needed. |
| **JSON config in JSONB column**    | Flexible schema and simple versioning; no relational integrity or querying inside config.                             |
| **Immutable revisions**            | Every save/restore creates a new row. Full history preserved; storage grows linearly.                                 |
| **Single writer / last save wins** | No optimistic locking or conflict UI; acceptable for single-user builder.                                             |
| **@dnd-kit for reorder**           | Accessible and maintained; only the handle triggers drag (not the whole card). Keyboard reorder via built-in sensor.  |

## What would be improved with more time

- **Token refresh**: Add refresh-token rotation and shorter access-token lifetimes for better security.
- **Admin UI**: User management panel (list users, change roles, disable accounts) for ADMIN users.
- **Optimistic locking**: Version or timestamp on revisions to detect concurrent edits and show a clear "someone else saved" flow.
- **Revision diff**: Compare two revisions (e.g. side-by-side or inline diff) before restoring.
- **Image upload**: Store images (e.g. S3 or R2) instead of URL-only; validate and resize.
- **Tests**: Unit tests for config schema, NestJS services, and guards; integration tests for save/publish/restore.
- **E2E**: Playwright or Cypress for critical flows (register → login → edit → save → publish → restore).
- **Revision / publish attribution**: Track and display which user created each revision and which user published it (add `createdByUserId` and `publishedByUserId` foreign keys to `HomeScreenRevision` / `HomeScreen`).
- **Draft persistence**: Save the in-progress draft to the server (or local storage) so users can close the browser and return to their unsaved edits without losing work.
- **Dynamic section builder**: Allow users to add, remove, and configure arbitrary section types (e.g. banner, video, product grid) instead of the fixed carousel / text / CTA set — turning the builder into a fully extensible page composer.
- **Error boundaries**: React error boundaries and clearer recovery for failed mutations.
- **Docker Compose**: Single `docker compose up` to start PostgreSQL, backend, and frontend together.
