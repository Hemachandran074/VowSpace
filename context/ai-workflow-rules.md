# AI Workflow Rules

## Approach

Build VowSpace incrementally using a spec-driven workflow. `VowSpace SRS v1.0 (MVP)` is the source of truth for what the MVP does. The context files restate it for working use: `project-overview.md` says what to build, `architecture.md`, `code-standards.md` and `ui-context.md` say how to build it, and `progress-tracker.md` says where things stand. Always implement against these specs; do not infer or invent behavior from scratch.

Read all six files at the start of every session. Items marked **(Proposed)** are not confirmed: ask before relying on one, then remove the mark once confirmed. If a context file disagrees with the SRS, stop and raise it instead of choosing.

## Scoping Rules

- Work on one feature unit at a time, one SRS module or part of a module.
- Prefer small, verifiable increments over large speculative changes.
- Do not combine unrelated system boundaries in a single implementation step.
- Build nothing listed under Out of Scope in `project-overview.md`: no photo-to-3D, no decorator 3D uploads, no background workers, no multiplayer editing.

## When to Split Work

Split an implementation step if it combines:

- 3D editor changes and backend or database changes
- A schema migration and new UI
- Row-level security policies and feature logic
- Share-link or approval logic and editor logic
- Multiple unrelated API routes
- Behavior not clearly defined in the context files

If a change cannot be verified end to end quickly, the scope is too broad. Split it.

## Handling Missing Requirements

- Do not invent product behavior not defined in the context files or the SRS.
- If a requirement is ambiguous, resolve it in the relevant context file before implementing.
- If a requirement is missing, add it as an open question in `progress-tracker.md` before continuing.

## Protected Files

Do not modify the following unless explicitly instructed:

- `apps/web/src/components/ui/*` — generated shadcn/ui components; add or update them through the CLI
- Migrations in `supabase/migrations/` that have already been applied; add a new migration instead
- `.env*` files and any secrets
- Lock files, except through the package manager
- Third-party library internals

## Keeping Docs in Sync

Update the relevant context file whenever implementation changes:

- System architecture or boundaries
- Storage model or schema decisions
- Code conventions or standards
- Feature scope
- Design tokens or layout patterns

## Before Moving to the Next Unit

1. The current unit works end to end within its defined scope.
2. No invariant defined in `architecture.md` was violated.
3. `progress-tracker.md` reflects the completed work and names the SRS requirement IDs covered.
4. `npm run build` passes in `apps/web/` (or via `npm run build` at repo root).
5. Backend tests pass (`uv run pytest` in `apps/api/`) if the backend changed.
6. If data access changed, tenant isolation was checked with a user from a second organization.
