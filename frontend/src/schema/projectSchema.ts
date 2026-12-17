import {
  PROJECT_SCHEMA_VERSION,
  type BackgroundPattern,
  type CanvasNodeData,
  type CanvasTheme,
  type ComponentCategoryId,
  type ComponentNodeData,
  type DiagramEdge,
  type DiagramEdgeData,
  type DiagramNode,
  type DiagramNodeType,
  type DiagramViewport,
  type EdgeDirection,
  type EdgeLineStyle,
  type EdgeRouting,
  type FdeLayerId,
  type GroupNodeData,
  type ImageNodeData,
  type NoteNodeData,
  type SystemDesignProject,
  type VisualSettings,
  type VisualStyle,
} from '../types/diagram';

export type ProjectValidationResult =
  | { ok: true; project: SystemDesignProject }
  | { ok: false; error: string; details?: string[] };

const VALID_CATEGORIES = new Set<ComponentCategoryId>([
  'people',
  'edge',
  'compute',
  'ai',
  'data',
  'messaging',
  'operations',
]);

const VALID_FDE_LAYERS = new Set<FdeLayerId>([
  'user-workflow',
  'outcome-rules',
  'ui-human-review',
  'frontend-api',
  'backend-data',
  'triage-evaluation',
  'operations-handoff',
]);

const VALID_VISUAL_STYLES = new Set<VisualStyle>([
  'technical',
  'isometric',
  'sketch',
]);

const VALID_CANVAS_THEMES = new Set<CanvasTheme>([
  'dark',
  'blueprint',
  'slate',
  'light',
]);

const VALID_BACKGROUND_PATTERNS = new Set<BackgroundPattern>([
  'dots',
  'lines',
  'cross',
  'none',
]);

const VALID_NOTE_TONES = new Set<NoteNodeData['tone']>([
  'amber',
  'blue',
  'emerald',
  'slate',
]);

const VALID_EDGE_DIRECTIONS = new Set<EdgeDirection>([
  'forward',
  'bidirectional',
  'none',
]);

const VALID_EDGE_LINE_STYLES = new Set<EdgeLineStyle>([
  'solid',
  'dashed',
  'dotted',
]);

const VALID_EDGE_ROUTINGS = new Set<EdgeRouting>(['smoothstep', 'bezier']);

const WINDOWS_RESERVED_NAMES = new Set([
  'con',
  'prn',
  'aux',
  'nul',
  'com1',
  'com2',
  'com3',
  'com4',
  'com5',
  'com6',
  'com7',
  'com8',
  'com9',
  'lpt1',
  'lpt2',
  'lpt3',
  'lpt4',
  'lpt5',
  'lpt6',
  'lpt7',
  'lpt8',
  'lpt9',
]);

const DEFAULT_VISUAL_SETTINGS: VisualSettings = {
  style: 'technical',
  fdeLensEnabled: false,
  showFdeInPresentation: true,
  showFdeInExport: false,
  showMinimap: true,
  showGrid: true,
};

const DEFAULT_VIEWPORT: DiagramViewport = {
  x: 0,
  y: 0,
  zoom: 1,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isComponentCategory(value: unknown): value is ComponentCategoryId {
  return (
    typeof value === 'string' &&
    VALID_CATEGORIES.has(value as ComponentCategoryId)
  );
}

function isFdeLayerOrEmpty(value: unknown): value is FdeLayerId | '' {
  return (
    value === '' ||
    (typeof value === 'string' && VALID_FDE_LAYERS.has(value as FdeLayerId))
  );
}

function parseOptionalString(
  raw: unknown,
  fieldPath: string,
  defaultValue: string,
  details: string[],
): string {
  if (raw === undefined || raw === null) {
    return defaultValue;
  }
  if (typeof raw !== 'string') {
    details.push(`${fieldPath} must be a string.`);
    return defaultValue;
  }
  return raw;
}

function parseOptionalBoolean(
  raw: unknown,
  fieldPath: string,
  defaultValue: boolean,
  details: string[],
): boolean {
  if (raw === undefined || raw === null) {
    return defaultValue;
  }
  if (typeof raw !== 'boolean') {
    details.push(`${fieldPath} must be a boolean.`);
    return defaultValue;
  }
  return raw;
}

function parseVisualSettings(
  raw: unknown,
  details: string[],
): VisualSettings {
  if (raw === undefined || raw === null) {
    return { ...DEFAULT_VISUAL_SETTINGS };
  }
  if (!isRecord(raw)) {
    details.push('Field "visualSettings" must be an object.');
    return { ...DEFAULT_VISUAL_SETTINGS };
  }

  let style: VisualStyle = DEFAULT_VISUAL_SETTINGS.style;
  if (raw.style !== undefined && raw.style !== null) {
    if (
      typeof raw.style === 'string' &&
      VALID_VISUAL_STYLES.has(raw.style as VisualStyle)
    ) {
      style = raw.style as VisualStyle;
    } else {
      details.push(
        'visualSettings.style must be one of "technical", "isometric", or "sketch".',
      );
    }
  }

  let canvasTheme: CanvasTheme = 'dark';
  if (
    typeof raw.canvasTheme === 'string' &&
    VALID_CANVAS_THEMES.has(raw.canvasTheme as CanvasTheme)
  ) {
    canvasTheme = raw.canvasTheme as CanvasTheme;
  }

  let backgroundPattern: BackgroundPattern = 'dots';
  if (
    typeof raw.backgroundPattern === 'string' &&
    VALID_BACKGROUND_PATTERNS.has(raw.backgroundPattern as BackgroundPattern)
  ) {
    backgroundPattern = raw.backgroundPattern as BackgroundPattern;
  }

  return {
    style,
    canvasTheme,
    backgroundPattern,
    fdeLensEnabled: parseOptionalBoolean(
      raw.fdeLensEnabled,
      'visualSettings.fdeLensEnabled',
      DEFAULT_VISUAL_SETTINGS.fdeLensEnabled,
      details,
    ),
    showFdeInPresentation: parseOptionalBoolean(
      raw.showFdeInPresentation,
      'visualSettings.showFdeInPresentation',
      DEFAULT_VISUAL_SETTINGS.showFdeInPresentation,
      details,
    ),
    showFdeInExport: parseOptionalBoolean(
      raw.showFdeInExport,
      'visualSettings.showFdeInExport',
      DEFAULT_VISUAL_SETTINGS.showFdeInExport,
      details,
    ),
    showMinimap: parseOptionalBoolean(
      raw.showMinimap,
      'visualSettings.showMinimap',
      DEFAULT_VISUAL_SETTINGS.showMinimap,
      details,
    ),
    showGrid: parseOptionalBoolean(
      raw.showGrid,
      'visualSettings.showGrid',
      DEFAULT_VISUAL_SETTINGS.showGrid,
      details,
    ),
  };
}

function parseViewport(raw: unknown, details: string[]): DiagramViewport {
  if (raw === undefined || raw === null) {
    return { ...DEFAULT_VIEWPORT };
  }
  if (!isRecord(raw)) {
    details.push('Field "viewport" must be an object.');
    return { ...DEFAULT_VIEWPORT };
  }

  let x = DEFAULT_VIEWPORT.x;
  if (raw.x !== undefined && raw.x !== null) {
    if (isFiniteNumber(raw.x)) {
      x = raw.x;
    } else {
      details.push('viewport.x must be a finite number.');
    }
  }

  let y = DEFAULT_VIEWPORT.y;
  if (raw.y !== undefined && raw.y !== null) {
    if (isFiniteNumber(raw.y)) {
      y = raw.y;
    } else {
      details.push('viewport.y must be a finite number.');
    }
  }

  let zoom = DEFAULT_VIEWPORT.zoom;
  if (raw.zoom !== undefined && raw.zoom !== null) {
    if (isFiniteNumber(raw.zoom) && raw.zoom > 0) {
      zoom = raw.zoom;
    } else {
      details.push('viewport.zoom must be a positive finite number.');
    }
  }

  return { x, y, zoom };
}

function parseComponentNodeData(
  raw: Record<string, unknown>,
  nodePath: string,
  details: string[],
): ComponentNodeData {
  if (raw.kind !== undefined && raw.kind !== 'component') {
    details.push(`${nodePath}.data.kind must be "component".`);
  }

  let label = '';
  if (typeof raw.label === 'string' && raw.label.trim().length > 0) {
    label = raw.label;
  } else {
    details.push(`${nodePath}.data.label must be a non-empty string.`);
  }

  let category: ComponentCategoryId = 'compute';
  if (raw.category !== undefined && raw.category !== null) {
    if (isComponentCategory(raw.category)) {
      category = raw.category;
    } else {
      details.push(`${nodePath}.data.category has an unsupported value.`);
    }
  }

  let fdeLayer: FdeLayerId | '' = '';
  if (raw.fdeLayer !== undefined && raw.fdeLayer !== null) {
    if (isFdeLayerOrEmpty(raw.fdeLayer)) {
      fdeLayer = raw.fdeLayer;
    } else {
      details.push(`${nodePath}.data.fdeLayer has an unsupported value.`);
    }
  }

  const data: ComponentNodeData = {
    kind: 'component',
    catalogType: parseOptionalString(
      raw.catalogType,
      `${nodePath}.data.catalogType`,
      'custom',
      details,
    ),
    category,
    icon: parseOptionalString(raw.icon, `${nodePath}.data.icon`, 'box', details),
    label,
    technology: parseOptionalString(
      raw.technology,
      `${nodePath}.data.technology`,
      '',
      details,
    ),
    responsibility: parseOptionalString(
      raw.responsibility,
      `${nodePath}.data.responsibility`,
      '',
      details,
    ),
    whyChoice: parseOptionalString(
      raw.whyChoice,
      `${nodePath}.data.whyChoice`,
      '',
      details,
    ),
    tradeoff: parseOptionalString(
      raw.tradeoff,
      `${nodePath}.data.tradeoff`,
      '',
      details,
    ),
    assumption: parseOptionalString(
      raw.assumption,
      `${nodePath}.data.assumption`,
      '',
      details,
    ),
    fdeLayer,
  };

  if (raw.accentOverride !== undefined && raw.accentOverride !== null) {
    if (typeof raw.accentOverride === 'string') {
      data.accentOverride = raw.accentOverride;
    } else {
      details.push(`${nodePath}.data.accentOverride must be a string.`);
    }
  }

  if (raw.categoryOverride !== undefined && raw.categoryOverride !== null) {
    if (isComponentCategory(raw.categoryOverride)) {
      data.categoryOverride = raw.categoryOverride;
    } else {
      details.push(`${nodePath}.data.categoryOverride has an unsupported value.`);
    }
  }

  if (raw.isOptionalFuture !== undefined && raw.isOptionalFuture !== null) {
    if (typeof raw.isOptionalFuture === 'boolean') {
      data.isOptionalFuture = raw.isOptionalFuture;
    } else {
      details.push(`${nodePath}.data.isOptionalFuture must be a boolean.`);
    }
  }

  if (raw.optionalBadge !== undefined && raw.optionalBadge !== null) {
    if (typeof raw.optionalBadge === 'string') {
      data.optionalBadge = raw.optionalBadge;
    } else {
      details.push(`${nodePath}.data.optionalBadge must be a string.`);
    }
  }

  if (raw.customIconUrl !== undefined && raw.customIconUrl !== null) {
    if (typeof raw.customIconUrl === 'string') {
      data.customIconUrl = raw.customIconUrl;
    } else {
      details.push(`${nodePath}.data.customIconUrl must be a string.`);
    }
  }

  if (raw.locked !== undefined && raw.locked !== null) {
    if (typeof raw.locked === 'boolean') {
      data.locked = raw.locked;
    } else {
      details.push(`${nodePath}.data.locked must be a boolean.`);
    }
  }

  return data;
}

function parseNoteNodeData(
  raw: Record<string, unknown>,
  nodePath: string,
  details: string[],
): NoteNodeData {
  if (raw.kind !== undefined && raw.kind !== 'note') {
    details.push(`${nodePath}.data.kind must be "note".`);
  }

  let tone: NoteNodeData['tone'] = 'amber';
  if (raw.tone !== undefined && raw.tone !== null) {
    if (
      typeof raw.tone === 'string' &&
      VALID_NOTE_TONES.has(raw.tone as NoteNodeData['tone'])
    ) {
      tone = raw.tone as NoteNodeData['tone'];
    } else {
      details.push(
        `${nodePath}.data.tone must be one of "amber", "blue", "emerald", or "slate".`,
      );
    }
  }

  const data: NoteNodeData = {
    kind: 'note',
    title: parseOptionalString(
      raw.title,
      `${nodePath}.data.title`,
      'Note',
      details,
    ),
    body: parseOptionalString(raw.body, `${nodePath}.data.body`, '', details),
    tone,
  };

  if (raw.fdeLayer !== undefined && raw.fdeLayer !== null) {
    if (isFdeLayerOrEmpty(raw.fdeLayer)) {
      data.fdeLayer = raw.fdeLayer;
    } else {
      details.push(`${nodePath}.data.fdeLayer has an unsupported value.`);
    }
  }

  if (raw.locked !== undefined && raw.locked !== null) {
    if (typeof raw.locked === 'boolean') {
      data.locked = raw.locked;
    } else {
      details.push(`${nodePath}.data.locked must be a boolean.`);
    }
  }

  return data;
}

function parseImageNodeData(
  raw: Record<string, unknown>,
  nodePath: string,
  details: string[],
): ImageNodeData {
  if (raw.kind !== undefined && raw.kind !== 'image') {
    details.push(`${nodePath}.data.kind must be "image".`);
  }

  const src = parseOptionalString(raw.src, `${nodePath}.data.src`, '', details);
  const caption = parseOptionalString(raw.caption, `${nodePath}.data.caption`, '', details);
  const fit: ImageNodeData['fit'] =
    raw.fit === 'cover' || raw.fit === 'contain' ? raw.fit : 'contain';
  const showFrame = parseOptionalBoolean(
    raw.showFrame,
    `${nodePath}.data.showFrame`,
    true,
    details,
  );
  const borderRadius = isFiniteNumber(raw.borderRadius) ? raw.borderRadius : 10;
  const opacity = isFiniteNumber(raw.opacity) ? Math.min(1, Math.max(0.1, raw.opacity)) : 1;

  const data: ImageNodeData = {
    kind: 'image',
    src,
    caption,
    fit,
    showFrame,
    borderRadius,
    opacity,
  };

  if (typeof raw.sourceUrl === 'string' && raw.sourceUrl.trim()) {
    data.sourceUrl = raw.sourceUrl;
  }
  if (typeof raw.locked === 'boolean') {
    data.locked = raw.locked;
  }

  return data;
}

function parseGroupNodeData(
  raw: Record<string, unknown>,
  nodePath: string,
  details: string[],
): GroupNodeData {
  if (raw.kind !== undefined && raw.kind !== 'group') {
    details.push(`${nodePath}.data.kind must be "group".`);
  }

  const label = parseOptionalString(raw.label, `${nodePath}.data.label`, 'Zone', details);
  const subtitle = parseOptionalString(raw.subtitle, `${nodePath}.data.subtitle`, '', details);
  const accent = parseOptionalString(raw.accent, `${nodePath}.data.accent`, '#38BDF8', details);
  const borderStyle: GroupNodeData['borderStyle'] =
    raw.borderStyle === 'solid' || raw.borderStyle === 'dashed' ? raw.borderStyle : 'dashed';
  const fillOpacity = isFiniteNumber(raw.fillOpacity)
    ? Math.min(0.4, Math.max(0, raw.fillOpacity))
    : 0.06;

  const data: GroupNodeData = {
    kind: 'group',
    label,
    subtitle,
    accent,
    borderStyle,
    fillOpacity,
  };

  if (typeof raw.locked === 'boolean') {
    data.locked = raw.locked;
  }

  return data;
}

function parseNodes(
  rawNodes: unknown,
  details: string[],
): { nodes: DiagramNode[]; nodeIds: Set<string> } {
  const nodes: DiagramNode[] = [];
  const nodeIds = new Set<string>();

  if (!Array.isArray(rawNodes)) {
    details.push('Field "nodes" must be an array.');
    return { nodes, nodeIds };
  }

  for (let i = 0; i < rawNodes.length; i += 1) {
    const rawNode = rawNodes[i];
    const nodePath = `nodes[${i}]`;

    if (!isRecord(rawNode)) {
      details.push(`${nodePath} must be an object.`);
      continue;
    }

    if (typeof rawNode.id !== 'string' || rawNode.id.trim().length === 0) {
      details.push(`${nodePath}.id must be a non-empty string.`);
      continue;
    }

    if (nodeIds.has(rawNode.id)) {
      details.push(`${nodePath}.id "${rawNode.id}" is duplicated.`);
      continue;
    }

    const validNodeTypes: DiagramNodeType[] = [
      'componentNode',
      'noteNode',
      'imageNode',
      'groupNode',
    ];
    if (
      typeof rawNode.type !== 'string' ||
      !validNodeTypes.includes(rawNode.type as DiagramNodeType)
    ) {
      details.push(
        `${nodePath}.type must be "componentNode", "noteNode", "imageNode", or "groupNode".`,
      );
      continue;
    }
    const nodeType = rawNode.type as DiagramNodeType;

    if (
      !isRecord(rawNode.position) ||
      !isFiniteNumber(rawNode.position.x) ||
      !isFiniteNumber(rawNode.position.y)
    ) {
      details.push(
        `${nodePath}.position must be an object with finite numeric x and y.`,
      );
      continue;
    }

    if (!isRecord(rawNode.data)) {
      details.push(`${nodePath}.data must be an object.`);
      continue;
    }

    let width: number | undefined;
    if (rawNode.width !== undefined && rawNode.width !== null) {
      if (isFiniteNumber(rawNode.width) && rawNode.width > 0) {
        width = rawNode.width;
      } else {
        details.push(`${nodePath}.width must be a positive finite number.`);
      }
    }

    let height: number | undefined;
    if (rawNode.height !== undefined && rawNode.height !== null) {
      if (isFiniteNumber(rawNode.height) && rawNode.height > 0) {
        height = rawNode.height;
      } else {
        details.push(`${nodePath}.height must be a positive finite number.`);
      }
    }

    let zIndex: number | undefined;
    if (rawNode.zIndex !== undefined && rawNode.zIndex !== null && isFiniteNumber(rawNode.zIndex)) {
      zIndex = rawNode.zIndex;
    }

    const data: CanvasNodeData =
      nodeType === 'componentNode'
        ? parseComponentNodeData(rawNode.data, nodePath, details)
        : nodeType === 'noteNode'
          ? parseNoteNodeData(rawNode.data, nodePath, details)
          : nodeType === 'imageNode'
            ? parseImageNodeData(rawNode.data, nodePath, details)
            : parseGroupNodeData(rawNode.data, nodePath, details);

    nodeIds.add(rawNode.id);

    const parsedNode: DiagramNode = {
      id: rawNode.id,
      type: nodeType,
      position: {
        x: rawNode.position.x,
        y: rawNode.position.y,
      },
      data,
    };

    if (width !== undefined) {
      parsedNode.width = width;
    }
    if (height !== undefined) {
      parsedNode.height = height;
    }
    if (zIndex !== undefined) {
      parsedNode.zIndex = zIndex;
    }

    nodes.push(parsedNode);
  }

  return { nodes, nodeIds };
}

function parseEdgeData(
  raw: unknown,
  edgePath: string,
  details: string[],
): DiagramEdgeData {
  if (raw === undefined || raw === null) {
    return {
      label: '',
      payload: '',
      direction: 'forward',
      lineStyle: 'solid',
      routing: 'smoothstep',
    };
  }

  if (!isRecord(raw)) {
    details.push(`${edgePath}.data must be an object.`);
    return {
      label: '',
      payload: '',
      direction: 'forward',
      lineStyle: 'solid',
      routing: 'smoothstep',
    };
  }

  let direction: EdgeDirection = 'forward';
  if (raw.direction !== undefined && raw.direction !== null) {
    if (
      typeof raw.direction === 'string' &&
      VALID_EDGE_DIRECTIONS.has(raw.direction as EdgeDirection)
    ) {
      direction = raw.direction as EdgeDirection;
    } else {
      details.push(
        `${edgePath}.data.direction must be "forward", "bidirectional", or "none".`,
      );
    }
  }

  let lineStyle: EdgeLineStyle = 'solid';
  if (raw.lineStyle !== undefined && raw.lineStyle !== null) {
    if (
      typeof raw.lineStyle === 'string' &&
      VALID_EDGE_LINE_STYLES.has(raw.lineStyle as EdgeLineStyle)
    ) {
      lineStyle = raw.lineStyle as EdgeLineStyle;
    } else {
      details.push(
        `${edgePath}.data.lineStyle must be "solid", "dashed", or "dotted".`,
      );
    }
  }

  let routing: EdgeRouting = 'smoothstep';
  if (raw.routing !== undefined && raw.routing !== null) {
    if (
      typeof raw.routing === 'string' &&
      VALID_EDGE_ROUTINGS.has(raw.routing as EdgeRouting)
    ) {
      routing = raw.routing as EdgeRouting;
    } else {
      details.push(
        `${edgePath}.data.routing must be "smoothstep" or "bezier".`,
      );
    }
  }

  const edgeData: DiagramEdgeData = {
    label: parseOptionalString(raw.label, `${edgePath}.data.label`, '', details),
    payload: parseOptionalString(
      raw.payload,
      `${edgePath}.data.payload`,
      '',
      details,
    ),
    direction,
    lineStyle,
    routing,
  };

  if (raw.isOptionalFuture !== undefined && raw.isOptionalFuture !== null) {
    if (typeof raw.isOptionalFuture === 'boolean') {
      edgeData.isOptionalFuture = raw.isOptionalFuture;
    } else {
      details.push(`${edgePath}.data.isOptionalFuture must be a boolean.`);
    }
  }

  if (raw.animated !== undefined && raw.animated !== null) {
    if (typeof raw.animated === 'boolean') {
      edgeData.animated = raw.animated;
    } else {
      details.push(`${edgePath}.data.animated must be a boolean.`);
    }
  }

  return edgeData;
}

function parseEdges(
  rawEdges: unknown,
  nodeIds: Set<string>,
  details: string[],
): DiagramEdge[] {
  const edges: DiagramEdge[] = [];
  const edgeIds = new Set<string>();

  if (!Array.isArray(rawEdges)) {
    details.push('Field "edges" must be an array.');
    return edges;
  }

  for (let i = 0; i < rawEdges.length; i += 1) {
    const rawEdge = rawEdges[i];
    const edgePath = `edges[${i}]`;

    if (!isRecord(rawEdge)) {
      details.push(`${edgePath} must be an object.`);
      continue;
    }

    if (typeof rawEdge.id !== 'string' || rawEdge.id.trim().length === 0) {
      details.push(`${edgePath}.id must be a non-empty string.`);
      continue;
    }

    if (edgeIds.has(rawEdge.id)) {
      details.push(`${edgePath}.id "${rawEdge.id}" is duplicated.`);
      continue;
    }

    if (
      typeof rawEdge.source !== 'string' ||
      rawEdge.source.trim().length === 0
    ) {
      details.push(`${edgePath}.source must be a non-empty string.`);
      continue;
    }

    if (
      typeof rawEdge.target !== 'string' ||
      rawEdge.target.trim().length === 0
    ) {
      details.push(`${edgePath}.target must be a non-empty string.`);
      continue;
    }

    if (!nodeIds.has(rawEdge.source)) {
      details.push(
        `${edgePath}.source references missing node "${rawEdge.source}".`,
      );
      continue;
    }

    if (!nodeIds.has(rawEdge.target)) {
      details.push(
        `${edgePath}.target references missing node "${rawEdge.target}".`,
      );
      continue;
    }

    let sourceHandle: string | null | undefined;
    if (rawEdge.sourceHandle !== undefined) {
      if (rawEdge.sourceHandle === null || typeof rawEdge.sourceHandle === 'string') {
        sourceHandle = rawEdge.sourceHandle;
      } else {
        details.push(`${edgePath}.sourceHandle must be a string or null.`);
      }
    }

    let targetHandle: string | null | undefined;
    if (rawEdge.targetHandle !== undefined) {
      if (rawEdge.targetHandle === null || typeof rawEdge.targetHandle === 'string') {
        targetHandle = rawEdge.targetHandle;
      } else {
        details.push(`${edgePath}.targetHandle must be a string or null.`);
      }
    }

    if (
      rawEdge.type !== undefined &&
      rawEdge.type !== null &&
      rawEdge.type !== 'architectureEdge'
    ) {
      details.push(`${edgePath}.type must be "architectureEdge" when provided.`);
    }

    const data = parseEdgeData(rawEdge.data, edgePath, details);
    edgeIds.add(rawEdge.id);

    const parsedEdge: DiagramEdge = {
      id: rawEdge.id,
      source: rawEdge.source,
      target: rawEdge.target,
      type: 'architectureEdge',
      data,
    };

    if (sourceHandle !== undefined) {
      parsedEdge.sourceHandle = sourceHandle;
    }
    if (targetHandle !== undefined) {
      parsedEdge.targetHandle = targetHandle;
    }

    edges.push(parsedEdge);
  }

  return edges;
}

export function validateAndParseProject(input: unknown): ProjectValidationResult {
  if (!isRecord(input)) {
    return {
      ok: false,
      error: 'Invalid project format: expected a JSON object.',
    };
  }

  if (typeof input.schemaVersion !== 'string' || input.schemaVersion.trim().length === 0) {
    return {
      ok: false,
      error: `Missing required "schemaVersion" field. Expected "${PROJECT_SCHEMA_VERSION}".`,
    };
  }

  if (input.schemaVersion !== PROJECT_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Unsupported schemaVersion "${input.schemaVersion}". Expected "${PROJECT_SCHEMA_VERSION}".`,
    };
  }

  const details: string[] = [];

  if (typeof input.title !== 'string' || input.title.trim().length === 0) {
    details.push('Field "title" must be a non-empty string.');
  }

  let id = `project-${Date.now().toString(36)}`;
  if (input.id !== undefined && input.id !== null) {
    if (typeof input.id === 'string' && input.id.trim().length > 0) {
      id = input.id;
    } else {
      details.push('Field "id" must be a non-empty string when provided.');
    }
  }

  let description: string | undefined;
  if (input.description !== undefined && input.description !== null) {
    if (typeof input.description === 'string') {
      description = input.description;
    } else {
      details.push('Field "description" must be a string when provided.');
    }
  }

  let isSample: boolean | undefined;
  if (input.isSample !== undefined && input.isSample !== null) {
    if (typeof input.isSample === 'boolean') {
      isSample = input.isSample;
    } else {
      details.push('Field "isSample" must be a boolean when provided.');
    }
  }

  let updatedAt = new Date().toISOString();
  if (input.updatedAt !== undefined && input.updatedAt !== null) {
    if (typeof input.updatedAt === 'string' && input.updatedAt.trim().length > 0) {
      updatedAt = input.updatedAt;
    } else {
      details.push('Field "updatedAt" must be a non-empty ISO string when provided.');
    }
  }

  const visualSettings = parseVisualSettings(input.visualSettings, details);
  const viewport = parseViewport(input.viewport, details);
  const { nodes, nodeIds } = parseNodes(input.nodes, details);
  const edges = parseEdges(input.edges, nodeIds, details);

  if (details.length > 0) {
    return {
      ok: false,
      error: `Project validation failed with ${details.length} issue${details.length === 1 ? '' : 's'}.`,
      details,
    };
  }

  const project: SystemDesignProject = {
    schemaVersion: PROJECT_SCHEMA_VERSION,
    id,
    title: (input.title as string).trim(),
    updatedAt,
    visualSettings,
    viewport,
    nodes,
    edges,
  };

  if (description !== undefined) {
    project.description = description;
  }
  if (isSample !== undefined) {
    project.isSample = isSample;
  }
  if (typeof input.templateId === 'string' && input.templateId.trim().length > 0) {
    project.templateId = input.templateId;
  }
  if (typeof input.createdAt === 'string' && input.createdAt.trim().length > 0) {
    project.createdAt = input.createdAt;
  }

  return { ok: true, project };
}

export function serializeProject(project: SystemDesignProject): string {
  return JSON.stringify(project, null, 2);
}

export function sanitizeFilename(
  title: string,
  fallback = 'system-design',
): string {
  const normalized = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 80)
    .replace(/-+$/g, '');

  const candidate = normalized.length > 0 ? normalized : fallback;

  if (WINDOWS_RESERVED_NAMES.has(candidate)) {
    return `${candidate}-diagram`;
  }

  return candidate;
}
