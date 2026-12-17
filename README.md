# System Design Canvas

**System Design Canvas** is a local-first, interactive architecture diagram editor built for designing software systems, documenting engineering tradeoffs, and teaching Forward Deployed Engineering (FDE) workflows on camera.

Drag components onto a dark, responsive canvas, wire directed data flows between handles, record *why* each component was chosen alongside its tradeoffs, toggle a 7-layer FDE lens, switch visual styles, present full-screen, and export crisp SVG, PNG, or versioned JSON files — all directly in the browser.

---

## Key Features

- **Interactive Node & Edge Canvas:** Powered by `@xyflow/react` with smooth panning (`Space` + drag or hand tool), pointer-centered zoom, multi-select, fit-to-view, undo/redo, minimap, and movable canvas notes/callouts.
- **27 Starter Components Across 6 Categories:**
  - **People & Clients:** User, Support Agent, Browser, Mobile App, Admin
  - **Edge & Security:** DNS, CDN, WAF, Rate Limiter, Load Balancer, API Gateway
  - **Compute:** Web Frontend, API Service, Worker, Serverless Function, Container Cluster, External Service
  - **Data:** Relational Database, Document Store, Cache, Object Storage, Search Index, Shared Store
  - **Messaging:** Message Queue, Event Stream, Notification Service
  - **Operations:** Logs, Metrics / Monitoring, Alerting, Secrets / Configuration
- **Design Rationale Inspector:** Edit display name, technology choice, responsibility, *"why this choice"*, tradeoffs, assumptions/constraints, FDE layer, and optional category/accent overrides — plus edge protocol labels, payload descriptions, directionality, and line styles.
- **7-Layer FDE Teaching Lens:** Toggleable overlay and legend connecting technical components to **User & Workflow**, **Outcome & Rules**, **UI & Human Review**, **Frontend & API**, **Backend & Data**, **Triage Logic & Evaluation**, and **Operations & Handoff**. Optional in presentation mode and exports.
- **3 Reversible Visual Styles:** **Technical Dark** (default), **Isometric / Dimensional (2.5D)**, and **Sketch / Hand-drawn** — all preserving exact handle positions, edge routing, and exports.
- **Exports & Portable Persistence:** Standalone bounds-fitted **SVG**, high-DPI **PNG** (dark or transparent background), and portable **`schemaVersion: "1.0.0"` JSON** export/import with non-destructive validation.
- **Presentation Mode:** Hides editing panels and chrome, fits the diagram to screen, and keeps pan/zoom available for live walkthroughs and 1080p screen recordings.
- **Built-in Synthetic Sample:** One-click **Support-Ticket Triage** prototype diagram demonstrating human approve/edit review loops, deterministic baseline logic, and an explicitly dashed *"later if justified"* model adapter.

---

## Architecture Overview

The repository separates the standalone v1 client from an optional v2 backend boundary:

| Directory | Role | Required for v1? |
| :--- | :--- | :--- |
| [`frontend/`](frontend) | React 19 + TypeScript + Vite interactive canvas, catalog, inspector, FDE lens, SVG/PNG/JSON export, and `localStorage` persistence | **Yes (complete v1 app)** |
| [`backend/`](backend/README.md) | Optional, decoupled Python FastAPI + Pydantic v2 schema validator (`schemaVersion: "1.0.0"`) for future v2 extensions | **No (optional)** |
| [`docs/`](docs/decisions.md) | Architecture decisions, build log, JSON project format spec, static deploy guide, and FDE video recording script | Documentation |

---

## Prerequisites

- **Node.js:** `20+` and `npm`
- *(Optional, only if running `backend/`)* **Python:** `3.11+`

---

## Quick Start & Commands

Run all commands from the repository root (`System_design_canvas/`):

```bash
# 1. Install frontend dependencies
npm run install:all

# 2. Start the development server
npm run dev
```

Other workspace scripts:

```bash
# Type-check TypeScript (strict check, no emit)
npm run typecheck

# Build production static bundle into frontend/dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## Privacy & Data Handling

- **100% local in v1:** Your diagrams, notes, rationales, and visual settings are stored only in your browser's `localStorage` (key: `sdc:project:v1`) and in any `.json` / `.svg` / `.png` files you explicitly export.
- **Zero external calls:** No sign-in, no user accounts, no analytics, no AI API calls, no backend database, and no secrets or customer data in the repository.
- **Synthetic sample only:** The included Support-Ticket Triage sample uses synthetic example text and does not connect to any real support inbox.

---

## Project File Format & Documentation

- **[`docs/project-format.md`](docs/project-format.md):** Full `schemaVersion: "1.0.0"` JSON specification, FDE layer IDs, visual style enums, minimal example, and non-destructive import validation rules.
- **[`docs/decisions.md`](docs/decisions.md):** Stack rationale (`@xyflow/react`, `zustand`, `lucide-react`, custom CSS tokens, structured SVG/PNG export engine).
- **[`docs/build-log.md`](docs/build-log.md):** Phased acceptance checklist and implementation log.
- **[`docs/deploy.md`](docs/deploy.md):** Step-by-step build and publish guide for Cloudflare Pages, Vercel, Netlify, and GitHub Pages.
- **[`docs/recording-guide.md`](docs/recording-guide.md):** 10-shot FDE video screen-recording checklist with personal definition placeholders.
- **[`backend/README.md`](backend/README.md):** Instructions for running the optional decoupled FastAPI validator.

---

## First-Release Limitations & Next Features

### Current v1.0.0 Limitations
- **Single-user local storage:** Clearing browser site data removes unsaved `localStorage` state unless you export a `.json` backup.
- **No real-time multiplayer or cloud sync:** Collaboration happens by sharing exported `.json`, `.svg`, or `.png` files.
- **No live runtime or cost simulation:** Components and connections document architecture and rationale; they do not execute traffic, simulate latency, or connect to live services.
- **2.5D Isometric via 2D vectors:** The Isometric style uses layered 2D vector bevels/shadows rather than an interactive WebGL 3D scene.
- **Desktop/tablet recommended:** Narrow mobile viewports collapse panels into drawers/tabs with guidance; full drag-and-connect authoring is designed for desktop and laptop screens.

### Logical Next Features (v2 Candidates)
- Optional backend workspace sync and team sharing built on the `backend/` FastAPI boundary.
- Additional starter templates (e.g., RAG pipeline, event-driven webhook processor, multi-region web app).
- Custom reusable component groups/frames and keyboard-driven node connection wizard.
- Schema migration helpers if `schemaVersion` advances beyond `"1.0.0"`.

---

## License

No open-source license is currently attached to this repository. All rights remain unspecified until a license is explicitly chosen and added by the repository owner.
