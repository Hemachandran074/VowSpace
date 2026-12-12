# Code Standards

Confirmed engineering conventions for VowSpace alongside rules required by the SRS.

## General

- Keep modules small and single-purpose.
- Fix root causes, do not layer workarounds.
- Do not mix unrelated concerns in one component or route.
- Add a dependency only when it clearly saves work, and record why in `progress-tracker.md`.
- Name the SRS requirement ID in the commit or progress note for each unit built.

## TypeScript

- Strict mode is required throughout the project.
- Avoid `any`; use explicit interfaces, or `unknown` and narrow it.
- Validate unknown external input (API responses, scene JSON, share-link payloads) with Zod before trusting it.
- Generate Supabase and API types instead of copying them by hand.

## Next.js 16

- Default to Server Components.
- Add `"use client"` only where browser interaction requires it.
- Load the 3D viewport as a client component with SSR disabled.
- Await `params`, `searchParams`, `cookies()` and `headers()`.
- Use `proxy.ts`, not `middleware.ts`, for request interception, and never as the only access check.
- Keep route handlers focused on a single responsibility.

## Three.js / React Three Fiber

- Do not call React or Zustand setters on every frame; use refs inside `useFrame`.
- Subscribe to Zustand with narrow selectors.
- Render repeated items such as chairs, tables and fixtures with `InstancedMesh` (NFR-PERF-03).
- Stay within 100 draw calls per frame (NFR-PERF-03).
- Load only Draco-compressed GLB with KTX2 or WebP textures (FR-AST-05).
- Use meters, Y-up, with the model pivot at floor center (FR-AST-05).
- Dispose of any geometry, material or texture you create manually.
- Show a loading state and a fallback for any model that fails to load.
- Size touch handles for mobile; interactive touch targets are at least 44×44 points (NFR-UX-02).

## Python / FastAPI

- Use Python 3.12 with type hints everywhere.
- Validate every request and response with Pydantic models (NFR-SEC-04).
- Keep routers thin; business rules belong in `services/`.
- Do not start background jobs from a request handler.

## Styling

- Use CSS custom property tokens; no hardcoded hex values in components.
- Follow the border radius scale defined in `ui-context.md`.
- Build on shadcn/ui components before writing custom ones.

## API Routes

- Validate and parse request input before any logic runs.
- Enforce authentication, tenant and role checks before any read or mutation of private data.
- Return consistent shapes: `{ "data": ... }` or `{ "error": { "code", "message" } }`.
- Use correct HTTP status codes.
- Standard REST calls should answer within 400 ms at p95 (NFR-PERF-05).
- Check MIME type and file size on every upload.

## Data and Storage

- Metadata and the JSON scene graph belong in the database.
- Models, previews and logos belong in private object storage, served by signed URLs that expire within 15 minutes (NFR-SEC-02).
- Do not store model files in the database.
- Change the schema only through migrations, and enable row-level security on every new table.
- Store all lengths in meters (FR-VEN-02).
- Never store a share token or PIN in plain text; store hashes only (NFR-SEC-03).
- Deprecate catalog assets with a soft-delete flag, never by removing files (NFR-REL-01).
- Record source, licence and certification data before any asset is certified (FR-AST-01).

## File Organization

- `apps/web/src/app/` — routes and layouts
- `apps/web/src/components/ui/` — shadcn/ui components
- `apps/web/src/components/` — shared app components
- `apps/web/src/features/` — feature code: `auth/`, `dashboard/`, `clients/`, `venue/`, `editor/`, `portal/`, `catalog/`
- `apps/web/src/three/` — R3F components, loaders, controls
- `apps/web/src/stores/` — Zustand stores (editor state, undo/redo)
- `apps/web/src/lib/` — clients, utilities, types
- `packages/api-types/` — generated OpenAPI TypeScript types
- `apps/api/app/routers/` — endpoints
- `apps/api/app/schemas/` — Pydantic models
- `apps/api/app/services/` — business logic
- `apps/api/tests/` — backend tests
- `supabase/migrations/` — SQL migrations and security policies
