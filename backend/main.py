"""Optional, decoupled FastAPI schema validation boundary for System Design Canvas.

v1.0.0 of System Design Canvas runs 100% locally in the browser (`frontend/`).
This service has zero database dependencies and zero secrets; it exists as an
optional local validator and clean v2 boundary matching `docs/project-format.md`.
"""

from __future__ import annotations

from typing import Annotated, Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, model_validator

PROJECT_SCHEMA_VERSION = "1.0.0"

ComponentCategoryId = Literal[
    "people",
    "edge",
    "compute",
    "data",
    "messaging",
    "operations",
]

FdeLayerId = Literal[
    "user-workflow",
    "outcome-rules",
    "ui-human-review",
    "frontend-api",
    "backend-data",
    "triage-evaluation",
    "operations-handoff",
]

VisualStyle = Literal["technical", "isometric", "sketch"]
EdgeLineStyle = Literal["solid", "dashed", "dotted"]
EdgeDirection = Literal["forward", "bidirectional", "none"]
EdgeRouting = Literal["smoothstep", "bezier"]
NoteTone = Literal["amber", "blue", "emerald", "slate"]


class ComponentNodeData(BaseModel):
    """Metadata and design rationale payload for a component node."""

    model_config = ConfigDict(extra="allow", allow_inf_nan=False)

    kind: Literal["component"]
    catalogType: str = Field(min_length=1)
    category: ComponentCategoryId
    icon: str = Field(min_length=1)
    label: str
    technology: str
    responsibility: str
    whyChoice: str
    tradeoff: str
    assumption: str
    fdeLayer: FdeLayerId | Literal[""]
    accentOverride: str | None = None
    categoryOverride: ComponentCategoryId | None = None
    isOptionalFuture: bool | None = None
    optionalBadge: str | None = None


class NoteNodeData(BaseModel):
    """Metadata for a movable canvas note/callout node."""

    model_config = ConfigDict(extra="allow", allow_inf_nan=False)

    kind: Literal["note"]
    title: str
    body: str
    tone: NoteTone
    fdeLayer: FdeLayerId | Literal[""] | None = None


class NodePosition(BaseModel):
    """2D canvas coordinates for a node."""

    model_config = ConfigDict(allow_inf_nan=False)

    x: float
    y: float


class DiagramNode(BaseModel):
    """Serialized diagram node (`componentNode` or `noteNode`)."""

    model_config = ConfigDict(allow_inf_nan=False)

    id: str = Field(min_length=1)
    type: Literal["componentNode", "noteNode"]
    position: NodePosition
    width: float | None = Field(default=None, gt=0)
    height: float | None = Field(default=None, gt=0)
    data: Annotated[ComponentNodeData | NoteNodeData, Field(discriminator="kind")]

    @model_validator(mode="after")
    def validate_node_type_matches_kind(self) -> DiagramNode:
        """Ensure node `type` aligns with `data.kind`."""
        expected_kind = "component" if self.type == "componentNode" else "note"
        if self.data.kind != expected_kind:
            raise ValueError(
                f"Node '{self.id}' has type '{self.type}' which requires data.kind='{expected_kind}'."
            )
        return self


class DiagramEdgeData(BaseModel):
    """Protocol label, payload description, and styling for an edge."""

    model_config = ConfigDict(extra="allow", allow_inf_nan=False)

    label: str
    payload: str
    direction: EdgeDirection
    lineStyle: EdgeLineStyle
    routing: EdgeRouting | None = None
    isOptionalFuture: bool | None = None


class DiagramEdge(BaseModel):
    """Serialized directed/undirected connection between two nodes."""

    model_config = ConfigDict(allow_inf_nan=False)

    id: str = Field(min_length=1)
    source: str = Field(min_length=1)
    target: str = Field(min_length=1)
    sourceHandle: str | None = None
    targetHandle: str | None = None
    type: Literal["architectureEdge"] | None = None
    data: DiagramEdgeData


class DiagramViewport(BaseModel):
    """Saved pan/zoom viewport state."""

    model_config = ConfigDict(allow_inf_nan=False)

    x: float
    y: float
    zoom: float = Field(gt=0)


class VisualSettings(BaseModel):
    """Saved visual presentation and FDE lens toggles."""

    model_config = ConfigDict(allow_inf_nan=False)

    style: VisualStyle
    fdeLensEnabled: bool
    showFdeInPresentation: bool
    showFdeInExport: bool
    showMinimap: bool
    showGrid: bool


class SystemDesignProject(BaseModel):
    """Version 1.0.0 System Design Canvas project document."""

    model_config = ConfigDict(allow_inf_nan=False)

    schemaVersion: Literal["1.0.0"]
    id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    description: str | None = None
    isSample: bool | None = None
    updatedAt: str = Field(min_length=1)
    visualSettings: VisualSettings
    viewport: DiagramViewport
    nodes: list[DiagramNode]
    edges: list[DiagramEdge]

    @model_validator(mode="after")
    def validate_graph_integrity(self) -> SystemDesignProject:
        """Verify unique IDs and valid edge endpoint references."""
        node_ids: set[str] = set()
        for node in self.nodes:
            if node.id in node_ids:
                raise ValueError(f"Duplicate node id '{node.id}'.")
            node_ids.add(node.id)

        edge_ids: set[str] = set()
        for edge in self.edges:
            if edge.id in edge_ids:
                raise ValueError(f"Duplicate edge id '{edge.id}'.")
            edge_ids.add(edge.id)

            if edge.source not in node_ids:
                raise ValueError(
                    f"Edge '{edge.id}' references missing source node '{edge.source}'."
                )
            if edge.target not in node_ids:
                raise ValueError(
                    f"Edge '{edge.id}' references missing target node '{edge.target}'."
                )

        return self


class HealthResponse(BaseModel):
    """Health check response payload."""

    status: Literal["ok"]
    service: str
    schemaVersion: str
    optional: bool


class ValidationResponse(BaseModel):
    """Summary returned when a SystemDesignProject passes validation."""

    valid: Literal[True]
    schemaVersion: str
    projectId: str
    title: str
    nodeCount: int
    edgeCount: int


app = FastAPI(
    title="System Design Canvas — Optional Schema Boundary",
    version=PROJECT_SCHEMA_VERSION,
    description=(
        "Optional, decoupled validation service for System Design Canvas v1.0.0 "
        "project files. Not required to run or deploy the frontend."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health", response_model=HealthResponse, tags=["system"])
def get_health() -> HealthResponse:
    """Return service status and supported project schema version."""
    return HealthResponse(
        status="ok",
        service="system-design-canvas-validator",
        schemaVersion=PROJECT_SCHEMA_VERSION,
        optional=True,
    )


@app.post("/api/v1/validate", response_model=ValidationResponse, tags=["schema"])
def validate_project(project: SystemDesignProject) -> ValidationResponse:
    """Validate a SystemDesignProject v1.0.0 JSON payload."""
    return ValidationResponse(
        valid=True,
        schemaVersion=project.schemaVersion,
        projectId=project.id,
        title=project.title,
        nodeCount=len(project.nodes),
        edgeCount=len(project.edges),
    )


@app.get("/api/v1/schema", tags=["schema"])
def get_project_schema() -> dict[str, object]:
    """Return the JSON Schema for SystemDesignProject v1.0.0."""
    return SystemDesignProject.model_json_schema()
