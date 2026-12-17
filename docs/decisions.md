# Architecture & Stack Decisions — System Design Canvas

**Date:** 2026-12-16  
**Release Target:** v1.0 (Local-first, static-host deployable)

---

## 1. Frontend vs. Backend Separation

A key architectural decision for **System Design Canvas** is a clean separation of concerns between the interactive client and any future server capabilities:

| Layer | Directory | Technology | Role in v1.0 |
| :--- | :--- | :--- | :--- |
| **Frontend (Core Product)** | `frontend/` | **React 19 + TypeScript + Vite** | Owns the entire interactive v1 application: draggable node canvas, edge routing, component catalog, inspector, FDE lens, undo/redo, browser `localStorage` persistence, JSON schema validation, SVG/PNG exports, and presentation mode. |
| **Backend (Optional / v2 Boundary)** | `backend/` | **Python 3.13 + FastAPI + Pydantic v2** | **Intentionally not required for v1.0.** Per project constraints (no database server, no auth, no external AI calls, zero paid services), v1 runs 100% locally in the browser and deploys to any static host. `backend/` provides a clean, decoupled, optional FastAPI service implementing the same versioned JSON schema (`1.0.0`) for future v2 capabilities (e.g., team sync, server-side validation, or local workspace file sync). |
| **Documentation** | `docs/` | Markdown | Architecture decisions, phased build log, versioned JSON format spec, deployment guide, and FDE video recording script. |

### Why this separation works
- **Zero friction to run and publish v1:** One static build (`dist/`) works on Cloudflare Pages, Vercel, Netlify, or GitHub Pages with no server costs, no secrets, and no cold starts during a live video recording.
- **Future-proof contract:** Both `frontend/src/schema/projectSchema.ts` and `backend/main.py` adhere to `schemaVersion: "1.0.0"` documented in `docs/project-format.md`.

---

## 2. Frontend Framework & Dependencies

Every dependency is free, open-source (MIT), and justified:

1. **React 19 + TypeScript + Vite**
   - Fast HMR during development, strict static typing for diagram schemas, and minimal static bundle output.
2. **`@xyflow/react` (React Flow v12)**
   - Battle-tested interactive node-and-edge graph engine.
   - Natively provides: draggable nodes, custom React node components, multi-select (`Shift` / marquee), typed input/output handles, live connection preview lines, smooth-step/bezier edge routing, zoom-around-pointer, pan/space-drag, `fitView`, minimap, and clean JSON serialization.
   - Avoids reinventing low-level canvas hit-testing, viewport transforms, and edge geometry.
3. **`zustand`**
   - Lightweight (~1 KB) predictable state store for diagram nodes/edges/notes, undo/redo history snapshots, active visual style, FDE lens state, selection, and autosave status.
4. **`lucide-react`**
   - Clean, consistent, accessible SVG icons for all 27 starter components and toolbar actions, tree-shaken at build time.
5. **Styling: Custom CSS + Design Tokens**
   - Pure CSS with semantic custom properties (`--bg-canvas`, `--surface-1`, `--accent-*`, `--focus-ring`, etc.) for crisp dark-theme contrast, `prefers-reduced-motion` support, responsive drawers, and 2D CSS/SVG visual treatments (Technical Dark, Isometric 2.5D, and Sketch) without utility-class bloat.

---

## 3. Canvas, Visual Styles & Export Approach

- **Three reversible visual styles** (stored in the project file, sharing identical node positions and handle anchor geometry so edges never break when switching):
  1. **Technical Dark (default):** Crisp dark card surfaces, subtle dot/line grid, semantic category accent bars, clear badges for technology and responsibility.
  2. **Isometric / Dimensional (2.5D):** Efficient 2D layered vector shading, extruded bottom/right side bevels, and subtle ground shadow — creates a clean architecture-illustration look without WebGL overhead or editing lag.
  3. **Sketch / Hand-drawn:** Warm-ink dashed/organic borders and playful monospace/handwriting-inspired styling that stays legible at 1080p presentation scale.
- **Custom SVG & PNG Export Engine (`frontend/src/utils/exportDiagram.ts`):**
  - Rather than relying on brittle DOM-screenshot libraries (which frequently clip SVGs, break fonts, or misalign edges), we serialize the structured diagram state directly into a **standalone, standards-compliant SVG** computed at exact content bounds with padding.
  - The SVG preserves node cards, icons/accents, technology badges, directional arrowheads, edge labels, canvas notes, optional FDE layer tags/legend, and the active visual style (Technical, Isometric 2.5D, or Sketch).
  - **PNG export** rasterizes that generated SVG onto an offscreen HTML5 Canvas at crisp 2x/3x resolution (ideal for 1080p/4K video overlays) with user choice of dark or transparent background.

---

## 4. Storage & File Format

- **Autosave:** Debounced local persistence to `localStorage` under a versioned key (`sdc:project:v1`), with graceful quota/security error handling that keeps the in-memory diagram intact and surfaces a non-blocking status badge.
- **Portable JSON Export/Import:** Versioned schema (`schemaVersion: "1.0.0"`) capturing project title, timestamps, visual settings, FDE lens settings, nodes (position + metadata + FDE layer + rationale/tradeoffs), edges (source/target/handles/label/payload/direction/lineStyle), notes, and viewport.
- **Safe Import:** Strict runtime validation before replacing state; invalid or unsupported versions report actionable errors and never wipe the active canvas.

---

## 5. Multi-Agent & Model Allocation Plan

To build efficiently and cleanly in parallel phases:
- **Coordinator (Gemini 4 Neon):** Architecture decisions, scaffolding, core interactive canvas/UI shell, visual styles, presentation mode, integration, build/typecheck, and browser verification.
- **Catalog & Sample Builder (`flash`):** Structured authoring of the 27-component catalog, 7 FDE layers, and the Support-Ticket Triage sample diagram.
- **Schema & Export Engineer (`inherit`):** Precision implementation of the versioned JSON schema validator, safe `localStorage` persistence, and style-aware SVG/PNG export serializer.
- **Docs & Optional Backend Author (`flash`):** Project format specification, deploy guide, FDE video recording guide, `README.md`, and optional decoupled `backend/` FastAPI schema validator.
