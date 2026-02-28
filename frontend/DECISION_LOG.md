# Decision Log

## How AI was used

- **Scaffolding**: Next.js app, Prisma schema, folder structure, and config types/Zod were created with AI assistance and then adjusted to match the spec (e.g. SQLite for local, single home screen, exact API surface).
- **Implementation**: API routes, React Query hooks, Context providers, MUI components, and drag-and-drop (DndContext, SortableContext, useSortable) were implemented with AI; logic was reviewed and kept in line with the plan (no extra features).
- **Fixes**: Build and type errors (Snackbar children type, Prisma `config` type, duplicate imports, unused props) were fixed with AI assistance.

## What was changed or rejected

- **State**: Plan specified Context API for draft state and React Query for server state; implemented as such. No Zustand.
- **Component library**: Plan specified MUI; used MUI for forms, buttons, dialogs, snackbars, and added `@mui/icons-material` for icons.
- **Database**: Plan allowed PostgreSQL or SQLite; chose SQLite for zero-friction local dev and documented PostgreSQL for production.
- **Auth**: Simple Bearer token check against `AUTH_TOKEN`; no login UI or user table usage in this scope.
- **Enhancement**: Only drag-and-drop carousel reorder was implemented (with handle, animation, touch, keyboard, delete confirmation). No other enhancements.

## Key technical tradeoffs

| Decision | Tradeoff |
|----------|----------|
| **MUI + Tailwind** | MUI for components and layout patterns; Tailwind for spacing and grid. Clear separation; some overlap in layout. |
| **React Query for server state** | Cache, loading, and errors live in React Query; draft in Context. Clean split; components must use both where needed. |
| **JSON config in Prisma** | Flexible schema and simple versioning; no relational integrity or querying inside config. |
| **Single writer / last save wins** | No optimistic locking or conflict UI; acceptable for single-user builder. |
| **@dnd-kit for reorder** | Accessible and maintained; only the handle triggers drag (not the whole card). Keyboard reorder via built-in sensor. |

## What would be improved with more time

- **Auth**: Real login (e.g. NextAuth or custom with User table), refresh tokens, and secure token storage.
- **Optimistic locking**: Version or timestamp on revisions to detect concurrent edits and show a clear “someone else saved” flow.
- **Revision diff**: Compare two revisions (e.g. side-by-side or inline diff) before restoring.
- **Image upload**: Store images (e.g. S3 or R2) instead of URL-only; validate and resize.
- **Tests**: Unit tests for config schema and API handlers; integration tests for save/publish/restore.
- **E2E**: Playwright or Cypress for critical flows (edit → save → publish → restore).
- **Error boundaries**: React error boundaries and clearer recovery for failed mutations.
