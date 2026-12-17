import type { FdeLayerId, FdeLayerMeta } from '../types/diagram';

export const FDE_LAYERS: FdeLayerMeta[] = [
  {
    id: 'user-workflow',
    order: 1,
    name: 'User & Workflow',
    shortName: 'User Workflow',
    fdeFocus: 'Discovery and observation',
    description:
      'Map how real operators work today, where friction appears, and which handoffs actually matter.',
    color: '#38BDF8',
    badgeBg: 'rgba(56, 189, 248, 0.14)',
  },
  {
    id: 'outcome-rules',
    order: 2,
    name: 'Outcome & Rules',
    shortName: 'Outcome & Rules',
    fdeFocus: 'Success measures and alignment',
    description:
      'Define measurable outcomes, routing policies, and explicit guardrails before writing automation.',
    color: '#F59E0B',
    badgeBg: 'rgba(245, 158, 11, 0.14)',
  },
  {
    id: 'ui-human-review',
    order: 3,
    name: 'UI & Human Review',
    shortName: 'Human Review',
    fdeFocus: 'Co-design and human decision-making',
    description:
      'Keep humans in control with transparent suggestions, fast approve/edit actions, and clear accountability.',
    color: '#EC4899',
    badgeBg: 'rgba(236, 72, 153, 0.14)',
  },
  {
    id: 'frontend-api',
    order: 4,
    name: 'Frontend & API',
    shortName: 'Frontend & API',
    fdeFocus: 'Translating workflow into a usable contract',
    description:
      'Shape clean request/response boundaries that turn operator actions into predictable system calls.',
    color: '#818CF8',
    badgeBg: 'rgba(129, 140, 248, 0.14)',
  },
  {
    id: 'backend-data',
    order: 5,
    name: 'Backend & Data',
    shortName: 'Backend & Data',
    fdeFocus: 'Integration, permissions, and persistence',
    description:
      'Connect domain services, enforce access boundaries, and store durable records of state and decisions.',
    color: '#34D399',
    badgeBg: 'rgba(52, 211, 153, 0.14)',
  },
  {
    id: 'triage-evaluation',
    order: 6,
    name: 'Triage Logic & Evaluation',
    shortName: 'Triage & Eval',
    fdeFocus: 'Testing against known examples',
    description:
      'Start with deterministic baselines, evaluate accuracy on labeled examples, and earn complexity over time.',
    color: '#A78BFA',
    badgeBg: 'rgba(167, 139, 250, 0.14)',
  },
  {
    id: 'operations-handoff',
    order: 7,
    name: 'Operations & Handoff',
    shortName: 'Ops & Handoff',
    fdeFocus: 'Monitoring, ownership, and feedback',
    description:
      'Track override rates, system health, and operational ownership so the team can sustain and iterate safely.',
    color: '#2DD4BF',
    badgeBg: 'rgba(45, 212, 191, 0.14)',
  },
];

export const FDE_LAYER_MAP: Record<FdeLayerId, FdeLayerMeta> = FDE_LAYERS.reduce(
  (acc, layer) => {
    acc[layer.id] = layer;
    return acc;
  },
  {} as Record<FdeLayerId, FdeLayerMeta>,
);
