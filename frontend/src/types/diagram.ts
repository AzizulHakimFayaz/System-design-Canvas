export type ComponentCategoryId =
  | 'people'
  | 'edge'
  | 'compute'
  | 'ai'
  | 'data'
  | 'messaging'
  | 'operations';

export type FdeLayerId =
  | 'user-workflow'
  | 'outcome-rules'
  | 'ui-human-review'
  | 'frontend-api'
  | 'backend-data'
  | 'triage-evaluation'
  | 'operations-handoff';

export type VisualStyle = 'technical' | 'isometric' | 'sketch';

export type CanvasTheme = 'dark' | 'blueprint' | 'slate' | 'light';

export type BackgroundPattern = 'dots' | 'lines' | 'cross' | 'none';

export type EdgeLineStyle = 'solid' | 'dashed' | 'dotted';

export type EdgeDirection = 'forward' | 'bidirectional' | 'none';

export type EdgeRouting = 'smoothstep' | 'bezier';

export interface CatalogItem {
  type: string;
  name: string;
  category: ComponentCategoryId;
  icon: string;
  defaultWidth: number;
  defaultHeight: number;
  defaultAccent: string;
  defaultTechnology: string;
  defaultResponsibility: string;
  defaultFdeLayer: FdeLayerId;
  keywords?: string[];
}

export interface CategoryMeta {
  id: ComponentCategoryId;
  label: string;
  accent: string;
  badgeText: string;
  description: string;
}

export interface FdeLayerMeta {
  id: FdeLayerId;
  order: number;
  name: string;
  shortName: string;
  fdeFocus: string;
  description: string;
  color: string;
  badgeBg: string;
}

export interface ComponentNodeData extends Record<string, unknown> {
  kind: 'component';
  catalogType: string;
  category: ComponentCategoryId;
  icon: string;
  customIconUrl?: string;
  label: string;
  technology: string;
  responsibility: string;
  whyChoice: string;
  tradeoff: string;
  assumption: string;
  fdeLayer: FdeLayerId | '';
  accentOverride?: string;
  categoryOverride?: ComponentCategoryId;
  isOptionalFuture?: boolean;
  optionalBadge?: string;
  locked?: boolean;
}

export interface NoteNodeData extends Record<string, unknown> {
  kind: 'note';
  title: string;
  body: string;
  tone: 'amber' | 'blue' | 'emerald' | 'slate';
  fdeLayer?: FdeLayerId | '';
  locked?: boolean;
}

export interface ImageNodeData extends Record<string, unknown> {
  kind: 'image';
  src: string;
  caption: string;
  fit: 'contain' | 'cover';
  showFrame: boolean;
  borderRadius: number;
  opacity: number;
  sourceUrl?: string;
  locked?: boolean;
}

export interface GroupNodeData extends Record<string, unknown> {
  kind: 'group';
  label: string;
  subtitle: string;
  accent: string;
  borderStyle: 'dashed' | 'solid';
  fillOpacity: number;
  locked?: boolean;
}

export type CanvasNodeData =
  | ComponentNodeData
  | NoteNodeData
  | ImageNodeData
  | GroupNodeData;

export type DiagramNodeType = 'componentNode' | 'noteNode' | 'imageNode' | 'groupNode';

export interface DiagramNode {
  id: string;
  type: DiagramNodeType;
  position: { x: number; y: number };
  width?: number;
  height?: number;
  zIndex?: number;
  data: CanvasNodeData;
}

export interface DiagramEdgeData extends Record<string, unknown> {
  label: string;
  payload: string;
  direction: EdgeDirection;
  lineStyle: EdgeLineStyle;
  routing?: EdgeRouting;
  animated?: boolean;
  isOptionalFuture?: boolean;
}

export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  type?: 'architectureEdge';
  data: DiagramEdgeData;
}

export interface DiagramViewport {
  x: number;
  y: number;
  zoom: number;
}

export interface VisualSettings {
  style: VisualStyle;
  canvasTheme?: CanvasTheme;
  backgroundPattern?: BackgroundPattern;
  fdeLensEnabled: boolean;
  showFdeInPresentation: boolean;
  showFdeInExport: boolean;
  showMinimap: boolean;
  showGrid: boolean;
}

export const PROJECT_SCHEMA_VERSION = '1.0.0' as const;

export interface SystemDesignProject {
  schemaVersion: typeof PROJECT_SCHEMA_VERSION;
  id: string;
  title: string;
  description?: string;
  isSample?: boolean;
  templateId?: string;
  createdAt?: string;
  updatedAt: string;
  visualSettings: VisualSettings;
  viewport: DiagramViewport;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';

export type TemplateCategoryId =
  | 'all'
  | 'ai'
  | 'distributed'
  | 'cloud'
  | 'data'
  | 'fde';

export interface ArchitectureTemplate {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: Exclude<TemplateCategoryId, 'all'>;
  complexity: 'Starter' | 'Intermediate' | 'Production';
  tags: string[];
  accent: string;
  createProject: () => SystemDesignProject;
}

export interface RecentMediaItem {
  id: string;
  kind: 'icon' | 'image';
  label: string;
  url: string;
  addedAt: string;
}
