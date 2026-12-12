# VowSpace — API Endpoints

Planned FastAPI endpoints for the MVP (SRS v1.0 scope: no AI photo-to-3D, no Celery/Redis, no quotations).

**Status:** confirmed — studio-facing modules (Auth/Workspace, Assets, Venues/Designs/Scene, Share Links/Portal) prioritized for v1.0.

---

## Conventions

- **Auth:** Supabase Auth handles signup, login, logout and password reset on the frontend (`supabase.auth.*`). FastAPI never sees passwords; it only verifies the Supabase JWT sent as `Authorization: Bearer <token>`.
- **Workspace context:** a workspace is an organization (one decoration business). Routes under `/workspaces/current/...` and all other business routes use the active workspace, sent as an `X-Workspace-Id` header. A FastAPI dependency checks that the user is a member and sets `workspace_id` and `role` on the request context.
- **Roles:** `owner`, `admin`, `designer`, `member`. Enforced with `require_role(...)` dependencies, with Supabase RLS as a second layer.
- **Public routes:** only `/portal/*` (token-based, no JWT). Everything else requires a valid JWT.
- **Units:** all dimensions are in metres in the API. Conversion to feet/inches happens in the UI.
- **Uploads:** signed-URL pattern. The browser uploads straight to private Supabase Storage; FastAPI authorizes, validates and records metadata.

### Roles key

| Label | Meaning |
| --- | --- |
| Any user | Any signed-in user |
| Member | Any member of the active workspace |
| Owner, admin | Workspace owner or admin only |
| Owner | Workspace owner only |
| Public | No JWT; token in the URL |

---

## 1. Current user

Signup, login and password flows are **not** FastAPI endpoints.

| Method | Endpoint | Purpose | Who |
| --- | --- | --- | --- |
| GET | `/me` | Current user, workspaces, role and permissions. Called by the frontend right after login. | Any user |
| PATCH | `/me` | Update name, phone and avatar. | Any user |
| POST | `/me/avatar-upload-url` | Signed upload URL for an avatar image. | Any user |

---

## 2. Workspace

### MVP

| Method | Endpoint | Purpose | Who |
| --- | --- | --- | --- |
| POST | `/workspaces` | Create a workspace on first login. Atomically inserts the `organizations` row and adds the creator to `organization_members` as `owner`. | Any user |
| GET | `/workspaces` | List workspaces the user belongs to, with their role in each. | Any user |
| GET | `/workspaces/current` | Active workspace details: name, logo, contact info, plan, created date. | Member |
| PATCH | `/workspaces/current` | Edit name, logo, phone, address, GST number, default currency. | Owner, admin |
| POST | `/workspaces/current/logo-upload-url` | Signed upload URL for the logo. | Owner, admin |
| GET | `/workspaces/current/dashboard` | Dashboard numbers in one call: total/active projects, upcoming events, pending approvals, client count, recent designs, asset count. | Member |

### Later

| Method | Endpoint | Purpose | Who |
| --- | --- | --- | --- |
| POST | `/workspaces/current/transfer-ownership` | Hand ownership to another member. | Owner |
| DELETE | `/workspaces/current` | Delete workspace and its data (with confirmation). | Owner |
| GET | `/workspaces/current/usage` | Storage used and asset count against plan limits. | Member |
| GET | `/workspaces/current/activity` | Audit log of approvals and important changes. | Owner, admin |

---

## 3. Members and invitations

| Method | Endpoint | Purpose | Who |
| --- | --- | --- | --- |
| GET | `/workspaces/current/members` | List members and roles. | Member |
| PATCH | `/workspaces/current/members/{user_id}` | Change a member's role. | Owner |
| DELETE | `/workspaces/current/members/{user_id}` | Remove a member, or leave the workspace if it is yourself. | Owner, admin |
| POST | `/workspaces/current/invitations` | Invite by email with a role. Creates a single-use token. | Owner, admin |
| GET | `/workspaces/current/invitations` | List pending invitations. | Owner, admin |
| DELETE | `/workspaces/current/invitations/{id}` | Revoke an invitation. | Owner, admin |
| POST | `/invitations/{token}/accept` | Join a workspace. Lives outside `/workspaces/current` because the user is not a member yet. | Any user |

---

## 4. Clients (CRM records, not login accounts)

A client is the decorator's customer record: name, contact details, wedding date, budget. Most clients will never have an account.

| Method | Endpoint | Purpose | Who |
| --- | --- | --- | --- |
| GET | `/clients` | List and search. | Member |
| POST | `/clients` | Create a client. | Member |
| GET | `/clients/{id}` | Details with their events. | Member |
| PATCH | `/clients/{id}` | Update. | Member |
| DELETE | `/clients/{id}` | Archive. | Owner, admin |

---

## 5. Assets (3D library) and uploads

MVP uploads are **GLB 3D assets plus thumbnails** only.

### Upload flow

| Step | Method | Endpoint | What it does |
| --- | --- | --- | --- |
| 1 | POST | `/assets/upload-url` | Body: `{filename, size_bytes, content_type, category_id}`. Validates extension, size and workspace; creates an `assets` row with status `pending`; returns `{asset_id, signed_upload_url, path}`. |
| 2 | PUT | *(browser → Supabase Storage)* | Uploads the file to the signed URL. Path: `assets/{org_id}/{asset_id}/model.glb`. |
| 3 | POST | `/assets/{id}/complete` | Confirms the object exists, checks size, verifies the `glTF` magic bytes, saves metadata (dimensions, polycount), sets status to `ready`. |
| 4 | POST | `/assets/{id}/thumbnail-upload-url` | Signed URL for a PNG/JPG preview. Generated in the browser by capturing the R3F canvas. |

### Asset management

| Method | Endpoint | Purpose | Who |
| --- | --- | --- | --- |
| GET | `/assets` | List, filter by category, search. | Member |
| GET | `/assets/{id}` | Details plus a short-lived signed read URL for the GLB. | Member |
| PATCH | `/assets/{id}` | Edit name, description, category, scale calibration. | Member |
| DELETE | `/assets/{id}` | Archive. | Owner, admin |
| GET | `/asset-categories` | List categories (stages, entrances, ceiling/lighting, tables/seating, backdrops, flowers). | Member |

### Upload validation rules

- Accept **`.glb` only** for the MVP (`.gltf` needs external files; add later if needed).
- Max size around 50 MB, enforced in `upload-url` and again in `complete`.
- Bucket is **private**; Storage RLS allows access only when the path prefix matches the user's `org_id`.
- Never trust extension or content type alone; the magic-bytes check in `complete` is the real validation.
- Assets stuck in `pending` for about an hour should be cleaned up by a small scheduled job later.

---

## 6. Client portal access (token-based)

Share links need no client account. Portal endpoints are rate-limited, use long random tokens (32+ bytes), expire, and must never return data outside the linked design.

| Method | Endpoint | Purpose | Who |
| --- | --- | --- | --- |
| POST | `/designs/{id}/share-links` | Create a link with expiry and permissions. | Member |
| GET | `/designs/{id}/share-links` | List active links. | Member |
| DELETE | `/share-links/{id}` | Revoke a link. | Member |
| GET | `/portal/{token}` | Design scene, permitted customizations, signed GLB URLs. | Public |
| POST | `/portal/{token}/approve` | Client approves the design. | Public |

---

## 7. Remaining modules (outline only)

Not yet detailed. Confirm against the SRS before building.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET, POST | `/projects` | List and create wedding projects. |
| GET, PATCH, DELETE | `/projects/{id}` | Project details, update, archive. |
| GET, POST | `/projects/{id}/events` | Events (engagement, reception, mehendi, etc.). |
| GET, PATCH, DELETE | `/events/{id}` | Event details, update, delete. |
| GET, POST | `/venues` | List and create venues. |
| GET, PATCH, DELETE | `/venues/{id}` | Venue dimensions and elements (walls, doors, pillars). |
| GET, POST | `/events/{id}/designs` | List and create designs for an event. |
| GET | `/designs/{id}` | Design metadata. |
| GET | `/designs/{id}/scene` | Load the scene JSON. |
| PUT | `/designs/{id}/scene` | Save the scene JSON (autosave target). |

Scene data is stored as one **JSONB document with a `schema_version`** per design version, not as one row per object.

---

## Build order

1. `GET /me`, `POST /workspaces`, `GET /workspaces`, `GET /workspaces/current` (plus the migration, RLS helper and JWT dependency).
2. Invitations and members.
3. Clients, projects, events.
4. Venues and designs (scene save/load).
5. Asset upload flow.
6. Share links and the client portal.
7. Dashboard endpoint (once there is data to count).

---

## Later (post-MVP)

- Quotations and PDF export.
- AI photo-to-3D generation (needs a background worker).
- Comments, design comparison and approval history.
- Payments and subscriptions.
