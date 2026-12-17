# Build Log — System Design Canvas

**Started:** 2026-12-16  
**Completed v1.0.0 Build:** 2026-12-16  
**Target:** v1.0.0 (Local-first, static-host deployable)

---

## Phase 0 — Inspect and plan
- [x] List repository files and inspect existing instructions (`BUILD_PROMPT.md`).
- [x] Identify available runtimes (Node v24.20.0, npm 11.5.2, Python 3.13.5, Git 2.49.0) and choose stack.
- [x] Write implementation plan and chosen stack in `docs/decisions.md`.
- [x] Write product acceptance checklist in `docs/build-log.md`.
- [x] Confirm `@xyflow/react` supports draggable nodes, edges, custom node UI, and JSON serialization.

## Phase 1 — Working app shell
- [x] Create app entry point and Vite + React + TypeScript scaffold in `frontend/` with root convenience scripts.
- [x] Add top bar, left library panel, central canvas area, and right inspector panel.
- [x] Add responsive panel collapse behavior (tablet/narrow drawers + desktop recommendation banner).
- [x] Add dark theme colors, typography, spacing, borders, focus, hover, disabled, and selected states.
- [x] Add empty-canvas, empty-inspector, and loading/error states.
- [x] Ensure app starts with one documented command (`npm run dev`).

## Phase 2 — Component catalog
- [x] Define 30 starter components (all 27 required + extras) across 6 categories in `frontend/src/data/catalog.ts`.
- [x] Render collapsible categories and component rows with consistent icons and category accents.
- [x] Add search filtering across component names, categories, technologies, and keywords.
- [x] Add no-results state and clear-search control.
- [x] Implement click-to-add near viewport center.
- [x] Implement drag-to-add positioned at pointer drop point.
- [x] Prevent accidental duplicate when drag ends outside the canvas.

## Phase 3 — Canvas navigation and node placement
- [x] Add canvas dot grid and stable coordinate model across zoom/pan (`@xyflow/react`).
- [x] Support selecting one or multiple nodes and moving with pointer.
- [x] Add clear selected, hovered, focused, and disabled states.
- [x] Support pan mode (hand tool + Space-drag) and zoom controls with live `%` readout.
- [x] Support zoom around pointer or viewport center without jumping.
- [x] Add fit-to-content and reset-view controls.
- [x] Keep page scroll from hijacking canvas gestures (`touch-action: none`, `overflow: hidden`).
- [x] Add delete for selected items with undo/redo support.
- [x] Add duplicate selected node action (`Ctrl+D` and inspector button).

## Phase 4 — Connections
- [x] Render input/output handles on nodes (visible on hover/selection).
- [x] Start connection by dragging from output handle with live preview line.
- [x] Complete connection on valid input handle; cancel on Escape/invalid/empty canvas.
- [x] Draw directional arrows with readable smooth-step and bezier routing.
- [x] Keep edges attached when endpoints move.
- [x] Select edge cleanly without selecting underlying node (`interactionWidth={22}`).
- [x] Edit edge label, payload description, direction, line style, and routing in inspector.
- [x] Delete edge with undo/redo support.
- [x] Prevent accidental duplicate identical edges between the same handle pair.

## Phase 5 — Inspector and design rationale
- [x] Build all component inspector fields (display name, technology, responsibility, why this choice, tradeoff, assumption/constraint, FDE layer, category & accent color overrides, optional-future toggle).
- [x] Immediate canvas updates + debounced autosave without losing focus/values.
- [x] Render short technology and responsibility labels on node card; keep long rationale in inspector.
- [x] Add subtle "why this choice?" hint placeholders.

## Phase 6 — Notes, groups, and FDE lens
- [x] Add movable canvas notes/callouts with editable title, body, and tone (`NoteNode.tsx`).
- [x] Tag components with any of the 7 FDE layers (`frontend/src/data/fdeLayers.ts`).
- [x] Add toggleable FDE lens (`L` shortcut & TopBar button) with restrained colored outlines/tags and legend (`FdeLegend.tsx`).
- [x] Make FDE layer tags optional in presentation and image export.

## Phase 7 — Sample project
- [x] Build Support-Ticket Triage sample diagram (`frontend/src/data/sampleProject.ts`) with synthetic data only.
- [x] Include realistic component rationales, tradeoffs, and 3 callout notes.
- [x] Show optional future model adapter as dashed "Later if justified" component + dashed edge.
- [x] Include human approve/edit loop from suggestion back through UI.
- [x] Add `Sample` action with confirmation modal before replacing non-empty project (and Undo recovery).
- [x] Fit diagram on first load.

## Phase 8 — Local persistence and file handling
- [x] Define versioned JSON schema (`1.0.0`) in `frontend/src/schema/projectSchema.ts` and document in `docs/project-format.md`.
- [x] Save/load projects in `localStorage` (`sdc:project:v1`) with clear saved/saving/unsaved/error status.
- [x] Handle storage errors gracefully without losing in-memory diagram.
- [x] Export editable JSON (`<slug>.sdc.json`) with safe readable filename.
- [x] Import JSON with schema validation, actionable error banner, and non-destructive failure behavior.
- [x] New-project confirmation + recoverable undo.

## Phase 9 — Image exports and presentation mode
- [x] Export SVG at content bounds preserving text, arrows, labels, notes, FDE lens, and visual style (`frontend/src/utils/exportDiagram.ts`).
- [x] Export crisp 2x PNG with dark or transparent background option.
- [x] Add presentation mode (`P` / Present button) hiding editing panels/toolbars, fitting diagram, with obvious Exit button (`Esc`) and pan/zoom support.

## Phase 10 — Visual styles and optional depth
- [x] Coherent default Technical Dark style.
- [x] Optional Isometric / Dimensional 2.5D vector style (CSS bevels + SVG extruded polygons).
- [x] Optional Sketch / Hand-drawn readable style.
- [x] Style stored in project file, reversible, preserves handle/edge geometry, exported faithfully.

## Phase 11 — Quality, accessibility, and security review
- [x] Run `npm run typecheck` (`tsc --noEmit`) — passed with 0 errors.
- [x] Run `npm run build` (`tsc -b && vite build`) — passed cleanly (`frontend/dist` built in 3.93s).
- [x] Verify built static server (`vite preview`) serves `index.html` and `favicon.svg` with HTTP 200.
- [x] Verify `backend/main.py` compiles (`py_compile`) and Pydantic v2 schema validates v1.0.0 payloads.
- [x] Confirm zero secrets, API keys, or real customer data in repository.
- [ ] Interactive visual walkthrough in your local browser (`npm run dev`) — ready for user to test live and record.

## Phase 12 — Publish preparation
- [x] Write `README.md`, `docs/project-format.md`, `docs/deploy.md`, `docs/recording-guide.md`.
- [x] Add favicon (`frontend/public/favicon.svg`), tab title, meta description, and privacy note.
- [x] Configure static build with relative asset paths (`base: './'`).
- [x] Create optional decoupled `backend/` FastAPI schema-validation service boundary.
- [ ] Publish `frontend/dist` to your chosen static host (Cloudflare Pages / Vercel / Netlify / GitHub Pages) following `docs/deploy.md`.
