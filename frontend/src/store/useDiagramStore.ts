import { create } from 'zustand';
import {
  applyEdgeChanges,
  applyNodeChanges,
  MarkerType,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
} from '@xyflow/react';
import { createBlankProject, createSupportTriageSample } from '../data/sampleProject';
import {
  PROJECT_SCHEMA_VERSION,
  type CanvasNodeData,
  type CatalogItem,
  type ComponentNodeData,
  type DiagramEdge,
  type DiagramEdgeData,
  type DiagramNode,
  type DiagramNodeType,
  type DiagramViewport,
  type GroupNodeData,
  type ImageNodeData,
  type NoteNodeData,
  type SaveStatus,
  type SystemDesignProject,
  type VisualSettings,
} from '../types/diagram';

interface HistorySnapshot {
  nodes: Node<CanvasNodeData>[];
  edges: Edge<DiagramEdgeData>[];
  title: string;
}

interface ClipboardData {
  nodes: Node<CanvasNodeData>[];
  edges: Edge<DiagramEdgeData>[];
}

const MAX_HISTORY = 50;

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function buildFlowEdge(edge: DiagramEdge): Edge<DiagramEdgeData> {
  const color = edge.data.isOptionalFuture ? '#a78bfa' : '#94a3b8';
  const markerEnd =
    edge.data.direction === 'forward' || edge.data.direction === 'bidirectional'
      ? { type: MarkerType.ArrowClosed, color, width: 18, height: 18 }
      : undefined;
  const markerStart =
    edge.data.direction === 'bidirectional'
      ? { type: MarkerType.ArrowClosed, color, width: 18, height: 18 }
      : undefined;

  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.sourceHandle ?? undefined,
    targetHandle: edge.targetHandle ?? undefined,
    type: 'architectureEdge',
    data: { ...edge.data },
    markerEnd,
    markerStart,
  };
}

export function buildFlowNode(node: DiagramNode): Node<CanvasNodeData> {
  const isGroup = node.type === 'groupNode';
  const isImage = node.type === 'imageNode';
  const style: React.CSSProperties | undefined =
    isGroup || isImage
      ? {
          width: node.width ?? (isGroup ? 420 : 240),
          height: node.height ?? (isGroup ? 260 : 180),
        }
      : undefined;

  return {
    id: node.id,
    type: node.type,
    position: { ...node.position },
    width: node.width,
    height: node.height,
    style,
    zIndex: node.zIndex ?? (isGroup ? -10 : 1),
    draggable: !node.data.locked,
    data: { ...node.data },
  };
}

function cloneSnapshot(
  nodes: Node<CanvasNodeData>[],
  edges: Edge<DiagramEdgeData>[],
  title: string,
): HistorySnapshot {
  return {
    title,
    nodes: nodes.map((n) => ({
      ...n,
      position: { ...n.position },
      style: n.style ? { ...n.style } : undefined,
      data: { ...n.data },
    })),
    edges: edges.map((e) => ({
      ...e,
      data: e.data ? { ...e.data } : undefined,
    })),
  };
}

function getNodeDimensions(node: Node<CanvasNodeData>): { width: number; height: number } {
  const styleW = typeof node.style?.width === 'number' ? node.style.width : undefined;
  const styleH = typeof node.style?.height === 'number' ? node.style.height : undefined;
  const fallbackW =
    node.type === 'groupNode'
      ? 420
      : node.type === 'noteNode'
        ? 256
        : node.type === 'imageNode'
          ? 240
          : 184;
  const fallbackH =
    node.type === 'groupNode'
      ? 260
      : node.type === 'noteNode'
        ? 136
        : node.type === 'imageNode'
          ? 180
          : 128;

  return {
    width: node.measured?.width ?? styleW ?? node.width ?? fallbackW,
    height: node.measured?.height ?? styleH ?? node.height ?? fallbackH,
  };
}

interface DiagramState {
  projectId: string;
  title: string;
  description: string;
  isSample: boolean;
  templateId?: string;
  createdAt?: string;
  visualSettings: VisualSettings;
  viewport: DiagramViewport;
  nodes: Node<CanvasNodeData>[];
  edges: Edge<DiagramEdgeData>[];
  interactionMode: 'select' | 'pan';
  presentationMode: boolean;
  saveStatus: SaveStatus;
  saveError: string | null;
  past: HistorySnapshot[];
  future: HistorySnapshot[];
  clipboard: ClipboardData | null;

  // Actions
  loadProject: (project: SystemDesignProject, pushHistory?: boolean) => void;
  resetToBlank: () => void;
  loadSample: () => void;
  setTitle: (title: string) => void;
  updateVisualSettings: (patch: Partial<VisualSettings>) => void;
  setViewport: (viewport: DiagramViewport) => void;
  setInteractionMode: (mode: 'select' | 'pan') => void;
  setPresentationMode: (enabled: boolean) => void;

  onNodesChange: (changes: NodeChange<Node<CanvasNodeData>>[]) => void;
  onEdgesChange: (changes: EdgeChange<Edge<DiagramEdgeData>>[]) => void;
  onConnect: (connection: Connection) => void;
  recordDragStart: () => void;

  addComponentNode: (item: CatalogItem, position: { x: number; y: number }) => string;
  addWebIconNode: (
    label: string,
    iconUrl: string,
    position: { x: number; y: number },
    technology?: string,
  ) => string;
  addImageNode: (
    src: string,
    position: { x: number; y: number },
    caption?: string,
    sourceUrl?: string,
  ) => string;
  addGroupNode: (
    position: { x: number; y: number },
    opts?: { width?: number; height?: number; label?: string; subtitle?: string; accent?: string },
  ) => string;
  addNoteNode: (position: { x: number; y: number }) => string;
  updateNodeData: (
    nodeId: string,
    patch:
      | Partial<ComponentNodeData>
      | Partial<NoteNodeData>
      | Partial<ImageNodeData>
      | Partial<GroupNodeData>,
  ) => void;
  updateEdgeData: (edgeId: string, patch: Partial<DiagramEdgeData>) => void;
  reverseEdge: (edgeId: string) => void;
  duplicateNode: (nodeId: string) => void;
  duplicateEdge: (edgeId: string) => void;
  duplicateSelected: () => { nodes: number; edges: number };
  toggleNodeLock: (nodeId: string) => void;
  bringToFront: (nodeId: string) => void;
  sendToBack: (nodeId: string) => void;
  deleteSelected: () => void;
  selectAll: () => void;
  copySelected: () => { nodes: number; edges: number };
  pasteClipboard: () => { nodes: number; edges: number };
  alignSelectedNodes: (
    alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom',
  ) => void;
  distributeSelectedNodes: (axis: 'horizontal' | 'vertical') => void;
  groupSelectedNodes: () => string | null;
  autoLayout: (direction: 'LR' | 'TB') => void;

  undo: () => void;
  redo: () => void;

  setSaveStatus: (status: SaveStatus, error?: string | null) => void;
  toProjectSnapshot: () => SystemDesignProject;
}

const initialSample = createSupportTriageSample();

export const useDiagramStore = create<DiagramState>((set, get) => ({
  projectId: initialSample.id,
  title: initialSample.title,
  description: initialSample.description ?? '',
  isSample: Boolean(initialSample.isSample),
  templateId: initialSample.templateId,
  createdAt: initialSample.createdAt ?? initialSample.updatedAt,
  visualSettings: { ...initialSample.visualSettings },
  viewport: { ...initialSample.viewport },
  nodes: initialSample.nodes.map(buildFlowNode),
  edges: initialSample.edges.map(buildFlowEdge),
  interactionMode: 'select',
  presentationMode: false,
  saveStatus: 'saved',
  saveError: null,
  past: [],
  future: [],
  clipboard: null,

  loadProject: (project, pushHistory = true) => {
    const state = get();
    const nextPast = pushHistory
      ? [
          ...state.past.slice(-(MAX_HISTORY - 1)),
          cloneSnapshot(state.nodes, state.edges, state.title),
        ]
      : [];
    set({
      projectId: project.id || makeId('proj'),
      title: project.title,
      description: project.description ?? '',
      isSample: Boolean(project.isSample),
      templateId: project.templateId,
      createdAt: project.createdAt ?? project.updatedAt,
      visualSettings: { ...project.visualSettings },
      viewport: { ...project.viewport },
      nodes: project.nodes.map(buildFlowNode),
      edges: project.edges.map(buildFlowEdge),
      past: nextPast,
      future: [],
      saveStatus: pushHistory ? 'unsaved' : 'saved',
      saveError: null,
    });
  },

  resetToBlank: () => {
    const blank = createBlankProject();
    get().loadProject(blank, true);
  },

  loadSample: () => {
    const sample = createSupportTriageSample();
    get().loadProject(sample, true);
  },

  setTitle: (title) => {
    set({ title, saveStatus: 'unsaved' });
  },

  updateVisualSettings: (patch) => {
    set((state) => ({
      visualSettings: { ...state.visualSettings, ...patch },
      saveStatus: 'unsaved',
    }));
  },

  setViewport: (viewport) => {
    set({ viewport });
  },

  setInteractionMode: (mode) => {
    set({ interactionMode: mode });
  },

  setPresentationMode: (enabled) => {
    set({ presentationMode: enabled });
  },

  recordDragStart: () => {
    const state = get();
    set({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
    });
  },

  onNodesChange: (changes) => {
    const hasMutating = changes.some(
      (c) =>
        c.type === 'position' ||
        c.type === 'remove' ||
        c.type === 'add' ||
        c.type === 'dimensions',
    );
    const hasRemove = changes.some((c) => c.type === 'remove');

    set((state) => {
      const nextPast = hasRemove
        ? [
            ...state.past.slice(-(MAX_HISTORY - 1)),
            cloneSnapshot(state.nodes, state.edges, state.title),
          ]
        : state.past;
      return {
        nodes: applyNodeChanges(changes, state.nodes),
        past: nextPast,
        future: hasRemove ? [] : state.future,
        saveStatus: hasMutating ? 'unsaved' : state.saveStatus,
      };
    });
  },

  onEdgesChange: (changes) => {
    const hasRemove = changes.some((c) => c.type === 'remove');
    const hasMutating = hasRemove || changes.some((c) => c.type === 'add');

    set((state) => {
      const nextPast = hasRemove
        ? [
            ...state.past.slice(-(MAX_HISTORY - 1)),
            cloneSnapshot(state.nodes, state.edges, state.title),
          ]
        : state.past;
      return {
        edges: applyEdgeChanges(changes, state.edges),
        past: nextPast,
        future: hasRemove ? [] : state.future,
        saveStatus: hasMutating ? 'unsaved' : state.saveStatus,
      };
    });
  },

  onConnect: (connection) => {
    if (!connection.source || !connection.target) return;
    if (connection.source === connection.target) return;

    const state = get();
    const duplicate = state.edges.some(
      (e) =>
        e.source === connection.source &&
        e.target === connection.target &&
        (e.sourceHandle ?? null) === (connection.sourceHandle ?? null) &&
        (e.targetHandle ?? null) === (connection.targetHandle ?? null),
    );
    if (duplicate) return;

    const newEdge: DiagramEdge = {
      id: makeId('edge'),
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle ?? 'right',
      targetHandle: connection.targetHandle ?? 'left',
      type: 'architectureEdge',
      data: {
        label: 'HTTPS',
        payload: '',
        direction: 'forward',
        lineStyle: 'solid',
        routing: 'bezier',
        animated: true,
      },
    };

    const flowEdge = buildFlowEdge(newEdge);
    flowEdge.selected = true;

    set({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: state.nodes.map((n) => ({ ...n, selected: false })),
      edges: [...state.edges.map((e) => ({ ...e, selected: false })), flowEdge],
      saveStatus: 'unsaved',
    });
  },

  addComponentNode: (item, position) => {
    const id = makeId(item.type);
    const data: ComponentNodeData = {
      kind: 'component',
      catalogType: item.type,
      category: item.category,
      icon: item.icon,
      label: item.name,
      technology: item.defaultTechnology,
      responsibility: item.defaultResponsibility,
      whyChoice: '',
      tradeoff: '',
      assumption: '',
      fdeLayer: item.defaultFdeLayer,
    };

    const newNode: Node<CanvasNodeData> = {
      id,
      type: 'componentNode',
      position,
      zIndex: 1,
      data,
      selected: true,
    };

    set((state) => ({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: [...state.nodes.map((n) => ({ ...n, selected: false })), newNode],
      edges: state.edges.map((e) => ({ ...e, selected: false })),
      saveStatus: 'unsaved',
    }));

    return id;
  },

  addWebIconNode: (label, iconUrl, position, technology = 'Web Icon') => {
    const id = makeId('icon');
    const data: ComponentNodeData = {
      kind: 'component',
      catalogType: 'custom-icon',
      category: 'compute',
      icon: 'Box',
      customIconUrl: iconUrl,
      label: label || 'Service',
      technology,
      responsibility: '',
      whyChoice: '',
      tradeoff: '',
      assumption: '',
      fdeLayer: '',
    };

    const newNode: Node<CanvasNodeData> = {
      id,
      type: 'componentNode',
      position,
      zIndex: 1,
      data,
      selected: true,
    };

    set((state) => ({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: [...state.nodes.map((n) => ({ ...n, selected: false })), newNode],
      edges: state.edges.map((e) => ({ ...e, selected: false })),
      saveStatus: 'unsaved',
    }));

    return id;
  },

  addImageNode: (src, position, caption = '', sourceUrl) => {
    const id = makeId('img');
    const data: ImageNodeData = {
      kind: 'image',
      src,
      caption,
      fit: 'contain',
      showFrame: true,
      borderRadius: 10,
      opacity: 1,
      sourceUrl,
    };

    const newNode: Node<CanvasNodeData> = {
      id,
      type: 'imageNode',
      position,
      width: 240,
      height: 170,
      style: { width: 240, height: 170 },
      zIndex: 2,
      data,
      selected: true,
    };

    set((state) => ({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: [...state.nodes.map((n) => ({ ...n, selected: false })), newNode],
      edges: state.edges.map((e) => ({ ...e, selected: false })),
      saveStatus: 'unsaved',
    }));

    return id;
  },

  addGroupNode: (position, opts) => {
    const id = makeId('zone');
    const width = opts?.width ?? 420;
    const height = opts?.height ?? 260;
    const data: GroupNodeData = {
      kind: 'group',
      label: opts?.label ?? 'VPC / Architecture Zone',
      subtitle: opts?.subtitle ?? 'Private Subnet · Isolation Boundary',
      accent: opts?.accent ?? '#38BDF8',
      borderStyle: 'dashed',
      fillOpacity: 0.05,
    };

    const newNode: Node<CanvasNodeData> = {
      id,
      type: 'groupNode',
      position,
      width,
      height,
      style: { width, height },
      zIndex: -10,
      data,
      selected: true,
    };

    set((state) => ({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: [newNode, ...state.nodes.map((n) => ({ ...n, selected: false }))],
      edges: state.edges.map((e) => ({ ...e, selected: false })),
      saveStatus: 'unsaved',
    }));

    return id;
  },

  addNoteNode: (position) => {
    const id = makeId('note');
    const data: NoteNodeData = {
      kind: 'note',
      title: 'Design Note',
      body: 'Explain a tradeoff, boundary, or constraint here.',
      tone: 'amber',
    };

    const newNode: Node<CanvasNodeData> = {
      id,
      type: 'noteNode',
      position,
      zIndex: 5,
      data,
      selected: true,
    };

    set((state) => ({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: [...state.nodes.map((n) => ({ ...n, selected: false })), newNode],
      edges: state.edges.map((e) => ({ ...e, selected: false })),
      saveStatus: 'unsaved',
    }));

    return id;
  },

  updateNodeData: (nodeId, patch) => {
    set((state) => ({
      nodes: state.nodes.map((node) => {
        if (node.id !== nodeId) return node;
        const nextData = { ...node.data, ...patch } as CanvasNodeData;
        return {
          ...node,
          draggable: !nextData.locked,
          data: nextData,
        };
      }),
      saveStatus: 'unsaved',
    }));
  },

  updateEdgeData: (edgeId, patch) => {
    set((state) => ({
      edges: state.edges.map((edge) => {
        if (edge.id !== edgeId) return edge;
        const nextData: DiagramEdgeData = {
          label: edge.data?.label ?? '',
          payload: edge.data?.payload ?? '',
          direction: edge.data?.direction ?? 'forward',
          lineStyle: edge.data?.lineStyle ?? 'solid',
          routing: edge.data?.routing ?? 'bezier',
          animated: edge.data?.animated,
          isOptionalFuture: edge.data?.isOptionalFuture,
          ...patch,
        };
        const rebuilt = buildFlowEdge({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          sourceHandle: edge.sourceHandle,
          targetHandle: edge.targetHandle,
          type: 'architectureEdge',
          data: nextData,
        });
        rebuilt.selected = edge.selected;
        return rebuilt;
      }),
      saveStatus: 'unsaved',
    }));
  },

  reverseEdge: (edgeId) => {
    const state = get();
    const target = state.edges.find((e) => e.id === edgeId);
    if (!target) return;

    const reversed = buildFlowEdge({
      id: target.id,
      source: target.target,
      target: target.source,
      sourceHandle: target.targetHandle ?? 'right',
      targetHandle: target.sourceHandle ?? 'left',
      type: 'architectureEdge',
      data: target.data ?? {
        label: '',
        payload: '',
        direction: 'forward',
        lineStyle: 'solid',
        routing: 'bezier',
      },
    });
    reversed.selected = target.selected;

    set({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      edges: state.edges.map((e) => (e.id === edgeId ? reversed : e)),
      saveStatus: 'unsaved',
    });
  },

  duplicateNode: (nodeId) => {
    const state = get();
    const target = state.nodes.find((n) => n.id === nodeId);
    if (!target) return;

    const newId = makeId(
      target.type === 'noteNode'
        ? 'note'
        : target.type === 'imageNode'
          ? 'img'
          : target.type === 'groupNode'
            ? 'zone'
            : 'node',
    );
    const nextData: CanvasNodeData =
      target.data.kind === 'component'
        ? { ...target.data, label: `${target.data.label} (Copy)`, locked: false }
        : target.data.kind === 'note'
          ? { ...target.data, title: `${target.data.title} (Copy)`, locked: false }
          : target.data.kind === 'group'
            ? { ...target.data, label: `${target.data.label} (Copy)`, locked: false }
            : {
                ...target.data,
                caption: target.data.caption ? `${target.data.caption} (Copy)` : '',
                locked: false,
              };

    const copy: Node<CanvasNodeData> = {
      ...target,
      id: newId,
      draggable: true,
      position: {
        x: target.position.x + 36,
        y: target.position.y + 36,
      },
      data: nextData,
      selected: true,
    };

    set({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: [...state.nodes.map((n) => ({ ...n, selected: false })), copy],
      edges: state.edges.map((e) => ({ ...e, selected: false })),
      saveStatus: 'unsaved',
    });
  },

  duplicateEdge: (edgeId) => {
    const state = get();
    const target = state.edges.find((e) => e.id === edgeId);
    if (!target) return;

    const copy = buildFlowEdge({
      id: makeId('edge'),
      source: target.source,
      target: target.target,
      sourceHandle: target.sourceHandle ?? 'right',
      targetHandle: target.targetHandle ?? 'left',
      type: 'architectureEdge',
      data: {
        label: target.data?.label ? `${target.data.label} (Copy)` : 'Copy',
        payload: target.data?.payload ?? '',
        direction: target.data?.direction ?? 'forward',
        lineStyle: target.data?.lineStyle ?? 'solid',
        routing: target.data?.routing ?? 'bezier',
        animated: target.data?.animated,
        isOptionalFuture: target.data?.isOptionalFuture,
      },
    });
    copy.selected = true;

    set({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: state.nodes.map((n) => ({ ...n, selected: false })),
      edges: [...state.edges.map((e) => ({ ...e, selected: false })), copy],
      saveStatus: 'unsaved',
    });
  },

  duplicateSelected: () => {
    const state = get();
    const selectedNodes = state.nodes.filter((n) => n.selected);
    const selectedEdges = state.edges.filter((e) => e.selected);

    if (selectedNodes.length === 0 && selectedEdges.length === 0) {
      return { nodes: 0, edges: 0 };
    }

    // If only edge(s) are selected, duplicate those edges
    if (selectedNodes.length === 0) {
      const newEdges: Edge<DiagramEdgeData>[] = selectedEdges.map((e) => {
        const copy = buildFlowEdge({
          id: makeId('edge'),
          source: e.source,
          target: e.target,
          sourceHandle: e.sourceHandle ?? 'right',
          targetHandle: e.targetHandle ?? 'left',
          type: 'architectureEdge',
          data: {
            label: e.data?.label ? `${e.data.label} (Copy)` : '',
            payload: e.data?.payload ?? '',
            direction: e.data?.direction ?? 'forward',
            lineStyle: e.data?.lineStyle ?? 'solid',
            routing: e.data?.routing ?? 'bezier',
            animated: e.data?.animated,
            isOptionalFuture: e.data?.isOptionalFuture,
          },
        });
        copy.selected = true;
        return copy;
      });

      set({
        past: [
          ...state.past.slice(-(MAX_HISTORY - 1)),
          cloneSnapshot(state.nodes, state.edges, state.title),
        ],
        future: [],
        edges: [...state.edges.map((e) => ({ ...e, selected: false })), ...newEdges],
        saveStatus: 'unsaved',
      });
      return { nodes: 0, edges: newEdges.length };
    }

    // Duplicate all selected nodes AND all connecting lines between them
    const idMap = new Map<string, string>();
    const selectedNodeIds = new Set(selectedNodes.map((n) => n.id));
    const singleNode = selectedNodes.length === 1;

    const newNodes: Node<CanvasNodeData>[] = selectedNodes.map((target) => {
      const nextId = makeId(
        target.type === 'noteNode'
          ? 'note'
          : target.type === 'imageNode'
            ? 'img'
            : target.type === 'groupNode'
              ? 'zone'
              : 'node',
      );
      idMap.set(target.id, nextId);

      const nextData: CanvasNodeData =
        target.data.kind === 'component'
          ? {
              ...target.data,
              label: singleNode ? `${target.data.label} (Copy)` : target.data.label,
              locked: false,
            }
          : target.data.kind === 'note'
            ? {
                ...target.data,
                title: singleNode ? `${target.data.title} (Copy)` : target.data.title,
                locked: false,
              }
            : target.data.kind === 'group'
              ? {
                  ...target.data,
                  label: singleNode ? `${target.data.label} (Copy)` : target.data.label,
                  locked: false,
                }
              : {
                  ...target.data,
                  caption:
                    singleNode && target.data.caption
                      ? `${target.data.caption} (Copy)`
                      : target.data.caption,
                  locked: false,
                };

      return {
        ...target,
        id: nextId,
        draggable: true,
        style: target.style ? { ...target.style } : undefined,
        position: {
          x: target.position.x + 48,
          y: target.position.y + 48,
        },
        data: nextData,
        selected: true,
      };
    });

    const internalEdges = state.edges.filter(
      (e) => selectedNodeIds.has(e.source) && selectedNodeIds.has(e.target),
    );

    const newEdges: Edge<DiagramEdgeData>[] = internalEdges.map((e) => {
      const copy = buildFlowEdge({
        id: makeId('edge'),
        source: idMap.get(e.source)!,
        target: idMap.get(e.target)!,
        sourceHandle: e.sourceHandle ?? 'right',
        targetHandle: e.targetHandle ?? 'left',
        type: 'architectureEdge',
        data: e.data
          ? { ...e.data }
          : {
              label: '',
              payload: '',
              direction: 'forward',
              lineStyle: 'solid',
              routing: 'bezier',
            },
      });
      copy.selected = true;
      return copy;
    });

    set({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: [...state.nodes.map((n) => ({ ...n, selected: false })), ...newNodes],
      edges: [...state.edges.map((e) => ({ ...e, selected: false })), ...newEdges],
      saveStatus: 'unsaved',
    });

    return { nodes: newNodes.length, edges: newEdges.length };
  },

  toggleNodeLock: (nodeId) => {
    const state = get();
    const target = state.nodes.find((n) => n.id === nodeId);
    if (!target) return;
    const nextLocked = !target.data.locked;
    get().updateNodeData(nodeId, { locked: nextLocked });
  },

  bringToFront: (nodeId) => {
    set((state) => {
      const maxZ = state.nodes.reduce((m, n) => Math.max(m, n.zIndex ?? 1), 1);
      return {
        nodes: state.nodes.map((n) => (n.id === nodeId ? { ...n, zIndex: maxZ + 1 } : n)),
        saveStatus: 'unsaved',
      };
    });
  },

  sendToBack: (nodeId) => {
    set((state) => {
      const minZ = state.nodes.reduce((m, n) => Math.min(m, n.zIndex ?? 1), 0);
      return {
        nodes: state.nodes.map((n) => (n.id === nodeId ? { ...n, zIndex: minZ - 1 } : n)),
        saveStatus: 'unsaved',
      };
    });
  },

  deleteSelected: () => {
    const state = get();
    const selectedNodeIds = new Set(state.nodes.filter((n) => n.selected).map((n) => n.id));
    const selectedEdgeIds = new Set(state.edges.filter((e) => e.selected).map((e) => e.id));

    if (selectedNodeIds.size === 0 && selectedEdgeIds.size === 0) return;

    set({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: state.nodes.filter((n) => !selectedNodeIds.has(n.id)),
      edges: state.edges.filter(
        (e) =>
          !selectedEdgeIds.has(e.id) &&
          !selectedNodeIds.has(e.source) &&
          !selectedNodeIds.has(e.target),
      ),
      saveStatus: 'unsaved',
    });
  },

  selectAll: () => {
    set((state) => ({
      nodes: state.nodes.map((n) => ({ ...n, selected: true })),
      edges: state.edges.map((e) => ({ ...e, selected: true })),
    }));
  },

  copySelected: () => {
    const state = get();
    const selectedNodes = state.nodes.filter((n) => n.selected);
    const selectedEdges = state.edges.filter((e) => e.selected);
    if (selectedNodes.length === 0 && selectedEdges.length === 0) {
      return { nodes: 0, edges: 0 };
    }

    const idSet = new Set(selectedNodes.map((n) => n.id));
    const edgesToCopy =
      selectedNodes.length > 0
        ? state.edges.filter((e) => idSet.has(e.source) && idSet.has(e.target))
        : selectedEdges;

    set({
      clipboard: {
        nodes: selectedNodes.map((n) => ({
          ...n,
          position: { ...n.position },
          style: n.style ? { ...n.style } : undefined,
          data: { ...n.data },
        })),
        edges: edgesToCopy.map((e) => ({
          ...e,
          data: e.data ? { ...e.data } : undefined,
        })),
      },
    });
    return { nodes: selectedNodes.length, edges: edgesToCopy.length };
  },

  pasteClipboard: () => {
    const state = get();
    if (
      !state.clipboard ||
      (state.clipboard.nodes.length === 0 && state.clipboard.edges.length === 0)
    ) {
      return { nodes: 0, edges: 0 };
    }

    // Paste standalone copied edge(s) if no nodes in clipboard
    if (state.clipboard.nodes.length === 0) {
      const existingNodeIds = new Set(state.nodes.map((n) => n.id));
      const newEdges: Edge<DiagramEdgeData>[] = state.clipboard.edges
        .filter((e) => existingNodeIds.has(e.source) && existingNodeIds.has(e.target))
        .map((e) => {
          const rebuilt = buildFlowEdge({
            id: makeId('edge'),
            source: e.source,
            target: e.target,
            sourceHandle: e.sourceHandle ?? 'right',
            targetHandle: e.targetHandle ?? 'left',
            type: 'architectureEdge',
            data: e.data
              ? { ...e.data }
              : {
                  label: '',
                  payload: '',
                  direction: 'forward',
                  lineStyle: 'solid',
                  routing: 'bezier',
                },
          });
          rebuilt.selected = true;
          return rebuilt;
        });

      if (newEdges.length === 0) return { nodes: 0, edges: 0 };

      set({
        past: [
          ...state.past.slice(-(MAX_HISTORY - 1)),
          cloneSnapshot(state.nodes, state.edges, state.title),
        ],
        future: [],
        nodes: state.nodes.map((n) => ({ ...n, selected: false })),
        edges: [...state.edges.map((e) => ({ ...e, selected: false })), ...newEdges],
        saveStatus: 'unsaved',
      });
      return { nodes: 0, edges: newEdges.length };
    }

    const idMap = new Map<string, string>();
    const newNodes: Node<CanvasNodeData>[] = state.clipboard.nodes.map((n) => {
      const nextId = makeId(
        n.type === 'groupNode'
          ? 'zone'
          : n.type === 'noteNode'
            ? 'note'
            : n.type === 'imageNode'
              ? 'img'
              : 'node',
      );
      idMap.set(n.id, nextId);
      return {
        ...n,
        id: nextId,
        draggable: true,
        style: n.style ? { ...n.style } : undefined,
        position: { x: n.position.x + 48, y: n.position.y + 48 },
        data: { ...n.data, locked: false } as CanvasNodeData,
        selected: true,
      };
    });

    const newEdges: Edge<DiagramEdgeData>[] = state.clipboard.edges
      .map((e) => {
        const nextSource = idMap.get(e.source);
        const nextTarget = idMap.get(e.target);
        if (!nextSource || !nextTarget) return null;
        const rebuilt = buildFlowEdge({
          id: makeId('edge'),
          source: nextSource,
          target: nextTarget,
          sourceHandle: e.sourceHandle ?? 'right',
          targetHandle: e.targetHandle ?? 'left',
          type: 'architectureEdge',
          data: e.data
            ? { ...e.data }
            : {
                label: '',
                payload: '',
                direction: 'forward',
                lineStyle: 'solid',
                routing: 'bezier',
              },
        });
        rebuilt.selected = true;
        return rebuilt;
      })
      .filter((e): e is Edge<DiagramEdgeData> => e !== null);

    set({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: [...state.nodes.map((n) => ({ ...n, selected: false })), ...newNodes],
      edges: [...state.edges.map((e) => ({ ...e, selected: false })), ...newEdges],
      clipboard: {
        nodes: newNodes.map((n) => ({
          ...n,
          position: { ...n.position },
          style: n.style ? { ...n.style } : undefined,
          data: { ...n.data },
        })),
        edges: newEdges,
      },
      saveStatus: 'unsaved',
    });

    return { nodes: newNodes.length, edges: newEdges.length };
  },

  alignSelectedNodes: (alignment) => {
    const state = get();
    const selected = state.nodes.filter((n) => n.selected && !n.data.locked);
    if (selected.length < 2) return;

    const boxes = selected.map((n) => {
      const dims = getNodeDimensions(n);
      return { id: n.id, x: n.position.x, y: n.position.y, ...dims };
    });

    const minX = Math.min(...boxes.map((b) => b.x));
    const maxX = Math.max(...boxes.map((b) => b.x + b.width));
    const centerX = (minX + maxX) / 2;
    const minY = Math.min(...boxes.map((b) => b.y));
    const maxY = Math.max(...boxes.map((b) => b.y + b.height));
    const centerY = (minY + maxY) / 2;

    const boxMap = new Map(boxes.map((b) => [b.id, b]));

    set({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: state.nodes.map((n) => {
        const b = boxMap.get(n.id);
        if (!b) return n;
        let x = n.position.x;
        let y = n.position.y;
        if (alignment === 'left') x = minX;
        if (alignment === 'right') x = maxX - b.width;
        if (alignment === 'center') x = Math.round(centerX - b.width / 2);
        if (alignment === 'top') y = minY;
        if (alignment === 'bottom') y = maxY - b.height;
        if (alignment === 'middle') y = Math.round(centerY - b.height / 2);
        return { ...n, position: { x, y } };
      }),
      saveStatus: 'unsaved',
    });
  },

  distributeSelectedNodes: (axis) => {
    const state = get();
    const selected = state.nodes.filter((n) => n.selected && !n.data.locked);
    if (selected.length < 3) return;

    const boxes = selected.map((n) => {
      const dims = getNodeDimensions(n);
      return { id: n.id, x: n.position.x, y: n.position.y, ...dims };
    });

    const nextPos = new Map<string, { x: number; y: number }>();

    if (axis === 'horizontal') {
      boxes.sort((a, b) => a.x - b.x);
      const first = boxes[0];
      const last = boxes[boxes.length - 1];
      const totalSpan = last.x - first.x;
      const step = totalSpan / (boxes.length - 1);
      boxes.forEach((b, idx) => {
        nextPos.set(b.id, { x: Math.round(first.x + step * idx), y: b.y });
      });
    } else {
      boxes.sort((a, b) => a.y - b.y);
      const first = boxes[0];
      const last = boxes[boxes.length - 1];
      const totalSpan = last.y - first.y;
      const step = totalSpan / (boxes.length - 1);
      boxes.forEach((b, idx) => {
        nextPos.set(b.id, { x: b.x, y: Math.round(first.y + step * idx) });
      });
    }

    set({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: state.nodes.map((n) => {
        const pos = nextPos.get(n.id);
        return pos ? { ...n, position: pos } : n;
      }),
      saveStatus: 'unsaved',
    });
  },

  groupSelectedNodes: () => {
    const state = get();
    const selected = state.nodes.filter((n) => n.selected && n.type !== 'groupNode');
    if (selected.length < 1) return null;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const n of selected) {
      const dims = getNodeDimensions(n);
      minX = Math.min(minX, n.position.x);
      minY = Math.min(minY, n.position.y);
      maxX = Math.max(maxX, n.position.x + dims.width);
      maxY = Math.max(maxY, n.position.y + dims.height);
    }

    const padX = 36;
    const padTop = 52;
    const padBottom = 32;

    return get().addGroupNode(
      { x: Math.round(minX - padX), y: Math.round(minY - padTop) },
      {
        width: Math.round(maxX - minX + padX * 2),
        height: Math.round(maxY - minY + padTop + padBottom),
        label: 'Service Zone',
        subtitle: `${selected.length} components`,
      },
    );
  },

  autoLayout: (direction) => {
    const state = get();
    const layoutNodes = state.nodes.filter((n) => n.type !== 'groupNode' && !n.data.locked);
    if (layoutNodes.length === 0) return;

    const nodeIds = new Set(layoutNodes.map((n) => n.id));
    const adj = new Map<string, string[]>();
    const inDegree = new Map<string, number>();

    for (const n of layoutNodes) {
      adj.set(n.id, []);
      inDegree.set(n.id, 0);
    }

    for (const e of state.edges) {
      if (nodeIds.has(e.source) && nodeIds.has(e.target) && e.source !== e.target) {
        adj.get(e.source)?.push(e.target);
        inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1);
      }
    }

    // Kahn's algorithm with longest-path layering
    const layer = new Map<string, number>();
    const queue: string[] = [];

    for (const n of layoutNodes) {
      if ((inDegree.get(n.id) ?? 0) === 0) {
        queue.push(n.id);
        layer.set(n.id, 0);
      }
    }

    const visited = new Set<string>();
    while (queue.length > 0) {
      const curr = queue.shift()!;
      visited.add(curr);
      const currLayer = layer.get(curr) ?? 0;
      for (const next of adj.get(curr) ?? []) {
        const nextLayer = Math.max(layer.get(next) ?? 0, currLayer + 1);
        layer.set(next, nextLayer);
        const deg = (inDegree.get(next) ?? 1) - 1;
        inDegree.set(next, deg);
        if (deg === 0) {
          queue.push(next);
        }
      }
    }

    // Any nodes in cycles get placed cleanly after visited nodes
    for (const n of layoutNodes) {
      if (!visited.has(n.id)) {
        layer.set(n.id, layer.get(n.id) ?? 0);
      }
    }

    const buckets = new Map<number, Node<CanvasNodeData>[]>();
    for (const n of layoutNodes) {
      const l = layer.get(n.id) ?? 0;
      const list = buckets.get(l) ?? [];
      list.push(n);
      buckets.set(l, list);
    }

    const sortedLayers = Array.from(buckets.keys()).sort((a, b) => a - b);
    const colGap = direction === 'LR' ? 330 : 280;
    const rowGap = direction === 'LR' ? 240 : 240;

    const newPositions = new Map<string, { x: number; y: number }>();

    sortedLayers.forEach((l, layerIdx) => {
      const items = buckets.get(l) ?? [];
      const totalCross = (items.length - 1) * (direction === 'LR' ? rowGap : colGap);
      items.forEach((n, itemIdx) => {
        if (direction === 'LR') {
          newPositions.set(n.id, {
            x: Math.round(40 + layerIdx * colGap),
            y: Math.round(240 - totalCross / 2 + itemIdx * rowGap),
          });
        } else {
          newPositions.set(n.id, {
            x: Math.round(460 - totalCross / 2 + itemIdx * colGap),
            y: Math.round(40 + layerIdx * rowGap),
          });
        }
      });
    });

    set({
      past: [
        ...state.past.slice(-(MAX_HISTORY - 1)),
        cloneSnapshot(state.nodes, state.edges, state.title),
      ],
      future: [],
      nodes: state.nodes.map((n) => {
        const pos = newPositions.get(n.id);
        return pos ? { ...n, position: pos } : n;
      }),
      saveStatus: 'unsaved',
    });
  },

  undo: () => {
    const state = get();
    if (state.past.length === 0) return;
    const previous = state.past[state.past.length - 1];
    const current = cloneSnapshot(state.nodes, state.edges, state.title);
    set({
      nodes: previous.nodes,
      edges: previous.edges,
      title: previous.title,
      past: state.past.slice(0, -1),
      future: [current, ...state.future.slice(0, MAX_HISTORY - 1)],
      saveStatus: 'unsaved',
    });
  },

  redo: () => {
    const state = get();
    if (state.future.length === 0) return;
    const next = state.future[0];
    const current = cloneSnapshot(state.nodes, state.edges, state.title);
    set({
      nodes: next.nodes,
      edges: next.edges,
      title: next.title,
      past: [...state.past.slice(-(MAX_HISTORY - 1)), current],
      future: state.future.slice(1),
      saveStatus: 'unsaved',
    });
  },

  setSaveStatus: (status, error = null) => {
    set({ saveStatus: status, saveError: error });
  },

  toProjectSnapshot: () => {
    const state = get();
    const cleanNodes: DiagramNode[] = state.nodes.map((n) => {
      const rawData = { ...n.data } as Record<string, unknown>;
      delete rawData._showFdeLens;
      const dims = getNodeDimensions(n);
      const validTypes: DiagramNodeType[] = [
        'componentNode',
        'noteNode',
        'imageNode',
        'groupNode',
      ];
      const nodeType: DiagramNodeType = validTypes.includes(n.type as DiagramNodeType)
        ? (n.type as DiagramNodeType)
        : 'componentNode';

      return {
        id: n.id,
        type: nodeType,
        position: { x: Math.round(n.position.x), y: Math.round(n.position.y) },
        width: Math.round(dims.width),
        height: Math.round(dims.height),
        zIndex: n.zIndex,
        data: rawData as CanvasNodeData,
      };
    });

    const cleanEdges: DiagramEdge[] = state.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle ?? 'right',
      targetHandle: e.targetHandle ?? 'left',
      type: 'architectureEdge',
      data: {
        label: e.data?.label ?? '',
        payload: e.data?.payload ?? '',
        direction: e.data?.direction ?? 'forward',
        lineStyle: e.data?.lineStyle ?? 'solid',
        routing: e.data?.routing ?? 'bezier',
        animated: e.data?.animated,
        isOptionalFuture: e.data?.isOptionalFuture,
      },
    }));

    return {
      schemaVersion: PROJECT_SCHEMA_VERSION,
      id: state.projectId,
      title: state.title || 'Untitled Architecture',
      description: state.description || undefined,
      isSample: state.isSample,
      templateId: state.templateId,
      createdAt: state.createdAt,
      updatedAt: new Date().toISOString(),
      visualSettings: { ...state.visualSettings },
      viewport: { ...state.viewport },
      nodes: cleanNodes,
      edges: cleanEdges,
    };
  },
}));
