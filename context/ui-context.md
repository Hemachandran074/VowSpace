# UI Context

The SRS fixes the adaptive theme, layout behavior, device targets and touch sizes (cited below). Colors, fonts, radius, and icons below are confirmed for v1.0.

## Theme

Adaptive, with two modes (NFR-UX-01):

- **3D viewport and editor**: a high-contrast dark environment, so colors in the 3D scene look accurate.
- **Dashboards and event management**: a clean light interface.

The client portal is mobile-first. It uses a light frame around a dark 3D viewport. Screens down to 360 px wide must work, and desktop targets 1280×720 or larger.

## Colors

All components must use these tokens. No hardcoded hex values. The editor overrides them under `[data-theme="studio"]`.

| Role | CSS Variable | Light (dashboard, portal) | Dark (editor viewport) |
| --- | --- | --- | --- |
| Page background | `--bg-base` | `#FAF8F6` | `#121115` |
| Surface | `--bg-surface` | `#FFFFFF` | `#1C1A21` |
| Primary text | `--text-primary` | `#241F28` | `#F2EFF4` |
| Muted text | `--text-muted` | `#6A6370` | `#A29BAA` |
| Primary accent | `--accent-primary` | `#7A2E5D` | `#D489B5` |
| Border | `--border-default` | `#E6E0E4` | `#322F39` |
| Error | `--state-error` | `#B3261E` | `#F28B82` |
| Success | `--state-success` | `#2E7D4F` | `#7BCB98` |

## Typography

| Role | Font | Variable |
| --- | --- | --- |
| Headings | Fraunces | `--font-display` |
| UI text | Geist Sans | `--font-sans` |
| Code/mono | Geist Mono | `--font-mono` |

## Border Radius

| Context | Class |
| --- | --- |
| Inline / small UI | `rounded-md` |
| Cards / panels | `rounded-xl` |
| Modals / overlays | `rounded-2xl` |

## Component Library

shadcn/ui on top of Tailwind CSS (SRS section 3.1). Components live in `apps/web/src/components/ui/`. Use the CLI to add new components rather than writing them from scratch.

## Layout Patterns

- **Dashboard**: expanded sidebar navigation on desktop, accessible drawer on mobile (FR-DASH-03). Metric cards at the top, then an activity feed with links.
- **Editor, desktop**: viewport with floating modifier panels, plus the asset palette, scene tree and attribute inspector (FR-3D-04, 05).
- **Editor, mobile**: collapsible touch drawers with oversized transform handles (FR-3D-05).
- **Asset palette**: tabs for Stages & Mandaps, Entrances, Ceiling & Lighting, Tables & Seating, Backdrops & Curtains, Florals (FR-3D-01).
- **Save state**: a visible sync indicator for autosave and manual save (FR-3D-06).
- **Locked design**: a read-only banner naming the active editor (FR-3D-07).
- **Client portal**: camera controls and preset view angles; non-editable objects cannot be selected; clear "Approve Design" and "Request Changes" buttons (FR-CLI-03, 04, 06).
- **Touch input**: pinch to zoom, one-finger orbit, two-finger pan; keyboard, mouse and hotkeys on desktop (SRS 2.3).
- **Touch targets**: at least 44×44 points (NFR-UX-02).
- **Credits page**: reachable from both the workspace and the client portal (FR-AST-07).
- **Modals**: centered overlay with backdrop blur.

## Icons

Lucide React, stroke-based icons only. Sizes: `h-4 w-4` inline, `h-5 w-5` in buttons. Icon-only buttons need an accessible label.
