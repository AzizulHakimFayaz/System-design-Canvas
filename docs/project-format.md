# System Design Canvas — Project File Format (`schemaVersion: "1.0.0"`)

This document specifies the portable JSON file format used by **System Design Canvas** (`frontend/src/types/diagram.ts`) and validated by both the client importer and the optional `backend/` FastAPI validator.

- **File extension:** `.json` (suggested filename pattern: `<slugified-project-title>.sdc.json` or `<slugified-project-title>.json`)
- **Current schema version:** `"1.0.0"` (`PROJECT_SCHEMA_VERSION`)
- **Local browser storage key:** `sdc:project:v1` (`localStorage`)

---

## 1. Top-Level Object (`SystemDesignProject`)

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `schemaVersion` | `"1.0.0"` (string literal) | Yes | Must be exact string `"1.0.0"`. Used to check compatibility on import. |
| `id` | `string` | Yes | Unique project identifier (non-empty string, e.g., UUID or slug). |
| `title` | `string` | Yes | Human-readable project title displayed in the top bar and used for export filenames. |
| `description` | `string` | No | Optional short summary of the system design project. |
| `isSample` | `boolean` | No | `true` when the project represents the built-in synthetic sample diagram. |
| `updatedAt` | `string` | Yes | ISO-8601 UTC timestamp of the last edit (e.g., `"2026-12-16T00:00:00.000Z"`). |
| `visualSettings` | `VisualSettings` | Yes | Saved visual style, FDE lens settings, minimap, and grid visibility. |
| `viewport` | `DiagramViewport` | Yes | Last saved canvas pan/zoom state (`x`, `y`, `zoom`). |
| `nodes` | `DiagramNode[]` | Yes | Array of component cards (`componentNode`) and canvas notes (`noteNode`). |
| `edges` | `DiagramEdge[]` | Yes | Array of directed/labeled architecture connections (`architectureEdge`). |

---

## 2. `visualSettings` (`VisualSettings`)

All visual settings are persisted inside the project file so re-opening or sharing a `.json` file reproduces the exact visual presentation.

| Field | Type | Required | Values / Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `style` | `VisualStyle` | Yes | `"technical"` \| `"isometric"` \| `"sketch"` | Active canvas and export rendering style. |
| `fdeLensEnabled` | `boolean` | Yes | `false` (default) | Whether the 7-layer FDE teaching overlay and legend are active on the canvas. |
| `showFdeInPresentation` | `boolean` | Yes | `true` / `false` | Whether FDE layer tags and legend remain visible in presentation mode. |
| `showFdeInExport` | `boolean` | Yes | `false` (default) | Whether FDE layer tags and legend are included in exported SVG/PNG images. |
| `showMinimap` | `boolean` | Yes | `true` / `false` | Whether the canvas minimap widget is shown. |
| `showGrid` | `boolean` | Yes | `true` / `false` | Whether the background dot/line grid is visible. |

### Supported Visual Styles (`VisualStyle`)

| Value | Label | Description |
| :--- | :--- | :--- |
| `"technical"` | Technical Dark | Default crisp dark-mode architecture cards, category accent bars, and clean connectors. |
| `"isometric"` | Isometric / Dimensional (2.5D) | 2D layered vector shading with extruded bottom/right bevels and ground shadows. Preserves exact handle coordinates and edge routing. |
| `"sketch"` | Sketch / Hand-drawn | Organic dashed borders and warm-ink styling designed to stay legible at 1080p presentation size. |

---

## 3. `viewport` (`DiagramViewport`)

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `x` | `number` | Yes | Horizontal pan offset (finite number). |
| `y` | `number` | Yes | Vertical pan offset (finite number). |
| `zoom` | `number` | Yes | Zoom multiplier (finite positive number, e.g. `1.0`). |

---

## 4. `nodes` (`DiagramNode[]`)

Each entry in `nodes` represents either an architecture component card (`"componentNode"`) or a movable canvas note/callout (`"noteNode"`).

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | Unique node ID within the project (referenced by `edges[].source` and `edges[].target`). |
| `type` | `"componentNode"` \| `"noteNode"` | Yes | Discriminator determining how the node renders and which `data` shape applies. |
| `position` | `{ x: number; y: number }` | Yes | Top-left canvas coordinates (finite numbers). |
| `width` | `number` | No | Optional explicit width in canvas pixels. |
| `height` | `number` | No | Optional explicit height in canvas pixels. |
| `data` | `ComponentNodeData` \| `NoteNodeData` | Yes | Node-specific payload. `data.kind` must match `type`. |

### 4.1 `componentNode` (`ComponentNodeData`, when `type: "componentNode"`)

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `kind` | `"component"` | Yes | Must equal `"component"`. |
| `catalogType` | `string` | Yes | Stable component type identifier from the catalog (e.g., `"support-agent"`, `"api-service"`, `"relational-db"`). |
| `category` | `ComponentCategoryId` | Yes | `"people"` \| `"edge"` \| `"compute"` \| `"data"` \| `"messaging"` \| `"operations"`. |
| `icon` | `string` | Yes | Icon identifier (mapped to `lucide-react` icon). |
| `label` | `string` | Yes | Display name shown on the node header. |
| `technology` | `string` | Yes | Implementation or stack choice (e.g., `"React"`, `"FastAPI"`, `"SQLite"`, `"Rules engine"`). |
| `responsibility` | `string` | Yes | Short summary of what this component does. |
| `whyChoice` | `string` | Yes | Rationale for choosing this component in the design (may be `""`). |
| `tradeoff` | `string` | Yes | Known tradeoffs or limitations (may be `""`). |
| `assumption` | `string` | Yes | Assumptions, constraints, or what would prompt revisiting the choice (may be `""`). |
| `fdeLayer` | `FdeLayerId \| ""` | Yes | Assigned FDE layer ID, or `""` if untagged. |
| `accentOverride` | `string` | No | Optional hex/CSS accent color override. |
| `categoryOverride` | `ComponentCategoryId` | No | Optional category override for display grouping. |
| `isOptionalFuture` | `boolean` | No | When `true`, renders the card with a dashed optional/future visual treatment. |
| `optionalBadge` | `string` | No | Short badge text for optional future components (e.g., `"Later if justified"`). |

### 4.2 `noteNode` (`NoteNodeData`, when `type: "noteNode"`)

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `kind` | `"note"` | Yes | Must equal `"note"`. |
| `title` | `string` | Yes | Short callout heading. |
| `body` | `string` | Yes | Multi-line annotation or design note body. |
| `tone` | `"amber"` \| `"blue"` \| `"emerald"` \| `"slate"` | Yes | Visual accent tone of the note card. |
| `fdeLayer` | `FdeLayerId \| ""` | No | Optional FDE layer tag for the note. |

---

## 5. `edges` (`DiagramEdge[]`)

Each entry in `edges` connects two existing nodes in `nodes`.

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | Unique edge ID within the project. |
| `source` | `string` | Yes | `id` of the source `DiagramNode`. |
| `target` | `string` | Yes | `id` of the target `DiagramNode`. |
| `sourceHandle` | `string \| null` | No | Optional handle ID on the source node. |
| `targetHandle` | `string \| null` | No | Optional handle ID on the target node. |
| `type` | `"architectureEdge"` | No | Custom edge renderer type (`"architectureEdge"`). |
| `data` | `DiagramEdgeData` | Yes | Edge label, payload description, and styling metadata. |

### `DiagramEdgeData`

| Field | Type | Required | Values | Description |
| :--- | :--- | :--- | :--- | :--- |
| `label` | `string` | Yes | e.g., `"HTTPS"`, `"REST"`, `"gRPC"`, `"reads from"` | Short protocol or action label rendered on the edge. |
| `payload` | `string` | Yes | Free text | Description of what data, request, or event crosses this boundary. |
| `direction` | `EdgeDirection` | Yes | `"forward"` \| `"bidirectional"` \| `"none"` | Arrowhead directionality. |
| `lineStyle` | `EdgeLineStyle` | Yes | `"solid"` \| `"dashed"` \| `"dotted"` | Stroke pattern (`"dashed"` is used for optional future flows). |
| `routing` | `EdgeRouting` | No | `"smoothstep"` \| `"bezier"` | Curve/elbow routing algorithm. |
| `isOptionalFuture` | `boolean` | No | `true` \| `false` | Marks the connection as an optional/future path. |

---

## 6. FDE Layer IDs (`FdeLayerId`)

Defined in `frontend/src/data/fdeLayers.ts`:

| Order | `FdeLayerId` | Name | FDE Focus | Color |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `"user-workflow"` | User & Workflow | Discovery and observation | `#38BDF8` |
| 2 | `"outcome-rules"` | Outcome & Rules | Success measures and alignment | `#F59E0B` |
| 3 | `"ui-human-review"` | UI & Human Review | Co-design and human decision-making | `#EC4899` |
| 4 | `"frontend-api"` | Frontend & API | Translating workflow into a usable contract | `#818CF8` |
| 5 | `"backend-data"` | Backend & Data | Integration, permissions, and persistence | `#34D399` |
| 6 | `"triage-evaluation"` | Triage Logic & Evaluation | Testing against known examples | `#A78BFA` |
| 7 | `"operations-handoff"` | Operations & Handoff | Monitoring, ownership, and feedback | `#2DD4BF` |

---

## 7. Complete Minimal Example JSON

```json
{
  "schemaVersion": "1.0.0",
  "id": "example-minimal-triage",
  "title": "Minimal Ticket Flow",
  "description": "Minimal valid v1.0.0 project with two components, one connection, and one note.",
  "isSample": false,
  "updatedAt": "2026-12-16T00:00:00.000Z",
  "visualSettings": {
    "style": "technical",
    "fdeLensEnabled": true,
    "showFdeInPresentation": true,
    "showFdeInExport": false,
    "showMinimap": true,
    "showGrid": true
  },
  "viewport": {
    "x": 0,
    "y": 0,
    "zoom": 1
  },
  "nodes": [
    {
      "id": "node-agent-1",
      "type": "componentNode",
      "position": { "x": 80, "y": 160 },
      "data": {
        "kind": "component",
        "catalogType": "support-agent",
        "category": "people",
        "icon": "Headset",
        "label": "Support Agent",
        "technology": "Human reviewer",
        "responsibility": "Reviews ticket summary, urgency, and team suggestion.",
        "whyChoice": "Keeps final accountability with a human operator.",
        "tradeoff": "Requires manual click to approve or edit each ticket.",
        "assumption": "Daily ticket volume fits agent queue capacity.",
        "fdeLayer": "ui-human-review"
      }
    },
    {
      "id": "node-api-1",
      "type": "componentNode",
      "position": { "x": 420, "y": 160 },
      "data": {
        "kind": "component",
        "catalogType": "api-service",
        "category": "compute",
        "icon": "Server",
        "label": "Triage API",
        "technology": "FastAPI (Python)",
        "responsibility": "Serves synthetic tickets and records approve/edit decisions.",
        "whyChoice": "Simple typed request contract with explicit validation.",
        "tradeoff": "Single service boundary; split later only if scale demands it.",
        "assumption": "Prototype uses synthetic sample payloads only.",
        "fdeLayer": "frontend-api"
      }
    },
    {
      "id": "note-1",
      "type": "noteNode",
      "position": { "x": 80, "y": 360 },
      "data": {
        "kind": "note",
        "title": "Synthetic Data Only",
        "body": "Learning prototype with synthetic examples; not connected to a live inbox.",
        "tone": "amber",
        "fdeLayer": "outcome-rules"
      }
    }
  ],
  "edges": [
    {
      "id": "edge-1",
      "source": "node-agent-1",
      "target": "node-api-1",
      "type": "architectureEdge",
      "data": {
        "label": "REST / HTTPS",
        "payload": "Approve or edited triage decision JSON",
        "direction": "forward",
        "lineStyle": "solid",
        "routing": "smoothstep"
      }
    }
  ]
}
```

---

## 8. Import Compatibility & Validation Rules

Both the browser importer and the optional `backend/` validator enforce these rules before accepting a project:

1. **JSON Parsing:** Input must parse as a JSON object (`Record<string, unknown>`), not `null`, an array, or a primitive.
2. **Schema Version Check:**
   - `schemaVersion` must be present and equal `"1.0.0"`.
   - Missing or unrecognized `schemaVersion` values (e.g., `"2.0.0"` or `"0.9.0"`) are rejected with an explicit unsupported-version error message.
3. **Required Structure & Types:**
   - `id` and `title` must be non-empty strings; `updatedAt` must be a string.
   - `visualSettings` and `viewport` must exist with valid enum values and finite numbers (`zoom > 0`).
   - Every node in `nodes` must have a unique `id`, valid `type` (`"componentNode"` or `"noteNode"`), finite `position.x` and `position.y`, and a `data` object whose `kind` matches `type` (`"component"` for `"componentNode"`, `"note"` for `"noteNode"`).
   - Every edge in `edges` must have a unique `id`, valid `data` enums (`direction`, `lineStyle`, optional `routing`), and `source` / `target` IDs referencing existing nodes in `nodes`.
   - All `fdeLayer`, `category`, `style`, and `tone` values must belong to the documented union sets.
4. **Non-Destructive Failure Behavior:**
   - Validation runs **before** mutating application state or `localStorage`.
   - If validation fails for any reason, the current in-memory diagram, undo history, and saved browser state remain completely untouched, and an actionable error message explains which field failed.
