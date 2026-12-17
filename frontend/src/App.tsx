import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type EdgeTypes,
  type Node,
  type NodeTypes,
  type Viewport,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { AlertTriangle, CheckCircle2, Sparkles, X } from 'lucide-react';
import { CanvasToolbar } from './components/CanvasToolbar';
import { CommandPalette } from './components/CommandPalette';
import { ComponentLibrary } from './components/ComponentLibrary';
import { ContextMenu, type ContextMenuTarget } from './components/ContextMenu';
import { Dashboard } from './components/Dashboard';
import { DetailsInspector } from './components/DetailsInspector';
import { LandingPage } from './components/landing/LandingPage';
import { ArchitectureEdge } from './components/edges/ArchitectureEdge';
import { FdeLegend } from './components/FdeLegend';
import { ConfirmModal, HelpModal } from './components/Modals';
import { ComponentNode } from './components/nodes/ComponentNode';
import { GroupNode } from './components/nodes/GroupNode';
import { ImageNode } from './components/nodes/ImageNode';
import { NoteNode } from './components/nodes/NoteNode';
import { PresentationOverlay } from './components/PresentationOverlay';
import { ProfileSettingsModal } from './components/ProfileSettingsModal';
import { TopBar } from './components/TopBar';
import { CATEGORY_MAP, getCatalogItem } from './data/catalog';
import { createBlankProject } from './data/sampleProject';
import { validateAndParseProject } from './schema/projectSchema';
import { useDiagramStore } from './store/useDiagramStore';
import type {
  ArchitectureTemplate,
  CanvasNodeData,
  CatalogItem,
  DiagramEdge,
  DiagramEdgeData,
  DiagramNode,
  DiagramNodeType,
  RecentMediaItem,
  SystemDesignProject,
} from './types/diagram';
import { exportProjectJson, exportProjectPng, exportProjectSvg } from './utils/exportDiagram';
import {
  clearUserProfile,
  deleteWorkspaceProject,
  loadRecentMedia,
  loadUiTheme,
  loadUserProfile,
  loadWorkspaceProjects,
  saveRecentMedia,
  saveUiTheme,
  saveUserProfile,
  upsertWorkspaceProject,
  type UiThemeId,
  type WorkspaceUser,
} from './utils/storage';

const nodeTypes: NodeTypes = {
  componentNode: ComponentNode,
  noteNode: NoteNode,
  imageNode: ImageNode,
  groupNode: GroupNode,
};

const edgeTypes: EdgeTypes = {
  architectureEdge: ArchitectureEdge,
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function extractImageUrlFromDataTransfer(dt: DataTransfer): string | null {
  const html = dt.getData('text/html');
  if (html) {
    const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (match?.[1] && /^https?:\/\/|^data:image\//i.test(match[1])) {
      return match[1];
    }
  }
  const uriList = dt.getData('text/uri-list') || dt.getData('text/plain');
  if (uriList) {
    const firstLine = uriList
      .split('\n')
      .map((l) => l.trim())
      .find((l) => l && !l.startsWith('#'));
    if (
      firstLine &&
      (/^data:image\//i.test(firstLine) ||
        /^https?:\/\/.+\.(png|jpe?g|gif|webp|svg|avif)(\?.*)?$/i.test(firstLine) ||
        /^https?:\/\/api\.iconify\.design\//i.test(firstLine))
    ) {
      return firstLine;
    }
  }
  return null;
}

interface ToastMessage {
  id: number;
  text: string;
}

const CanvasWorkspace: React.FC = () => {
  const {
    projectId,
    title,
    isSample,
    visualSettings,
    nodes,
    edges,
    interactionMode,
    presentationMode,
    saveStatus,
    saveError,
    past,
    future,
    clipboard,
    loadProject,
    resetToBlank,
    loadSample,
    setTitle,
    updateVisualSettings,
    setViewport,
    setInteractionMode,
    setPresentationMode,
    onNodesChange,
    onEdgesChange,
    onConnect,
    recordDragStart,
    addComponentNode,
    addWebIconNode,
    addImageNode,
    addGroupNode,
    addNoteNode,
    updateNodeData,
    updateEdgeData,
    reverseEdge,
    duplicateNode,
    duplicateEdge,
    duplicateSelected,
    toggleNodeLock,
    bringToFront,
    sendToBack,
    deleteSelected,
    selectAll,
    copySelected,
    pasteClipboard,
    alignSelectedNodes,
    distributeSelectedNodes,
    groupSelectedNodes,
    autoLayout,
    undo,
    redo,
    setSaveStatus,
    toProjectSnapshot,
  } = useDiagramStore();

  const { fitView, zoomIn, zoomOut, setViewport: applyFlowViewport, screenToFlowPosition } =
    useReactFlow();

  const canvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addOffsetRef = useRef(0);

  const [view, setView] = useState<'landing' | 'dashboard' | 'editor'>('landing');
  const [currentUser, setCurrentUser] = useState<WorkspaceUser | null>(() => loadUserProfile());
  const [uiTheme, setUiTheme] = useState<UiThemeId>(() => loadUiTheme());
  const [settingsModal, setSettingsModal] = useState<{
    open: boolean;
    tab: 'profile' | 'settings';
  }>({ open: false, tab: 'settings' });
  const [workspaceProjects, setWorkspaceProjects] = useState<SystemDesignProject[]>([]);
  const [hasOpenedEditorOnce, setHasOpenedEditorOnce] = useState(false);
  const [recentMedia, setRecentMedia] = useState<RecentMediaItem[]>([]);

  const [zoomPercent, setZoomPercent] = useState(100);
  const [isDragOver, setIsDragOver] = useState(false);
  const [dragHint, setDragHint] = useState('Drop component, icon, or image onto canvas');
  const [spacePressed, setSpacePressed] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuTarget | null>(null);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'new' | 'deleteProject' | null>(null);
  const [pendingDeleteProjectId, setPendingDeleteProjectId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 2600);
  }, []);

  const recordRecentMedia = useCallback((kind: 'icon' | 'image', label: string, url: string) => {
    if (!url || url.length > 250000) return;
    setRecentMedia((prev) => {
      const deduped = prev.filter((m) => m.url !== url);
      const next: RecentMediaItem[] = [
        {
          id: `media-${Date.now().toString(36)}`,
          kind,
          label: label || (kind === 'icon' ? 'Web Icon' : 'Image'),
          url,
          addedAt: new Date().toISOString(),
        },
        ...deduped,
      ].slice(0, 30);
      saveRecentMedia(next);
      return next;
    });
  }, []);

  // Apply active UI theme token attribute to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-ui-theme', uiTheme);
    saveUiTheme(uiTheme);
  }, [uiTheme]);

  // Load workspace projects & recent media on mount
  useEffect(() => {
    const { projects, activeProjectId, error } = loadWorkspaceProjects();
    setWorkspaceProjects(projects);
    setRecentMedia(loadRecentMedia());
    if (error) {
      setBannerError(error);
    }
    if (projects.length > 0) {
      const active = projects.find((p) => p.id === activeProjectId) ?? projects[0];
      loadProject(active, false);
      setSaveStatus('saved');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced autosave to multi-project workspace storage when editing
  useEffect(() => {
    if (view !== 'editor' || saveStatus !== 'unsaved') return;
    const timer = window.setTimeout(() => {
      setSaveStatus('saving');
      const snapshot = toProjectSnapshot();
      const result = upsertWorkspaceProject(snapshot);
      if (result.ok) {
        setWorkspaceProjects(result.projects);
        setSaveStatus('saved');
      } else {
        setSaveStatus('error', result.error);
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [view, nodes, edges, title, visualSettings, saveStatus, setSaveStatus, toProjectSnapshot]);

  // Fit diagram when entering presentation mode
  useEffect(() => {
    if (presentationMode) {
      setLeftDrawerOpen(false);
      setRightDrawerOpen(false);
      setContextMenu(null);
      const timer = window.setTimeout(() => {
        fitView({ padding: 0.1, duration: 220 });
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [presentationMode, fitView]);

  const effectiveFdeLens = presentationMode
    ? visualSettings.fdeLensEnabled && visualSettings.showFdeInPresentation
    : visualSettings.fdeLensEnabled;

  const renderedNodes = useMemo(
    () =>
      nodes.map((node) =>
        node.type === 'componentNode'
          ? {
              ...node,
              data: {
                ...node.data,
                _showFdeLens: effectiveFdeLens,
              },
            }
          : node,
      ),
    [nodes, effectiveFdeLens],
  );

  // Selection derivation for inspector
  const selectedNodes = useMemo(() => nodes.filter((n) => n.selected), [nodes]);
  const selectedEdges = useMemo(() => edges.filter((e) => e.selected), [edges]);

  const selectedNode: DiagramNode | null = useMemo(() => {
    if (selectedNodes.length !== 1 || selectedEdges.length > 0) return null;
    const n = selectedNodes[0];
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
      position: n.position,
      data: n.data,
    };
  }, [selectedNodes, selectedEdges]);

  const selectedEdge: DiagramEdge | null = useMemo(() => {
    if (selectedEdges.length !== 1 || selectedNodes.length > 0) return null;
    const e = selectedEdges[0];
    return {
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle,
      targetHandle: e.targetHandle,
      type: 'architectureEdge',
      data: e.data ?? {
        label: '',
        payload: '',
        direction: 'forward',
        lineStyle: 'solid',
        routing: 'bezier',
      },
    };
  }, [selectedEdges, selectedNodes]);

  const multiSelectCount = selectedNodes.length + selectedEdges.length;

  // Persist current project before switching to Dashboard
  const handleGoDashboard = useCallback(() => {
    if (view === 'editor') {
      const snapshot = toProjectSnapshot();
      const res = upsertWorkspaceProject(snapshot);
      if (res.ok) {
        setWorkspaceProjects(res.projects);
        setSaveStatus('saved');
      }
    }
    setPresentationMode(false);
    setContextMenu(null);
    setView('dashboard');
  }, [view, toProjectSnapshot, setSaveStatus, setPresentationMode]);

  const openProjectInEditor = useCallback(
    (project: SystemDesignProject, saveImmediately = false) => {
      loadProject(project, false);
      setHasOpenedEditorOnce(true);
      setView('editor');
      setBannerError(null);
      if (saveImmediately) {
        const res = upsertWorkspaceProject(project);
        if (res.ok) {
          setWorkspaceProjects(res.projects);
          setSaveStatus('saved');
        }
      } else {
        setSaveStatus('saved');
      }
      window.setTimeout(() => {
        fitView({ padding: 0.14, duration: 240 });
      }, 80);
    },
    [loadProject, setSaveStatus, fitView],
  );

  const handleCreateBlank = useCallback(() => {
    const blank = createBlankProject();
    openProjectInEditor(blank, true);
    showToast('Created new blank canvas');
  }, [openProjectInEditor, showToast]);

  const handleCreateFromTemplate = useCallback(
    (template: ArchitectureTemplate) => {
      const proj = template.createProject();
      openProjectInEditor(proj, true);
      showToast(`Loaded "${template.name}" template`);
    },
    [openProjectInEditor, showToast],
  );

  const handleDuplicateWorkspaceProject = useCallback(
    (project: SystemDesignProject) => {
      const now = new Date().toISOString();
      const copy: SystemDesignProject = {
        ...project,
        id: `proj-${Date.now().toString(36)}`,
        title: `${project.title} (Copy)`,
        createdAt: now,
        updatedAt: now,
      };
      const res = upsertWorkspaceProject(copy);
      if (res.ok) {
        setWorkspaceProjects(res.projects);
        showToast(`Duplicated "${project.title}"`);
      }
    },
    [showToast],
  );

  const handleRequestDeleteProject = useCallback((id: string) => {
    setPendingDeleteProjectId(id);
    setConfirmAction('deleteProject');
  }, []);

  // Compute visible viewport center for click-to-add
  const getCenterFlowPosition = useCallback(() => {
    const rect = canvasRef.current?.getBoundingClientRect();
    const offset = (addOffsetRef.current % 5) * 26;
    addOffsetRef.current += 1;
    if (!rect) return { x: 240 + offset, y: 180 + offset };
    const center = screenToFlowPosition({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    return {
      x: Math.round(center.x - 100 + offset),
      y: Math.round(center.y - 50 + offset),
    };
  }, [screenToFlowPosition]);

  const handleClickAddComponent = useCallback(
    (item: CatalogItem) => {
      addComponentNode(item, getCenterFlowPosition());
      setLeftDrawerOpen(false);
    },
    [addComponentNode, getCenterFlowPosition],
  );

  const handleClickAddWebIcon = useCallback(
    (label: string, url: string, tech?: string) => {
      addWebIconNode(label, url, getCenterFlowPosition(), tech);
      recordRecentMedia('icon', label, url);
      setLeftDrawerOpen(false);
      showToast(`Added "${label}" icon`);
    },
    [addWebIconNode, getCenterFlowPosition, recordRecentMedia, showToast],
  );

  const handleClickAddImage = useCallback(
    (src: string, caption?: string, sourceUrl?: string) => {
      addImageNode(src, getCenterFlowPosition(), caption, sourceUrl);
      recordRecentMedia('image', caption || 'Web Image', src);
      setLeftDrawerOpen(false);
      showToast('Added image to canvas');
    },
    [addImageNode, getCenterFlowPosition, recordRecentMedia, showToast],
  );

  const handleAddNote = useCallback(() => {
    addNoteNode(getCenterFlowPosition());
    setLeftDrawerOpen(false);
  }, [addNoteNode, getCenterFlowPosition]);

  const handleAddGroup = useCallback(() => {
    addGroupNode(getCenterFlowPosition());
    setLeftDrawerOpen(false);
  }, [addGroupNode, getCenterFlowPosition]);

  const handleAutoLayout = useCallback(
    (dir: 'LR' | 'TB' = 'LR') => {
      autoLayout(dir);
      window.setTimeout(() => fitView({ padding: 0.14, duration: 260 }), 40);
      showToast(`Auto-layout (${dir === 'LR' ? 'Left → Right' : 'Top → Bottom'}) applied`);
    },
    [autoLayout, fitView, showToast],
  );

  // Import JSON helper (shared by file picker & drag-drop)
  const importJsonFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        let parsed: unknown;
        try {
          parsed = JSON.parse(text);
        } catch {
          setBannerError('Import failed: selected file is not valid JSON.');
          return;
        }
        const validation = validateAndParseProject(parsed);
        if (!validation.ok) {
          setBannerError(`Import failed: ${validation.error}`);
          return;
        }
        setBannerError(null);
        openProjectInEditor(validation.project, true);
        showToast(`Imported "${validation.project.title}"`);
      } catch {
        setBannerError('Import failed: could not read the selected file.');
      }
    },
    [openProjectInEditor, showToast],
  );

  const handleImportFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (file) void importJsonFile(file);
    },
    [importJsonFile],
  );

  // Universal Drag & Drop onto Canvas (Components, Web Icons, Web Images, Local Files, JSON)
  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    const types = Array.from(e.dataTransfer.types);
    const supported =
      types.includes('application/x-sdc-component') ||
      types.includes('application/x-sdc-web-icon') ||
      types.includes('application/x-sdc-image') ||
      types.includes('Files') ||
      types.includes('text/uri-list') ||
      types.includes('text/html');
    if (!supported) return;

    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';

    if (types.includes('application/x-sdc-web-icon')) {
      setDragHint('Drop web icon onto canvas');
    } else if (types.includes('application/x-sdc-image') || types.includes('Files')) {
      setDragHint('Drop image or .sdc.json file onto canvas');
    } else if (types.includes('application/x-sdc-component')) {
      setDragHint('Drop component onto canvas');
    } else {
      setDragHint('Drop web image directly onto canvas');
    }
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as globalThis.Node | null)) return;
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);

      const dropPos = screenToFlowPosition({ x: e.clientX, y: e.clientY });

      // 1. Built-in Catalog Component
      const catalogType = e.dataTransfer.getData('application/x-sdc-component');
      if (catalogType) {
        const item = getCatalogItem(catalogType);
        if (item) {
          addComponentNode(item, {
            x: Math.round(dropPos.x - 92),
            y: Math.round(dropPos.y - 54),
          });
        }
        return;
      }

      // 2. Web Icon dragged from Library
      const webIconRaw = e.dataTransfer.getData('application/x-sdc-web-icon');
      if (webIconRaw) {
        try {
          const parsed = JSON.parse(webIconRaw) as { label: string; url: string; tech?: string };
          if (parsed.url) {
            addWebIconNode(
              parsed.label || 'Service',
              parsed.url,
              { x: Math.round(dropPos.x - 92), y: Math.round(dropPos.y - 54) },
              parsed.tech,
            );
            recordRecentMedia('icon', parsed.label || 'Web Icon', parsed.url);
            showToast(`Dropped "${parsed.label}" icon`);
          }
        } catch {
          // Ignore malformed payload
        }
        return;
      }

      // 3. Image dragged from Library
      const imgRaw = e.dataTransfer.getData('application/x-sdc-image');
      if (imgRaw) {
        try {
          const parsed = JSON.parse(imgRaw) as { src: string; caption?: string };
          if (parsed.src) {
            addImageNode(
              parsed.src,
              { x: Math.round(dropPos.x - 120), y: Math.round(dropPos.y - 85) },
              parsed.caption,
              parsed.src,
            );
            recordRecentMedia('image', parsed.caption || 'Web Image', parsed.src);
            showToast('Dropped image onto canvas');
          }
        } catch {
          // Ignore malformed payload
        }
        return;
      }

      // 4. Local files dragged from OS (images or .sdc.json)
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        const files = Array.from(e.dataTransfer.files);
        const jsonFile = files.find((f) => f.name.toLowerCase().endsWith('.json'));
        if (jsonFile) {
          void importJsonFile(jsonFile);
          return;
        }
        const imageFiles = files.filter((f) => f.type.startsWith('image/'));
        imageFiles.forEach((file, idx) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              const caption = file.name.replace(/\.[^.]+$/, '');
              addImageNode(
                reader.result,
                {
                  x: Math.round(dropPos.x - 120 + idx * 36),
                  y: Math.round(dropPos.y - 85 + idx * 36),
                },
                caption,
              );
              showToast(`Dropped "${file.name}"`);
            }
          };
          reader.readAsDataURL(file);
        });
        return;
      }

      // 5. Direct image dragged from another browser tab / website!
      const externalUrl = extractImageUrlFromDataTransfer(e.dataTransfer);
      if (externalUrl) {
        addImageNode(
          externalUrl,
          { x: Math.round(dropPos.x - 120), y: Math.round(dropPos.y - 85) },
          '',
          externalUrl,
        );
        recordRecentMedia('image', 'Web Image', externalUrl);
        showToast('Dropped web image onto canvas');
      }
    },
    [
      screenToFlowPosition,
      addComponentNode,
      addWebIconNode,
      addImageNode,
      recordRecentMedia,
      importJsonFile,
      showToast,
    ],
  );

  // Paste images or image URLs from clipboard (Ctrl+V)
  useEffect(() => {
    if (view !== 'editor') return;
    const onPaste = (e: ClipboardEvent) => {
      if (isEditableTarget(e.target) || presentationMode) return;
      const items = e.clipboardData?.items;
      if (items) {
        for (const item of Array.from(items)) {
          if (item.type.startsWith('image/')) {
            e.preventDefault();
            const file = item.getAsFile();
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                addImageNode(reader.result, getCenterFlowPosition(), 'Pasted Image');
                showToast('Pasted image from clipboard');
              }
            };
            reader.readAsDataURL(file);
            return;
          }
        }
      }

      const text = e.clipboardData?.getData('text/plain')?.trim();
      if (
        text &&
        (/^https?:\/\/.+\.(png|jpe?g|gif|webp|svg|avif)(\?.*)?$/i.test(text) ||
          /^https?:\/\/api\.iconify\.design\//i.test(text))
      ) {
        e.preventDefault();
        addImageNode(text, getCenterFlowPosition(), '', text);
        recordRecentMedia('image', 'Pasted Web Image', text);
        showToast('Pasted web image URL');
        return;
      }

      // Otherwise paste internal canvas nodes/edges
      const pasted = pasteClipboard();
      if (pasted.nodes > 0 || pasted.edges > 0) {
        e.preventDefault();
        const parts: string[] = [];
        if (pasted.nodes > 0) parts.push(`${pasted.nodes} node${pasted.nodes === 1 ? '' : 's'}`);
        if (pasted.edges > 0) parts.push(`${pasted.edges} line${pasted.edges === 1 ? '' : 's'}`);
        showToast(`Pasted ${parts.join(' & ')}`);
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [
    view,
    presentationMode,
    addImageNode,
    getCenterFlowPosition,
    recordRecentMedia,
    pasteClipboard,
    showToast,
  ]);

  const handleResetView = useCallback(() => {
    applyFlowViewport({ x: 0, y: 0, zoom: 1 }, { duration: 200 });
    setZoomPercent(100);
  }, [applyFlowViewport]);

  const handleFitView = useCallback(() => {
    fitView({ padding: 0.14, duration: 220 });
  }, [fitView]);

  const handleMoveEnd = useCallback(
    (_event: unknown, viewport: Viewport) => {
      setZoomPercent(Math.round(viewport.zoom * 100));
      setViewport({ x: viewport.x, y: viewport.y, zoom: viewport.zoom });
    },
    [setViewport],
  );

  // Exports
  const handleExportJson = useCallback(() => {
    exportProjectJson(toProjectSnapshot());
    showToast('Exported portable .sdc.json');
  }, [toProjectSnapshot, showToast]);

  const handleExportSvg = useCallback(
    (background: 'dark' | 'transparent') => {
      exportProjectSvg(toProjectSnapshot(), {
        background,
        includeFdeLens: visualSettings.showFdeInExport,
      });
      showToast(`Exported SVG (${background})`);
    },
    [toProjectSnapshot, visualSettings.showFdeInExport, showToast],
  );

  const handleExportPng = useCallback(
    async (background: 'dark' | 'transparent') => {
      try {
        await exportProjectPng(toProjectSnapshot(), {
          background,
          includeFdeLens: visualSettings.showFdeInExport,
          scale: 2,
        });
        showToast(`Exported 2x PNG (${background})`);
      } catch (err) {
        setBannerError(
          err instanceof Error ? `PNG export failed: ${err.message}` : 'PNG export failed.',
        );
      }
    },
    [toProjectSnapshot, visualSettings.showFdeInExport, showToast],
  );

  const handleNewRequest = useCallback(() => {
    if (nodes.length > 0) {
      setConfirmAction('new');
    } else {
      resetToBlank();
    }
  }, [nodes.length, resetToBlank]);

  const handleConfirmAction = useCallback(() => {
    if (confirmAction === 'new') {
      resetToBlank();
      showToast('Created blank diagram');
    } else if (confirmAction === 'deleteProject' && pendingDeleteProjectId) {
      const res = deleteWorkspaceProject(pendingDeleteProjectId);
      if (res.ok) {
        setWorkspaceProjects(res.projects);
        showToast('Diagram deleted');
      }
      setPendingDeleteProjectId(null);
    }
    setConfirmAction(null);
  }, [confirmAction, pendingDeleteProjectId, resetToBlank, showToast]);

  // Right-click Context Menus
  const handlePaneContextMenu = useCallback(
    (e: React.MouseEvent | MouseEvent) => {
      if (presentationMode) return;
      e.preventDefault();
      const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      setContextMenu({
        kind: 'pane',
        clientX: e.clientX,
        clientY: e.clientY,
        flowPos: { x: Math.round(flowPos.x), y: Math.round(flowPos.y) },
      });
    },
    [presentationMode, screenToFlowPosition],
  );

  const handleNodeContextMenu = useCallback(
    (e: React.MouseEvent, node: Node<CanvasNodeData>) => {
      if (presentationMode) return;
      e.preventDefault();
      setContextMenu({
        kind: 'node',
        clientX: e.clientX,
        clientY: e.clientY,
        nodeId: node.id,
        locked: Boolean(node.data.locked),
      });
    },
    [presentationMode],
  );

  const handleEdgeContextMenu = useCallback(
    (e: React.MouseEvent, edge: Edge<DiagramEdgeData>) => {
      if (presentationMode) return;
      e.preventDefault();
      setContextMenu({
        kind: 'edge',
        clientX: e.clientX,
        clientY: e.clientY,
        edgeId: edge.id,
        animated: edge.data?.animated !== false,
      });
    },
    [presentationMode],
  );

  const handleCopySelection = useCallback(() => {
    const res = copySelected();
    if (res.nodes > 0 || res.edges > 0) {
      const parts: string[] = [];
      if (res.nodes > 0) parts.push(`${res.nodes} node${res.nodes === 1 ? '' : 's'}`);
      if (res.edges > 0) parts.push(`${res.edges} line${res.edges === 1 ? '' : 's'}`);
      showToast(`Copied ${parts.join(' & ')}`);
    }
  }, [copySelected, showToast]);

  const handleDuplicateSelection = useCallback(() => {
    const res = duplicateSelected();
    if (res.nodes > 0 || res.edges > 0) {
      const parts: string[] = [];
      if (res.nodes > 0) parts.push(`${res.nodes} node${res.nodes === 1 ? '' : 's'}`);
      if (res.edges > 0) parts.push(`${res.edges} line${res.edges === 1 ? '' : 's'}`);
      showToast(`Duplicated ${parts.join(' & ')}`);
    }
  }, [duplicateSelected, showToast]);

  const handlePasteSelection = useCallback(() => {
    const res = pasteClipboard();
    if (res.nodes > 0 || res.edges > 0) {
      const parts: string[] = [];
      if (res.nodes > 0) parts.push(`${res.nodes} node${res.nodes === 1 ? '' : 's'}`);
      if (res.edges > 0) parts.push(`${res.edges} line${res.edges === 1 ? '' : 's'}`);
      showToast(`Pasted ${parts.join(' & ')}`);
    }
  }, [pasteClipboard, showToast]);

  // Global keyboard shortcuts & Space-drag pan
  useEffect(() => {
    if (view !== 'editor') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
        return;
      }

      if (isEditableTarget(e.target)) return;

      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        setSpacePressed(true);
        return;
      }

      if (e.key === 'Escape') {
        if (presentationMode) setPresentationMode(false);
        setHelpOpen(false);
        setCmdOpen(false);
        setContextMenu(null);
        setConfirmAction(null);
        return;
      }

      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }
      if (
        (mod && e.key.toLowerCase() === 'y') ||
        (mod && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        e.preventDefault();
        redo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleDuplicateSelection();
        return;
      }
      if (mod && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        selectAll();
        return;
      }
      if (mod && e.key.toLowerCase() === 'c') {
        handleCopySelection();
        return;
      }

      if (mod || e.altKey) return;

      switch (e.key.toLowerCase()) {
        case 'v':
          setInteractionMode('select');
          break;
        case 'h':
          setInteractionMode('pan');
          break;
        case 'f':
          e.preventDefault();
          handleFitView();
          break;
        case '0':
          e.preventDefault();
          handleResetView();
          break;
        case '+':
        case '=':
          e.preventDefault();
          zoomIn({ duration: 150 });
          break;
        case '-':
          e.preventDefault();
          zoomOut({ duration: 150 });
          break;
        case 'l':
          updateVisualSettings({ fdeLensEnabled: !visualSettings.fdeLensEnabled });
          break;
        case 'p':
          setPresentationMode(!presentationMode);
          break;
        case 'delete':
        case 'backspace':
          if (!presentationMode) {
            e.preventDefault();
            deleteSelected();
          }
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    view,
    presentationMode,
    setPresentationMode,
    undo,
    redo,
    handleDuplicateSelection,
    selectAll,
    handleCopySelection,
    setInteractionMode,
    handleFitView,
    handleResetView,
    zoomIn,
    zoomOut,
    updateVisualSettings,
    visualSettings.fdeLensEnabled,
    deleteSelected,
    showToast,
  ]);

  const isPanActive = interactionMode === 'pan' || spacePressed || presentationMode;
  const activeCanvasTheme = visualSettings.canvasTheme ?? 'dark';
  const activeBgPattern =
    visualSettings.backgroundPattern ?? (visualSettings.showGrid ? 'dots' : 'none');

  const bgGridColor =
    activeCanvasTheme === 'light'
      ? activeBgPattern === 'lines'
        ? 'rgba(15, 23, 42, 0.08)'
        : 'rgba(15, 23, 42, 0.22)'
      : activeCanvasTheme === 'blueprint'
        ? activeBgPattern === 'lines'
          ? 'rgba(56, 189, 248, 0.14)'
          : 'rgba(56, 189, 248, 0.28)'
        : activeBgPattern === 'lines'
          ? 'rgba(255, 255, 255, 0.055)'
          : 'rgba(255, 255, 255, 0.12)';

  return (
    <div
      className={`app-shell style-${visualSettings.style} canvas-theme-${activeCanvasTheme} ${
        presentationMode ? 'presentation-mode' : ''
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={handleImportFileInput}
        aria-hidden="true"
      />

      {view === 'landing' ? (
        <LandingPage
          currentUser={currentUser}
          onSignUpComplete={(user) => {
            saveUserProfile(user);
            setCurrentUser(user);
            setView('dashboard');
            showToast(`Welcome, ${user.name}! Your workspace is ready.`);
          }}
          onGoToDashboard={() => setView('dashboard')}
        />
      ) : view === 'dashboard' ? (
        <Dashboard
          projects={workspaceProjects}
          activeProjectId={hasOpenedEditorOnce ? projectId : null}
          currentUser={currentUser}
          onOpenProject={(p) => openProjectInEditor(p, false)}
          onCreateBlank={handleCreateBlank}
          onCreateFromTemplate={handleCreateFromTemplate}
          onDuplicateProject={handleDuplicateWorkspaceProject}
          onDeleteProject={handleRequestDeleteProject}
          onExportProject={(p) => {
            exportProjectJson(p);
            showToast(`Exported "${p.title}"`);
          }}
          onImportClick={() => fileInputRef.current?.click()}
          onImportFileDrop={(file) => void importJsonFile(file)}
          onGoLanding={() => setView('landing')}
          onOpenSettings={(tab) => setSettingsModal({ open: true, tab })}
          onSignOut={() => {
            clearUserProfile();
            setCurrentUser(null);
            setView('landing');
            showToast('Signed out');
          }}
          onBackToActive={
            hasOpenedEditorOnce
              ? () => {
                  setView('editor');
                  window.setTimeout(() => fitView({ padding: 0.14, duration: 220 }), 60);
                }
              : undefined
          }
        />
      ) : (
        <>
          {!presentationMode && (
            <TopBar
              title={title}
              saveStatus={saveStatus}
              saveError={saveError}
              visualStyle={visualSettings.style}
              fdeLensEnabled={visualSettings.fdeLensEnabled}
              showFdeInExport={visualSettings.showFdeInExport}
              onTitleChange={setTitle}
              onVisualStyleChange={(style) => updateVisualSettings({ style })}
              onToggleFdeLens={() =>
                updateVisualSettings({ fdeLensEnabled: !visualSettings.fdeLensEnabled })
              }
              onToggleFdeInExport={() =>
                updateVisualSettings({ showFdeInExport: !visualSettings.showFdeInExport })
              }
              onGoDashboard={handleGoDashboard}
              onOpenCommandPalette={() => setCmdOpen(true)}
              onNewDiagram={handleNewRequest}
              onImportClick={() => fileInputRef.current?.click()}
              onExportJson={handleExportJson}
              onExportSvg={handleExportSvg}
              onExportPng={handleExportPng}
              onEnterPresentation={() => setPresentationMode(true)}
              onOpenHelp={() => setHelpOpen(true)}
              onToggleLeftDrawer={() => {
                setLeftDrawerOpen((v) => !v);
                setRightDrawerOpen(false);
              }}
              onToggleRightDrawer={() => {
                setRightDrawerOpen((v) => !v);
                setLeftDrawerOpen(false);
              }}
            />
          )}

          {!presentationMode && (
            <div className="mobile-banner" role="note">
              <span>
                Desktop screen recommended for full diagram editing. Use panel buttons to toggle
                library &amp; inspector.
              </span>
            </div>
          )}

          <div className="app-workspace">
            {!presentationMode && (
              <ComponentLibrary
                isOpen={leftDrawerOpen}
                recentMedia={recentMedia}
                onCloseDrawer={() => setLeftDrawerOpen(false)}
                onAddComponent={handleClickAddComponent}
                onAddWebIcon={handleClickAddWebIcon}
                onAddImage={handleClickAddImage}
                onAddNote={handleAddNote}
                onAddGroup={handleAddGroup}
              />
            )}

            <main
              ref={canvasRef}
              className={`canvas-stage ${isDragOver ? 'drag-over' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => setContextMenu(null)}
              aria-label="System architecture canvas"
            >
              {bannerError && (
                <div className="status-banner" role="alert">
                  <AlertTriangle size={16} aria-hidden="true" />
                  <span style={{ flex: 1 }}>{bannerError}</span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon btn-sm"
                    onClick={() => setBannerError(null)}
                    aria-label="Dismiss error"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>
              )}

              {isDragOver && <div className="drop-indicator-pill">{dragHint}</div>}

              {!presentationMode && isSample && nodes.length > 0 && (
                <div className="sample-notice-pill" role="note">
                  <Sparkles size={13} aria-hidden="true" />
                  <span>
                    Learning prototype — synthetic example data only (no live inbox or production
                    claims)
                  </span>
                </div>
              )}

              {nodes.length === 0 && !presentationMode && (
                <div className="empty-canvas-card">
                  <h2>Start designing your system</h2>
                  <p>
                    Drag components, web icons, or images straight onto this canvas — or browse
                    prebuilt architecture templates from the Dashboard.
                  </p>
                  <div className="empty-canvas-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleGoDashboard}
                    >
                      <Sparkles size={14} aria-hidden="true" />
                      <span>Browse Templates</span>
                    </button>
                    <button type="button" className="btn" onClick={handleAddGroup}>
                      Add Zone Frame
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        loadSample();
                        window.setTimeout(() => fitView({ padding: 0.14, duration: 220 }), 60);
                      }}
                    >
                      Load FDE Sample
                    </button>
                  </div>
                </div>
              )}

              <ReactFlow
                nodes={renderedNodes}
                edges={edges}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onNodeDragStart={recordDragStart}
                onMoveEnd={handleMoveEnd}
                onPaneContextMenu={handlePaneContextMenu}
                onNodeContextMenu={handleNodeContextMenu}
                onEdgeContextMenu={handleEdgeContextMenu}
                connectionMode={ConnectionMode.Loose}
                nodesDraggable={!presentationMode}
                nodesConnectable={!presentationMode}
                elementsSelectable={!presentationMode}
                panOnDrag={isPanActive ? true : [1, 2]}
                selectionOnDrag={!isPanActive}
                panOnScroll={false}
                zoomOnScroll
                minZoom={0.2}
                maxZoom={2.2}
                snapToGrid
                snapGrid={[12, 12]}
                deleteKeyCode={null}
                proOptions={{ hideAttribution: true }}
              >
                {activeBgPattern !== 'none' && (
                  <Background
                    variant={
                      activeBgPattern === 'lines'
                        ? BackgroundVariant.Lines
                        : activeBgPattern === 'cross'
                          ? BackgroundVariant.Cross
                          : BackgroundVariant.Dots
                    }
                    gap={activeBgPattern === 'lines' ? 28 : 24}
                    size={activeBgPattern === 'cross' ? 4 : activeBgPattern === 'lines' ? 1 : 1.3}
                    color={bgGridColor}
                  />
                )}
                {!presentationMode && visualSettings.showMinimap && (
                  <MiniMap
                    nodeColor={(n) => {
                      const d = n.data as {
                        kind?: string;
                        category?: string;
                        categoryOverride?: string;
                        accentOverride?: string;
                        accent?: string;
                      };
                      if (d?.kind === 'group') return 'rgba(148, 163, 184, 0.14)';
                      if (d?.kind === 'note') return '#f59e0b';
                      if (d?.kind === 'image') return '#a78bfa';
                      if (d?.accentOverride) return d.accentOverride;
                      const cat = (d?.categoryOverride || d?.category) as
                        | keyof typeof CATEGORY_MAP
                        | undefined;
                      return (cat && CATEGORY_MAP[cat]?.accent) || '#38bdf8';
                    }}
                    maskColor="rgba(17, 18, 22, 0.78)"
                    pannable
                    zoomable
                  />
                )}
              </ReactFlow>

              <FdeLegend visible={effectiveFdeLens} />

              {presentationMode ? (
                <PresentationOverlay
                  title={title}
                  fdeLensEnabled={effectiveFdeLens}
                  onToggleFdeLens={() =>
                    updateVisualSettings({
                      fdeLensEnabled: !effectiveFdeLens,
                      showFdeInPresentation: !effectiveFdeLens,
                    })
                  }
                  onFitView={handleFitView}
                  onExit={() => setPresentationMode(false)}
                />
              ) : (
                <CanvasToolbar
                  interactionMode={isPanActive && spacePressed ? 'pan' : interactionMode}
                  zoomPercent={zoomPercent}
                  canUndo={past.length > 0}
                  canRedo={future.length > 0}
                  hasSelection={multiSelectCount > 0}
                  showMinimap={visualSettings.showMinimap}
                  canvasTheme={activeCanvasTheme}
                  backgroundPattern={activeBgPattern}
                  onSetMode={setInteractionMode}
                  onZoomIn={() => zoomIn({ duration: 160 })}
                  onZoomOut={() => zoomOut({ duration: 160 })}
                  onFitView={handleFitView}
                  onResetView={handleResetView}
                  onUndo={undo}
                  onRedo={redo}
                  onCopySelected={handleCopySelection}
                  onDuplicateSelected={handleDuplicateSelection}
                  onAddNote={handleAddNote}
                  onAddGroup={handleAddGroup}
                  onAutoLayout={() => handleAutoLayout('LR')}
                  onToggleMinimap={() =>
                    updateVisualSettings({ showMinimap: !visualSettings.showMinimap })
                  }
                  onCanvasThemeChange={(canvasTheme) => {
                    updateVisualSettings({ canvasTheme });
                    showToast(`Canvas theme: ${canvasTheme}`);
                  }}
                  onBackgroundPatternChange={(backgroundPattern) => {
                    updateVisualSettings({
                      backgroundPattern,
                      showGrid: backgroundPattern !== 'none',
                    });
                  }}
                />
              )}
            </main>

            {!presentationMode && (
              <DetailsInspector
                isOpen={rightDrawerOpen}
                selectedNode={selectedNode}
                selectedEdge={selectedEdge}
                multiSelectCount={multiSelectCount}
                selectedNodeCount={selectedNodes.length}
                onCloseDrawer={() => setRightDrawerOpen(false)}
                onUpdateNodeData={updateNodeData}
                onUpdateEdgeData={updateEdgeData}
                onReverseEdge={(id) => {
                  reverseEdge(id);
                  showToast('Reversed flow direction');
                }}
                onDuplicateNode={duplicateNode}
                onDuplicateEdge={(id) => {
                  duplicateEdge(id);
                  showToast('Duplicated connection');
                }}
                onDuplicateSelected={handleDuplicateSelection}
                onCopySelected={handleCopySelection}
                onDeleteSelected={deleteSelected}
                onAlignNodes={(a) => {
                  alignSelectedNodes(a);
                  showToast(`Aligned ${a}`);
                }}
                onDistributeNodes={(axis) => {
                  distributeSelectedNodes(axis);
                  showToast(`Distributed ${axis}ly`);
                }}
                onGroupSelected={() => {
                  const id = groupSelectedNodes();
                  if (id) showToast('Wrapped selection in Zone frame');
                }}
              />
            )}
          </div>
        </>
      )}

      <ContextMenu
        target={contextMenu}
        hasClipboard={Boolean(
          clipboard && (clipboard.nodes.length > 0 || clipboard.edges.length > 0),
        )}
        multiSelectCount={multiSelectCount}
        onClose={() => setContextMenu(null)}
        onAddNoteAt={(pos) => addNoteNode(pos)}
        onAddGroupAt={(pos) => addGroupNode(pos)}
        onAutoLayout={handleAutoLayout}
        onFitView={handleFitView}
        onSelectAll={selectAll}
        onCopySelected={handleCopySelection}
        onPasteClipboard={handlePasteSelection}
        onDuplicateNode={duplicateNode}
        onDuplicateEdge={(id) => {
          duplicateEdge(id);
          showToast('Duplicated connection');
        }}
        onDuplicateSelected={handleDuplicateSelection}
        onToggleLock={(id) => {
          toggleNodeLock(id);
          showToast('Toggled position lock');
        }}
        onBringToFront={bringToFront}
        onSendToBack={sendToBack}
        onReverseEdge={(id) => {
          reverseEdge(id);
          showToast('Reversed flow direction');
        }}
        onToggleEdgeAnimated={(id, next) => updateEdgeData(id, { animated: next })}
        onDeleteSelected={deleteSelected}
      />

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onGoDashboard={handleGoDashboard}
        onNewBlank={handleCreateBlank}
        onAddComponent={handleClickAddComponent}
        onAddNote={handleAddNote}
        onAddGroup={handleAddGroup}
        onAutoLayout={handleAutoLayout}
        onFitView={handleFitView}
        onToggleGrid={() => updateVisualSettings({ showGrid: !visualSettings.showGrid })}
        onToggleMinimap={() => updateVisualSettings({ showMinimap: !visualSettings.showMinimap })}
        onToggleFdeLens={() =>
          updateVisualSettings({ fdeLensEnabled: !visualSettings.fdeLensEnabled })
        }
        onSetVisualStyle={(style) => updateVisualSettings({ style })}
        onEnterPresentation={() => setPresentationMode(true)}
        onExportJson={handleExportJson}
        onExportPng={() => void handleExportPng('dark')}
        onExportSvg={() => handleExportSvg('dark')}
      />

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      <ProfileSettingsModal
        open={settingsModal.open}
        initialTab={settingsModal.tab}
        currentUser={currentUser}
        uiTheme={uiTheme}
        onSelectTheme={(nextTheme) => {
          setUiTheme(nextTheme);
          showToast(`Theme switched to ${nextTheme}`);
        }}
        onSaveProfile={(user) => {
          saveUserProfile(user);
          setCurrentUser(user);
          showToast('Profile updated');
        }}
        onClose={() => setSettingsModal((prev) => ({ ...prev, open: false }))}
      />

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction === 'deleteProject'
            ? 'Delete saved diagram?'
            : 'Create new blank diagram?'
        }
        message={
          confirmAction === 'deleteProject'
            ? 'This permanently removes the diagram from your browser storage. Export a .sdc.json copy first if you want a backup.'
            : 'This replaces the current canvas with a blank diagram. You can still recover your previous diagram with Undo (Ctrl+Z).'
        }
        confirmLabel={confirmAction === 'deleteProject' ? 'Delete diagram' : 'Create blank diagram'}
        onConfirm={handleConfirmAction}
        onCancel={() => {
          setConfirmAction(null);
          setPendingDeleteProjectId(null);
        }}
      />

      {toast && (
        <div className="toast-pill" role="status" aria-live="polite">
          <CheckCircle2 size={14} aria-hidden="true" />
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => (
  <ReactFlowProvider>
    <CanvasWorkspace />
  </ReactFlowProvider>
);

export default App;
