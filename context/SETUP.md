# VowSpace — Boilerplate Setup

Monorepo setup for VowSpace v1.0 (MVP) using **npm workspaces + Turborepo** (frontend), **uv** (Python backend), and **Supabase CLI** (local PostgreSQL, Auth, and Storage).

> Aligned with `VowSpace SRS v1.0 (MVP)`: **no Celery, Redis, background workers, or photo-to-3D AI providers** in v1.0.

---

## Prerequisites

| Tool | Version | Check | Install |
| --- | --- | --- | --- |
| Node.js | 20.9 or newer (Next.js 16 requirement) | `node -v` | https://nodejs.org |
| npm | Comes with Node | `npm -v` | — |
| Python | 3.12 or newer | `python --version` | https://www.python.org |
| uv | Latest | `uv --version` | https://docs.astral.sh/uv/ |
| Docker Desktop | Latest, **running** (for `supabase start`) | `docker info` | https://www.docker.com |
| Git | Any recent | `git --version` | https://git-scm.com |

---

## Final structure

```
VowSpace/
├── apps/
│   ├── web/                  # Next.js 16 (App Router, TS strict, Tailwind, shadcn/ui)
│   │   └── src/
│   │       ├── app/
│   │       ├── components/   # shared components + components/ui/ (shadcn/ui)
│   │       ├── features/     # auth/, dashboard/, clients/, venue/, editor/, portal/, catalog/
│   │       ├── three/        # R3F components, loaders, controls
│   │       ├── stores/       # Zustand (editor state, undo/redo)
│   │       └── lib/          # api client, supabase, units, env
│   └── api/                  # FastAPI (managed by uv)
│       ├── app/
│       │   ├── main.py
│       │   ├── core/         # config, auth (JWT verify), deps
│       │   ├── routers/
│       │   ├── schemas/      # Pydantic v2 models
│       │   └── services/     # business logic
│       ├── tests/
│       └── pyproject.toml
├── packages/
│   └── api-types/            # TS types generated from FastAPI's OpenAPI
├── supabase/
│   └── migrations/
├── turbo.json
└── package.json              # npm workspaces root
```

`apps/api` is deliberately **not** an npm workspace — it is Python and managed by `uv`.

---

## 1. Root and workspace

```bash
git init
npm pkg set packageManager="npm@$(npm -v)"
npm install -D turbo supabase
```

Scripts in root `package.json`:

- `npm run dev` — `turbo dev`
- `npm run build` — `turbo build`
- `npm run lint` — `turbo lint`
- `npm run dev:api` — starts FastAPI with `uvicorn` on port 8000
- `npm run test:api` — runs `pytest` in `apps/api`
- `npm run gen:types` — generates `packages/api-types/src/schema.d.ts` from `http://localhost:8000/openapi.json`

---

## 2. Frontend — Next.js (`apps/web`)

- Next.js 16 with TypeScript (`strict: true`), Tailwind CSS, ESLint, App Router, `src/` directory, `@/*` import alias
- Packages: `three`, `@react-three/fiber`, `@react-three/drei`, `zustand`, `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `lucide-react`, `@vowspace/api-types`, `@types/three`
- UI components: `shadcn/ui` in `apps/web/src/components/ui/`
- Design tokens in `apps/web/src/app/globals.css` (`--bg-base`, `--bg-surface`, `--text-primary`, `--text-muted`, `--accent-primary`, `--border-default`, `--state-error`, `--state-success`, plus `[data-theme="studio"]` studio dark mode) and fonts (`Fraunces`, `Geist Sans`, `Geist Mono`) in `apps/web/src/app/layout.tsx`

---

## 3. Shared types package (`packages/api-types`)

Generates TypeScript types from FastAPI's OpenAPI specification via `openapi-typescript`.

---

## 4. Backend — FastAPI (`apps/api`)

- Python 3.12 managed by `uv`
- Dependencies: `fastapi`, `uvicorn[standard]`, `pydantic-settings`, `supabase`, `pyjwt[crypto]`, `httpx`
- Dev dependencies: `ruff`, `pytest`
- Health endpoint at `GET /health` returning `{"data": {"status": "ok"}}` (consistent API envelope per `code-standards.md`)

---

## 5. Supabase

```bash
npx supabase init
npx supabase start            # requires Docker Desktop running; prints URL and keys
npx supabase migration new init_orgs
```

Useful commands:

```bash
npx supabase status           # show local URLs and keys
npx supabase stop             # stop local stack
npx supabase db reset         # re-run migrations + seed
```

---

## 6. Environment files

Create:
- `apps/web/.env.local` — `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_API_URL=http://localhost:8000`
- `apps/api/.env` — `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CORS_ORIGINS=["http://localhost:3000"]`

**Never** put `SUPABASE_SERVICE_ROLE_KEY` in `apps/web/.env.local` — it bypasses Row Level Security.

---

## 7. Verify everything runs

1. `npm run dev:api` — http://localhost:8000/health returns `{"data":{"status":"ok"}}` (docs at http://localhost:8000/docs)
2. `npm run dev` — Next.js app on http://localhost:3000
3. `npm run gen:types` (while API is running) — regenerates `packages/api-types/src/schema.d.ts`
4. `npm run test:api` — passes `pytest` in `apps/api`
5. `npm run build` — passes Next.js production build
