# VowSpace

**Design. Visualize. Customize. Celebrate.**

Source of truth for the MVP: `VowSpace SRS v1.0 (MVP)`, dated December 5, 2026, status "Draft for Engineering Review". `VowSpace.docx` is the wider vision document; where it disagrees with the SRS, the SRS wins. Requirement IDs (for example FR-3D-07) point to SRS sections. Items marked **(Proposed)** are not in the SRS.

## Overview

VowSpace is a multi-tenant SaaS platform for 3D wedding planning and decoration design, built for Indian wedding decoration businesses on desktop and mobile web. Decorators build a 3D venue, lay out a wedding setup from a curated catalog of certified 3D assets, and share it with the client through a secure link. Clients review the design on their phone or computer without creating an account, change only the elements the decorator allows, and give a formal approval. It replaces reference photos, sketches and scattered WhatsApp threads, which make it hard for clients to picture a design and hard for decorators to get a clear sign-off.

## Goals

1. A decorator can build a rectangular venue and a full decoration layout from a catalog of 30–50 certified assets.
2. A client can open a share link on mobile or desktop with no account, customize permitted elements, and approve or request changes.
3. An approval freezes the design and writes an immutable record of timestamp, client identifier, IP address and browser user-agent.
4. A standard scene (one stage, lighting, up to 150 instanced chairs) renders at 30 FPS or better on mobile and 60 FPS or better on desktop, within 100 draw calls per frame (NFR-PERF-01, 03).
5. The portal reaches first interactive render in 8 seconds or less on a 10 Mbps 4G connection (NFR-PERF-04).
6. No business can read another business's data or files (NFR-SEC-01).
7. Every catalog asset has a recorded, accepted licence before it reaches production (FR-AST-05).

## Core User Flow

1. A business owner registers, creates a workspace and invites team members (FR-AUTH-01, 03).
2. The owner or decorator creates a client and a wedding project with its sub-events such as Haldi, Mehendi, Sangeet, Wedding Ceremony and Reception (FR-CRM-01, 02).
3. For an event, the decorator creates the venue by entering length, width and ceiling height in feet and inches or meters, then adds columns, doors, windows and stage areas and picks a lighting preset (FR-VEN).
4. The decorator opens a design. The system issues a 60-second renewable edit lock (FR-3D-07).
5. The decorator places assets from the palette, then moves, rotates, scales, duplicates, groups, locks and snaps them. The design autosaves every 30 seconds (FR-3D-02, 03, 06).
6. The decorator marks which decorative objects clients may change (FR-3D-08).
7. The decorator generates a share link, optionally adds a 4–6 digit PIN, and sends it to the client (FR-CLI-01, 02).
8. The client opens the link, explores the design, and changes permitted items. The changes are saved as a separate Client Proposal (FR-CLI-04, 05).
9. The decorator is alerted and reviews, rejects or merges the proposal (FR-CLI-05).
10. The client clicks "Approve Design" or "Request Changes". Approval freezes the design as read-only and writes the audit entry (FR-CLI-06).

Team members can view designs and post internal comments at any point.

## Features

### Workspace, Roles and Access (FR-AUTH)

- Email and password registration, creating or joining an isolated organization
- Business owners invite team members by email, assign a role (Owner, Decorator, Team Member) and revoke access
- Role-based permissions across five user classes: Platform Administrator, Business Owner, Decorator, Team Member, Client
- Platform administrators alone manage the global curated asset catalog

### Dashboard (FR-DASH)

- Metrics: total projects, active wedding projects, upcoming events, pending client approvals, total clients
- Chronological activity feed of design updates, event dates and pending approvals, with links to each item
- Responsive layout: desktop sidebar, mobile drawer

### Clients and Events (FR-CRM)

- Create, update, search and archive client accounts with name, phone, email, region and notes
- Any number of sub-events per wedding project
- Each sub-event keeps its own venue layout, design iterations, client proposals and review state

### Venue Builder (FR-VEN)

- Parametric rectangular 3D venue from length, width and ceiling height
- Feet and inches or meters for input, stored as metric
- "Outdoor Lawn" toggle that hides walls and ceiling and shows boundary markers, skybox and open-air light
- Columns, entry doors, windows and stage boundary areas
- Three lighting presets: Daylight Sun, Warm Golden Hour, Evening Reception

### 3D Decoration Editor (FR-3D)

- Asset palette of 30–50 optimized GLB models in six categories: Stages & Mandaps, Entrances, Ceiling & Lighting, Tables & Seating, Backdrops & Curtains, Florals
- Move, rotate around the Y axis, uniform scale, duplicate, delete, group, and lock layers, by pointer or by typed values
- Snap to ground and boundary walls, plus a configurable grid
- Scene tree, attribute inspector, camera controls, and undo/redo of at least 30 actions
- Desktop floating panels and mobile touch drawers with oversized handles
- Autosave every 30 seconds, manual save, visible sync indicator
- Edit lock so only one person edits at a time; others see read-only mode with the active editor's details; owners can break stale locks
- Per-object `allow_client_edit` flag; structural items stay locked by default

### Client Portal (FR-CLI)

- Unguessable share links with 256-bit tokens, optional PIN, revocable at any time
- Works on standard mobile and desktop browsers with camera controls and preset view angles
- Clients can change only objects the decorator marked editable, such as flower palettes or chair models; all other objects cannot be selected
- Changes saved as a Client Proposal, leaving the decorator's master scene untouched
- Approve Design or Request Changes, with an immutable audit entry

### Asset Catalog and Licensing (FR-AST)

- Each asset records source type, source URL, author, licence type and URL, attribution text, acquisition date, test-asset flag, and who certified it and when
- Only CC0, CC-BY, or purchased or commissioned licences that allow commercial real-time web use are accepted; CC-BY-NC and CC-BY-ND are rejected; CC-BY-SA needs legal review
- Platform admin certification checklist before an asset reaches production
- Free internet models are placeholders only (`is_test_asset`) and never reach the production catalog
- In-app credits page for assets that require attribution
- Commissioned assets need a written agreement; decorator photos and scans need the owner's written consent

## Scope

### In Scope (v1.0 MVP)

- Registration, multi-tenant workspaces, team invitations, role-based permissions
- Decorator dashboard
- Client and multi-event management
- Rectangular 3D venue builder with lighting presets
- Desktop and mobile interactive 3D editor with a curated starter catalog of 30–50 assets
- Element-level client edit permissions, Client Proposals, immutable digital approvals
- Share links with optional PIN
- Single-editor soft locks
- Asset sourcing, licensing and certification workflow

### Out of Scope

- AI photo-to-3D mesh generation (v2.0 and later)
- Decorator uploads of their own GLB/GLTF files (Phase 2)
- Pre-built catalog of real banquet halls and hotel grounds (Phase 2)
- Real-time multiplayer editing and object-level pin annotations (Phase 2)
- Natural-language layout generation, shared public asset library, pathfinding and capacity checks, white-label portals, WebXR/VR (Phase 3)
- Background workers (Celery/Redis) and GPU inference in v1.0
- Quotations, payments, subscriptions, analytics and marketplace: described in `VowSpace.docx` but absent from the SRS, so not in the MVP until confirmed (see Open Questions in `progress-tracker.md`)

## Success Criteria

1. A new user can register, create a workspace, and invite a team member who then signs in with the assigned role.
2. A user from one business cannot read any data or files of another business.
3. A decorator can create a client, a project with two events, and a venue for each event.
4. A saved design reloads with every object in the same position, rotation and scale.
5. A second user opening a design that is being edited sees read-only mode and the editor's name; the lock expires after 60 seconds without a heartbeat.
6. A client opens a share link on a phone without an account; a wrong PIN is locked out after 5 failed attempts in 15 minutes; a revoked link stops working.
7. A client can change only objects marked editable, and the change is stored as a Client Proposal without altering the master design.
8. Clicking "Approve Design" makes the design read-only and creates one audit entry with timestamp, client identifier, IP address and user-agent.
9. The standard test scene meets the performance targets in Goals 4 and 5.
10. Every asset in the production catalog has a recorded licence and a certification, and no test asset appears.
