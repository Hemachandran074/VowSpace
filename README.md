# VowSpace

**Design. Visualize. Customize. Celebrate.**

VowSpace is a multi-tenant SaaS platform for 3D wedding planning and decoration design on desktop and mobile web. Wedding decorators build parametric 3D venues, lay out scenes from a certified catalog of 3D assets, and share interactive links with clients—who can review designs, customize permitted elements as proposals, and issue formal approvals without creating an account.

---

## Tech Stack

- **Frontend (`apps/web`)**: Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui, Three.js, React Three Fiber, Drei, Zustand, Zod, Lucide React, `@supabase/ssr`
- **Shared Types (`packages/api-types`)**: TypeScript types generated from FastAPI's OpenAPI specification via `openapi-typescript`
- **Backend (`apps/api`)**: Python 3.12, `uv`, FastAPI, Pydantic v2 (`pydantic-settings`), PyJWT, Supabase SDK, Ruff, Pytest
- **Database, Auth & Storage (`supabase/`)**: Supabase (PostgreSQL with Row-Level Security, Auth, private Storage buckets)
- **Monorepo**: npm workspaces + Turborepo

> **v1.0 MVP scope**: No Celery, Redis, background workers, user 3D uploads, or photo-to-3D AI inference.

---

## Repository Structure

```text
VowSpace/
├── apps/
│   ├── web/                  # Next.js 16 frontend
│   │   └── src/
│   │       ├── app/          # App Router pages, layouts, globals.css tokens
│   │       ├── components/   # Shared components + ui/ (shadcn/ui)
│   │       ├── features/     # auth, dashboard, clients, venue, editor, portal, catalog
│   │       ├── three/        # React Three Fiber viewport, loaders, controls
│   │       ├── stores/       # Zustand stores (editor state, undo/redo)
│   │       ├── lib/          # API client, Supabase SSR helpers, unit conversion
│   │       └── proxy.ts      # Next.js 16 request proxy
│   └── api/                  # FastAPI backend (managed by uv)
│       ├── app/
│       │   ├── core/         # Config, JWT auth, dependencies
│       │   ├── routers/      # REST API endpoints
│       │   ├── schemas/      # Pydantic request/response models
│       │   └── services/     # Business logic
│       ├── tests/            # Pytest test suite
│       └── pyproject.toml
├── packages/
│   └── api-types/            # Generated OpenAPI TypeScript definitions
├── supabase/
│   ├── config.jsonc
│   └── migrations/           # SQL schema & RLS migrations
├── context/                  # Engineering specs, architecture, and progress tracker
├── .env.example
├── package.json
└── turbo.json
```

---

## Prerequisites

- **Node.js** 20.9+ and **npm**
- **Python** 3.12+ and **uv** (`https://docs.astral.sh/uv/`)
- **Docker Desktop** (running, required for local Supabase via `npx supabase start`)
- **Git**

---

## Getting Started

### 1. Install dependencies

```bash
npm install
uv --directory apps/api sync
```

### 2. Start local Supabase

Make sure Docker Desktop is running, then start the local Supabase stack:

```bash
npx supabase start
```

Check local URLs and keys at any time with:

```bash
npx supabase status
```

### 3. Configure environment variables

Use [`.env.example`](./.env.example) as a reference to create:

- **`apps/web/.env.local`**:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_API_URL=http://localhost:8000`
- **`apps/api/.env`**:
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `CORS_ORIGINS=["http://localhost:3000"]`

> **Security note**: Never place `SUPABASE_SERVICE_ROLE_KEY` in `apps/web/.env.local`—it bypasses Row-Level Security.

### 4. Run development servers

Run the backend and frontend in separate terminals from the repository root:

```bash
# Terminal 1 — FastAPI (http://localhost:8000, docs at /docs, health at /health)
npm run dev:api

# Terminal 2 — Next.js (http://localhost:3000)
npm run dev
```

---

## Scripts

Run from the repository root:

| Command | Description |
| --- | --- |
| `npm run dev` | Start frontend development server via Turborepo |
| `npm run build` | Build workspace packages and Next.js production bundle |
| `npm run lint` | Run ESLint across workspace packages |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run dev:api` | Start FastAPI server with reload on port `8000` |
| `npm run test:api` | Run `pytest` in `apps/api` |
| `npm run lint:api` | Run `ruff check` in `apps/api` |
| `npm run gen:types` | Regenerate `packages/api-types/src/schema.d.ts` from running API (`http://localhost:8000/openapi.json`) |

---

## Documentation

Engineering specs and workflow rules live in [`context/`](./context):

- [`context/project-overview.md`](./context/project-overview.md) — Product overview, MVP scope, and success criteria
- [`context/architecture.md`](./context/architecture.md) — Stack, system boundaries, storage model, auth, and invariants
- [`context/code-standards.md`](./context/code-standards.md) — TypeScript, Next.js 16, R3F, FastAPI, and data conventions
- [`context/ui-context.md`](./context/ui-context.md) — Adaptive theme tokens, typography, layout patterns, and icons
- [`context/SETUP.md`](./context/SETUP.md) — Monorepo setup and troubleshooting guide
- [`context/ai-workflow-rules.md`](./context/ai-workflow-rules.md) — Spec-driven development rules
- [`context/progress-tracker.md`](./context/progress-tracker.md) — Current build phase, completed units, and open questions
