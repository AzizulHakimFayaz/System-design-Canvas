import {
  PROJECT_SCHEMA_VERSION,
  type ComponentNodeData,
  type DiagramEdge,
  type DiagramNode,
  type NoteNodeData,
  type SystemDesignProject,
} from '../types/diagram';

function makeComponentNode(
  id: string,
  position: { x: number; y: number },
  data: ComponentNodeData,
): DiagramNode {
  return {
    id,
    type: 'componentNode',
    position,
    width: 184,
    height: 128,
    data,
  };
}

function makeNoteNode(
  id: string,
  position: { x: number; y: number },
  size: { width: number; height: number },
  data: NoteNodeData,
): DiagramNode {
  return {
    id,
    type: 'noteNode',
    position,
    width: size.width,
    height: size.height,
    data,
  };
}

function createProjectId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}`;
}

export function createSupportTriageSample(): SystemDesignProject {
  const nodes: DiagramNode[] = [
    makeComponentNode('support-agent', { x: 40, y: 240 }, {
      kind: 'component',
      catalogType: 'support-agent',
      category: 'people',
      icon: 'Headset',
      label: 'Support Agent',
      technology: 'Human Reviewer',
      responsibility:
        'Inspects incoming synthetic tickets, verifies suggested labels, and approves or edits routing.',
      whyChoice:
        'Humans remain accountable for customer-impacting priority and edge-case judgment.',
      tradeoff:
        'Requires a focused review UI so human sign-off stays under a few seconds per ticket.',
      assumption:
        'Low-to-medium synthetic queue volume reviewed interactively during triage shifts.',
      fdeLayer: 'user-workflow',
    }),
    makeComponentNode('web-ui', { x: 310, y: 240 }, {
      kind: 'component',
      catalogType: 'web-frontend',
      category: 'compute',
      icon: 'Layout',
      label: 'Web Interface / Ticket Queue',
      technology: 'React + TypeScript SPA',
      responsibility:
        'Displays synthetic queue items alongside rule suggestions and one-click Approve / Edit controls.',
      whyChoice:
        'Co-designed review surface makes suggestion rationale visible and overrides effortless.',
      tradeoff:
        'Must stay responsive and uncluttered; avoids auto-closing tickets without explicit confirmation.',
      assumption:
        'Agents work inside a single browser workspace with keyboard-friendly approve/edit actions.',
      fdeLayer: 'ui-human-review',
    }),
    makeComponentNode('backend-api', { x: 590, y: 240 }, {
      kind: 'component',
      catalogType: 'api-service',
      category: 'compute',
      icon: 'Server',
      label: 'Backend API',
      technology: 'FastAPI (REST JSON)',
      responsibility:
        'Exposes clean endpoints for fetching the ticket queue, requesting triage, and saving decisions.',
      whyChoice:
        'Separates UI presentation contracts from internal triage rules and storage details.',
      tradeoff:
        'Adds an explicit serialization boundary, which is worthwhile for testability and validation.',
      assumption:
        'Synchronous HTTP requests suffice for prototype-scale synthetic payloads.',
      fdeLayer: 'frontend-api',
    }),
    makeComponentNode('ticket-service', { x: 900, y: 90 }, {
      kind: 'component',
      catalogType: 'api-service',
      category: 'compute',
      icon: 'Server',
      label: 'Ticket Service',
      technology: 'Python Domain Module',
      responsibility:
        'Manages synthetic ticket lifecycle, merges triage suggestions, and records final human edits.',
      whyChoice:
        'Keeps ticket state transitions and reviewer decision auditing in one deterministic owner.',
      tradeoff:
        'Separate logical service boundary adds a hop but prevents triage logic from mutating state directly.',
      assumption:
        'Each ticket retains both the initial suggested label and the final reviewer-approved label.',
      fdeLayer: 'backend-data',
    }),
    makeComponentNode('triage-service', { x: 900, y: 370 }, {
      kind: 'component',
      catalogType: 'worker',
      category: 'compute',
      icon: 'Cog',
      label: 'Triage Service',
      technology: 'Triage Orchestrator',
      responsibility:
        'Coordinates classification, attaches confidence & matched rule reasons, and feeds back overrides.',
      whyChoice:
        'Isolates triage orchestration and policy thresholds so evaluators can swap backends cleanly.',
      tradeoff:
        'Indirection between API and classifier adds minor wiring but keeps the model slot optional.',
      assumption:
        'Every triage run returns a human-readable reason string alongside category and priority.',
      fdeLayer: 'outcome-rules',
    }),
    makeComponentNode('local-db', { x: 1220, y: 90 }, {
      kind: 'component',
      catalogType: 'relational-database',
      category: 'data',
      icon: 'Database',
      label: 'Local Database',
      technology: 'SQLite (tickets, suggestions, decisions)',
      responsibility:
        'Persists synthetic tickets, rule suggestions, and reviewer approve/edit history in one file.',
      whyChoice:
        'Zero-ops local persistence makes the learning prototype reproducible without external infra.',
      tradeoff:
        'Single-writer concurrency limits horizontal scaling; migrate to PostgreSQL if multi-node writes grow.',
      assumption:
        'Prototype stores synthetic sample tickets only—no PII or live customer inbox sync.',
      fdeLayer: 'backend-data',
    }),
    makeComponentNode('rule-classifier', { x: 1220, y: 370 }, {
      kind: 'component',
      catalogType: 'serverless-function',
      category: 'compute',
      icon: 'Zap',
      label: 'Mock / Rule-Based Classifier',
      technology: 'Deterministic Rules Engine',
      responsibility:
        'Scores synthetic ticket text using explicit keyword, SLA, and routing rules tested on known examples.',
      whyChoice:
        'Predictable, fast, zero-cost baseline that establishes measurable accuracy before adding ML.',
      tradeoff:
        'Brittle on novel phrasing; requires curated rules and golden evaluation examples.',
      assumption:
        'A labeled synthetic eval fixture exists to benchmark rule precision before any model upgrade.',
      fdeLayer: 'triage-evaluation',
    }),
    makeComponentNode('future-model-adapter', { x: 1520, y: 370 }, {
      kind: 'component',
      catalogType: 'external-service',
      category: 'compute',
      icon: 'ExternalLink',
      label: 'Optional Future Model Adapter',
      technology: 'LLM / Classifier Adapter (Deferred)',
      responsibility:
        'Handles ambiguous tickets only if rule evaluation shows clear gaps that justify model latency & cost.',
      whyChoice:
        'Behind an adapter interface so an LLM can be evaluated side-by-side against the rules baseline.',
      tradeoff:
        'Introduces non-determinism, API latency, external keys, and prompt/eval maintenance overhead.',
      assumption:
        'Remains disabled until override logs and golden eval metrics demonstrate rules are insufficient.',
      fdeLayer: 'triage-evaluation',
      isOptionalFuture: true,
      optionalBadge: 'Later if justified',
    }),
    makeComponentNode('monitoring-logging', { x: 590, y: 520 }, {
      kind: 'component',
      catalogType: 'metrics-monitoring',
      category: 'operations',
      icon: 'LineChart',
      label: 'Monitoring & Logging',
      technology: 'Structured Logs + Override Metrics',
      responsibility:
        'Tracks rule hit rates, human edit/override frequency, latency, and triage failure events.',
      whyChoice:
        'Override rate is the clearest signal of whether triage suggestions actually help support agents.',
      tradeoff:
        'Needs disciplined event schemas so feedback metrics stay trustworthy without noisy logs.',
      assumption:
        'Logs exclude sensitive text and focus on synthetic ticket IDs, rule IDs, and decision deltas.',
      fdeLayer: 'operations-handoff',
    }),

    // 3 movable Note nodes
    makeNoteNode(
      'note-synthetic-prototype',
      { x: 40, y: 20 },
      { width: 280, height: 148 },
      {
        kind: 'note',
        title: 'Synthetic Learning Prototype',
        body: 'All tickets, triage labels, and metrics shown here are synthetic example data only. There is no live inbox connection and no production SLA claim.',
        tone: 'amber',
        fdeLayer: 'user-workflow',
      },
    ),
    makeNoteNode(
      'note-hitl-rationale',
      { x: 240, y: 470 },
      { width: 295, height: 152 },
      {
        kind: 'note',
        title: 'Why Human Approve / Edit?',
        body: 'Suggestions never auto-execute silently. Agents approve or edit every label in the queue, creating an explicit feedback loop that surfaces misclassifications.',
        tone: 'blue',
        fdeLayer: 'ui-human-review',
      },
    ),
    makeNoteNode(
      'note-rules-first',
      { x: 1480, y: 80 },
      { width: 268, height: 148 },
      {
        kind: 'note',
        title: 'Why Rules-First Before an LLM?',
        body: 'Deterministic rules give instant baseline behavior, transparent reasons, and a golden eval benchmark. Add the model adapter later only if override data justifies it.',
        tone: 'emerald',
        fdeLayer: 'triage-evaluation',
      },
    ),
  ];

  const edges: DiagramEdge[] = [
    {
      id: 'edge-agent-ui',
      source: 'support-agent',
      target: 'web-ui',
      sourceHandle: 'right',
      targetHandle: 'left',
      type: 'architectureEdge',
      data: {
        label: 'Review & approve / edit',
        payload: 'Queue action',
        direction: 'bidirectional',
        lineStyle: 'solid',
        routing: 'bezier',
      },
    },
    {
      id: 'edge-ui-api',
      source: 'web-ui',
      target: 'backend-api',
      sourceHandle: 'right',
      targetHandle: 'left',
      type: 'architectureEdge',
      data: {
        label: 'Queue & decisions',
        payload: 'REST JSON',
        direction: 'bidirectional',
        lineStyle: 'solid',
        routing: 'bezier',
      },
    },
    {
      id: 'edge-api-ticket',
      source: 'backend-api',
      target: 'ticket-service',
      sourceHandle: 'right',
      targetHandle: 'left',
      type: 'architectureEdge',
      data: {
        label: 'Read / save decision',
        payload: 'Ticket + reviewer edit',
        direction: 'forward',
        lineStyle: 'solid',
        routing: 'bezier',
      },
    },
    {
      id: 'edge-api-triage',
      source: 'backend-api',
      target: 'triage-service',
      sourceHandle: 'right',
      targetHandle: 'left',
      type: 'architectureEdge',
      data: {
        label: 'Request suggestion',
        payload: 'Synthetic ticket text',
        direction: 'forward',
        lineStyle: 'solid',
        routing: 'bezier',
      },
    },
    {
      id: 'edge-triage-ticket-feedback',
      source: 'triage-service',
      target: 'ticket-service',
      sourceHandle: 'top',
      targetHandle: 'bottom',
      type: 'architectureEdge',
      data: {
        label: 'Suggestion + feedback',
        payload: 'Label, reason, override',
        direction: 'bidirectional',
        lineStyle: 'solid',
        routing: 'bezier',
      },
    },
    {
      id: 'edge-ticket-db',
      source: 'ticket-service',
      target: 'local-db',
      sourceHandle: 'right',
      targetHandle: 'left',
      type: 'architectureEdge',
      data: {
        label: 'Persist state & audit',
        payload: 'SQLite R/W',
        direction: 'bidirectional',
        lineStyle: 'solid',
        routing: 'bezier',
      },
    },
    {
      id: 'edge-triage-classifier',
      source: 'triage-service',
      target: 'rule-classifier',
      sourceHandle: 'right',
      targetHandle: 'left',
      type: 'architectureEdge',
      data: {
        label: 'Run deterministic rules',
        payload: 'Category + rationale',
        direction: 'forward',
        lineStyle: 'solid',
        routing: 'bezier',
      },
    },
    {
      id: 'edge-classifier-future-model',
      source: 'rule-classifier',
      target: 'future-model-adapter',
      sourceHandle: 'right',
      targetHandle: 'left',
      type: 'architectureEdge',
      data: {
        label: 'Optional (later)',
        payload: 'Fallback model call',
        direction: 'forward',
        lineStyle: 'dashed',
        routing: 'bezier',
        isOptionalFuture: true,
      },
    },
    {
      id: 'edge-api-monitoring',
      source: 'backend-api',
      target: 'monitoring-logging',
      sourceHandle: 'bottom',
      targetHandle: 'top',
      type: 'architectureEdge',
      data: {
        label: 'Request & override logs',
        payload: 'Structured JSON',
        direction: 'forward',
        lineStyle: 'dotted',
        routing: 'bezier',
      },
    },
    {
      id: 'edge-triage-monitoring',
      source: 'triage-service',
      target: 'monitoring-logging',
      sourceHandle: 'bottom',
      targetHandle: 'right',
      type: 'architectureEdge',
      data: {
        label: 'Rule hit & eval telemetry',
        payload: 'Accuracy & override rate',
        direction: 'forward',
        lineStyle: 'dotted',
        routing: 'bezier',
      },
    },
  ];

  return {
    schemaVersion: PROJECT_SCHEMA_VERSION,
    id: 'sample-support-ticket-triage',
    title: 'Support-Ticket Triage Prototype (Synthetic)',
    description:
      'Synthetic learning prototype showing human-in-the-loop ticket triage, deterministic rules-first evaluation, and an optional future model adapter.',
    isSample: true,
    updatedAt: new Date().toISOString(),
    visualSettings: {
      style: 'technical',
      fdeLensEnabled: true,
      showFdeInPresentation: true,
      showFdeInExport: true,
      showMinimap: true,
      showGrid: true,
    },
    viewport: {
      x: 0,
      y: 0,
      zoom: 1,
    },
    nodes,
    edges,
  };
}

export function createBlankProject(title?: string): SystemDesignProject {
  const cleanTitle = title?.trim() || 'Untitled System Design';

  return {
    schemaVersion: PROJECT_SCHEMA_VERSION,
    id: createProjectId('project'),
    title: cleanTitle,
    description: '',
    isSample: false,
    updatedAt: new Date().toISOString(),
    visualSettings: {
      style: 'technical',
      fdeLensEnabled: false,
      showFdeInPresentation: false,
      showFdeInExport: false,
      showMinimap: true,
      showGrid: true,
    },
    viewport: {
      x: 0,
      y: 0,
      zoom: 1,
    },
    nodes: [],
    edges: [],
  };
}
