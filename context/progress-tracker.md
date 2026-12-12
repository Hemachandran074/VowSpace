# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Boilerplate complete. Ready for Unit 2: Authentication, organizations, roles, and row-level security (FR-AUTH-01 to 03).

## Current Goal

- Start local Supabase (`npx supabase start`), configure `.env` / `.env.local`, and implement the initial `organizations` / `organization_members` migration and auth flow.

## Completed

- Product vision written (`VowSpace.docx`)
- SRS v1.0 (MVP) drafted, dated December 5, 2026
- Context files cleaned up, confirmed (removing `(Proposed)` marks), and aligned to SRS v1.0 monorepo
- Unit 1 — Monorepo boilerplate setup:
  - Root npm workspaces + Turborepo (`package.json`, `turbo.json`, `.gitignore`, `.env.example`)
  - Frontend (`apps/web`): Next.js 16.5.1, TypeScript strict mode, Tailwind CSS v4, shadcn/ui, VowSpace light + `[data-theme="studio"]` tokens, Fraunces/Geist fonts, Three.js / React Three Fiber / Drei, Zustand, Supabase SSR helpers, Zod, Lucide icons, `proxy.ts`, `units.ts`, `api.ts`, and feature directories
  - Shared types (`packages/api-types`): OpenAPI TypeScript generation verified against FastAPI
  - Backend (`apps/api`): Python 3.12 + `uv`, FastAPI, Pydantic v2 (`ApiResponse`/`ErrorResponse`), Ruff, Pytest, `GET /health`
  - Supabase CLI initialized (`supabase/config.jsonc`, `supabase/migrations/`)

## In Progress

- Preparing to start Unit 2 (FR-AUTH-01 to 03)

## Next Up

Confirmed build order (requirement IDs from `VowSpace SRS v1.0 (MVP)`):

1. ~~Repository setup: Next.js 16 app, FastAPI service, Supabase project~~ (Done)
2. Authentication, organizations, roles, row-level security (FR-AUTH-01 to 03)
3. Clients, projects and sub-events (FR-CRM)
4. Catalog data model, licensing fields, certification flow and test assets (FR-AUTH-04, FR-AST)
5. Venue builder: parametric venue, units, lawn toggle, structures, lighting presets (FR-VEN)
6. Editor core: palette, transforms, snapping, scene tree, undo/redo (FR-3D-01 to 04)
7. Save, autosave and edit locks (FR-3D-06, 07)
8. Mobile editor adaptation and client edit flags (FR-3D-05, 08)
9. Share links, client portal, proposals and approvals (FR-CLI)
10. Dashboard (FR-DASH)
11. Performance and security hardening against the NFRs

## Open Questions

- Quotations: `VowSpace.docx` puts basic quotations in the MVP, but the SRS has no quotation module. Build them in v1.0, or defer?
- Photo-to-3D: an earlier decision made it the last unit of the MVP, but the SRS defers it to v2.0 and later. Confirm it is deferred.
- Who produces the 30–50 certified catalog assets (in-house modular kit, commissioned hero pieces, re-skinned CC0/CC-BY models), and by when? The editor needs them.
- How does "merge" work when a decorator accepts a Client Proposal that conflicts with later edits to the master design?
- What does the client enter at approval, only a name? `approvals` stores `client_name`.
- How much of the Platform Administrator tool is built in v1.0: a full admin interface or scripts?
- Which provider hosts the "managed container VM" for the API?
- Who has legal review for CC-BY-SA assets (FR-AST-02)?
- Do client edits expire, or can a client keep multiple proposals open for one design?

## Architecture Decisions

- **The SRS governs the MVP.** `VowSpace.docx` stays as the vision. Reason: the SRS is the later, narrower and testable document, written as the single source of truth for engineering.
- **Photo-to-3D is deferred to v2.0 and later.** Reason: the SRS keeps the first release simpler and free of AI and GPU infrastructure. This replaces the earlier plan to build it as the last MVP unit.
- **No Celery, Redis or GPU service in v1.0.** Reason: simpler runtime infrastructure while there are no long-running jobs.
- **Only certified catalog assets render; no user 3D uploads.** Reason: avoids viewport crashes and malicious files, and keeps licensing clean.
- **Free internet 3D models are placeholders only.** They are flagged `is_test_asset` and cannot be certified until their licence is verified or the model is replaced. This narrows the earlier plan to use them as the starter catalog.
- **The venue is a parametric rectangle from entered dimensions.** This replaces the earlier idea of one default venue shape. Real scanned venues are Phase 2.
- **Scenes are declarative JSON graphs.** Objects stay editable and models stay small.
- **Client edits fork into a Client Proposal.** Reason: the decorator's master scene must never change without review.
- **Soft locks with a 60-second heartbeat instead of multiplayer editing.** Reason: it prevents write collisions without the complexity of CRDTs.
- **Clients use unguessable share links, not accounts.** Reason: nothing to register on a phone, and links can be hashed, PIN-protected and revoked.
- **Spatial data is metric internally**, with feet and inches shown in the interface because the Indian wedding trade uses them.

## Session Notes

- Sources read: the SRS PDF (all 15 pages) and `VowSpace.docx`.
- Differences from the first draft of these files: shadcn/ui instead of Radix UI, no Celery/Redis, no photo-to-3D, no quotations, and a different build order.
- Added packages during boilerplate setup (justified by `architecture.md` and `ui-context.md`): `turbo`, `supabase`, `openapi-typescript`, `three`, `@react-three/fiber`, `@react-three/drei`, `zustand`, `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `lucide-react`, `shadcn`, `class-variance-authority`, `tw-animate-css`, `fastapi`, `uvicorn[standard]`, `pydantic-settings`, `pyjwt[crypto]`, `httpx`, `ruff`, `pytest`.
- Context files confirmed and aligned with SRS v1.0: removed Celery/Redis/worker, photo-to-3D AI providers, and `quotes/` from `SETUP.md`; confirmed monorepo layout (`apps/web`, `apps/api`, `packages/api-types`), CSS tokens, typography, and code standards.
