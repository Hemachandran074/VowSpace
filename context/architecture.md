# Architecture Context

Taken from SRS v1.0 sections 2–6 and confirmed engineering conventions.

## Stack

| Layer | Technology | Role |
| --- | --- | --- |
| Framework | Next.js 16 (React, TypeScript) | Server-rendered dashboards, client portal, App Router |
| UI | Tailwind CSS + shadcn/ui | Responsive layouts, accessible dialogs, design tokens |
| 3D | Three.js, React Three Fiber, Drei | WebGL viewport, Draco mesh decoding, lighting and camera |
| Editor state | Zustand | Transient scene changes, transform gizmo state, undo/redo buffer |
| Backend API | Python 3.12, FastAPI | REST business services, auth validation |
| Database and Auth | Supabase (PostgreSQL 15+, Auth) | Multi-tenant relational storage, row-level security, JWT sessions |
| Object storage | Supabase Storage (S3-compatible) | Draco GLBs, asset previews, company logos |
| Hosting | Vercel (Edge) and a managed container VM | Frontend hosting; isolated containerized API |

Not in v1.0: Celery, Redis, and GPU inference. They return with the Phase 2 photo-to-3D work.

## System Boundaries

Monorepo layout (confirmed for v1.0):

- `apps/web/src/app/` — routes and layouts for the dashboard, the editor and the client portal
- `apps/web/src/features/` — feature code: `auth/`, `dashboard/`, `clients/`, `venue/`, `editor/`, `portal/`, `catalog/`
- `apps/web/src/components/ui/` — shadcn/ui components
- `apps/web/src/three/` — R3F components, loaders, controls
- `apps/web/src/stores/` — Zustand stores (editor state, undo/redo)
- `apps/web/src/lib/` — API client, Supabase client, shared types, unit conversion
- `packages/api-types/` — TypeScript types generated from FastAPI's OpenAPI schema
- `apps/api/app/routers/` — REST endpoints
- `apps/api/app/schemas/` — Pydantic request and response models
- `apps/api/app/services/` — business rules: locks, share links, proposals, approvals, asset certification
- `supabase/migrations/` — schema, row-level security policies and storage policies

## Storage Model

- **Database (PostgreSQL)**: all relational records, the JSON scene graph on each design, share-link token hashes, approvals and the append-only audit log
- **Object storage (private buckets)**: Draco-compressed GLB models with KTX2 or WebP textures, asset previews, company logos. Served only by signed URLs that expire within 15 minutes
- **Browser memory**: unsaved scene changes, active gizmo state, and the undo/redo history (at least 30 actions)

A scene is stored as a declarative JSON graph, never as a baked model. It holds:

- venue parameters: dimensions, lighting model, ground textures
- asset instances that point to catalog IDs
- translation, rotation and scale as `[x, y, z]` arrays
- material overrides: hex colors and surface roughness
- the `allow_client_edit` flag for each object
- saved camera views

### Core entities

| Table | Purpose and key fields |
| --- | --- |
| `organizations` | Tenants: id, name, logo_url, address, unit_preference |
| `organization_members` | id, organization_id, user_id, role, invited_at |
| `clients` | id, organization_id, name, phone, email, location |
| `projects` | Wedding files: id, organization_id, client_id, wedding_date, status |
| `events` | Sub-functions: id, project_id, name, event_date, venue_id |
| `venues` | id, event_id, length_m, width_m, height_m, is_outdoor_lawn, lighting_preset |
| `venue_elements` | Columns, doors, windows, stage areas: id, venue_id, element_type, position_xyz, dimensions_xyz |
| `assets` | Global catalog: id, category_id, name, glb_url, thumbnail_url, dimensions_m, triangle_count, plus the licence fields of FR-AST-01 |
| `asset_categories` | Mandaps, Entrances, Seating, Lighting, Backdrops, Florals |
| `designs` | Revisions: id, event_id, version_number, type, status, is_locked, locked_by_user_id, scene_graph |
| `design_objects` | id, design_id, asset_id, transforms, material_overrides, client_permissions |
| `client_share_links` | id, design_id, token_hash, pin_hash, expires_at, is_revoked |
| `approvals` | Legal trail: id, design_id, client_name, approved_at, ip_address, user_agent, status |
| `comments` | Internal notes: id, design_id, user_id, message_text, created_at |

## Auth and Access Model

- Users sign in with email and password through Supabase Auth. The JWT carries the tenant claim that row-level security reads.
- Each business is a tenant. Every table is protected by row-level security, and queries without an authenticated organization context are rejected.
- Clients have no accounts. They enter through share links with a 256-bit random token that is stored only as a hash, and an optional 4–6 digit PIN. After 5 failed PIN attempts within 15 minutes the link is locked out. Links expire and can be revoked.
- Only workspace members with appropriate roles (`owner`, `admin`, `designer`, `member`) access organization data; only `owner` and `admin` manage workspace settings, members, and asset archiving. Workspace members can upload certified `.glb` assets via signed URLs validated for `glTF` magic bytes.
- Edit locks: opening a design issues a 60-second renewable heartbeat lock. Other users get read-only mode with the active editor shown. Business Owners can break a stale lock.

| Capability | Owner | Admin | Designer | Member | Client |
| --- | --- | --- | --- | --- | --- |
| Manage workspace settings, branding, team | Yes | Yes | No | No | No |
| Archive/delete clients and catalog assets | Yes | Yes | No | No | No |
| Upload `.glb` 3D assets & thumbnails | Yes | Yes | Yes | Yes | No |
| Create and edit venues, scenes, events | Yes | Yes | Yes | Yes | No |
| Configure element permissions, issue links | Yes | Yes | Yes | Yes | No |
| View 3D scene, edit permitted items, approve | No | No | No | No | Yes |

## Invariants

1. Every table has row-level security, and no query runs without an authenticated organization context.
2. Spatial data and asset bounding boxes are stored in meters. Feet and inches exist only in the interface.
3. Uploaded 3D models must be `.glb` (verified by `glTF` magic bytes) under 50 MB and stored in private Storage buckets scoped by `org_id`.
4. Assets flagged `is_test_asset` never appear in production catalog queries.
5. Scenes are declarative JSON referencing catalog IDs, never baked models.
6. A client's changes never overwrite the master design; they are saved as a Client Proposal.
7. A client can change only objects whose `allow_client_edit` is true, and the server enforces it. Structural elements are locked by default.
8. An approved design is read-only and its audit entry is immutable.
9. Share-link tokens and PINs are stored only as hashes.
10. Private files are served only through signed URLs that expire within 15 minutes.
11. The audit log is append-only and records client sign-offs, link invalidations and role changes with user IDs, timestamps and network source.
12. Only one active editor holds a design at a time through the heartbeat lock.
13. Deprecated catalog assets are soft-deleted and their files stay available so historical scenes still load.
14. Request handlers do not run long-lived background work, and v1.0 has no background worker or GPU service.
15. API input is validated with Pydantic, and uploads are checked for MIME type and size before processing.
