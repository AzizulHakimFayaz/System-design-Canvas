import {
  serializeProject,
  validateAndParseProject,
} from '../schema/projectSchema';
import type { RecentMediaItem, SystemDesignProject } from '../types/diagram';

export const STORAGE_KEY = 'sdc:project:v1';
export const WORKSPACE_STORAGE_KEY = 'sdc:workspace:v2';
export const MEDIA_STORAGE_KEY = 'sdc:media:v1';

export interface LoadStoredProjectResult {
  project: SystemDesignProject | null;
  error: string | null;
}

export type SaveStoredProjectResult =
  | { ok: true }
  | { ok: false; error: string };

export interface WorkspaceSnapshot {
  version: 2;
  activeProjectId: string | null;
  projects: SystemDesignProject[];
}

function getLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

function describeStorageError(err: unknown, action: 'read' | 'save'): string {
  if (err instanceof DOMException) {
    if (
      err.name === 'QuotaExceededError' ||
      err.name === 'NS_ERROR_DOM_QUOTA_REACHED'
    ) {
      return 'Browser storage quota exceeded. Export your diagram as JSON or remove large embedded images.';
    }
    if (err.name === 'SecurityError') {
      return `Browser blocked local storage ${action} access (private mode or storage restrictions).`;
    }
    return `Storage ${action} failed (${err.name}): ${err.message}`;
  }

  if (err instanceof Error) {
    return `Storage ${action} failed: ${err.message}`;
  }

  return `Storage ${action} failed due to an unexpected error.`;
}

export function loadStoredProject(): LoadStoredProjectResult {
  const storage = getLocalStorage();
  if (!storage) {
    return {
      project: null,
      error: 'Local storage is unavailable in this browser environment.',
    };
  }

  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch (err: unknown) {
    return {
      project: null,
      error: describeStorageError(err, 'read'),
    };
  }

  if (raw === null || raw.trim().length === 0) {
    return { project: null, error: null };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      project: null,
      error: 'Saved diagram in local storage is corrupted JSON and could not be loaded.',
    };
  }

  const validation = validateAndParseProject(parsed);
  if (!validation.ok) {
    const detailSuffix =
      validation.details && validation.details.length > 0
        ? ` (${validation.details[0]})`
        : '';
    return {
      project: null,
      error: `Saved diagram is invalid: ${validation.error}${detailSuffix}`,
    };
  }

  return {
    project: validation.project,
    error: null,
  };
}

export function saveStoredProject(
  project: SystemDesignProject,
): SaveStoredProjectResult {
  const storage = getLocalStorage();
  if (!storage) {
    return {
      ok: false,
      error: 'Local storage is unavailable in this browser environment.',
    };
  }

  try {
    const serialized = serializeProject(project);
    storage.setItem(STORAGE_KEY, serialized);
    return { ok: true };
  } catch (err: unknown) {
    return {
      ok: false,
      error: describeStorageError(err, 'save'),
    };
  }
}

export function clearStoredProject(): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Multi-project workspace storage (with automatic v1 -> v2 migration)
 */
export function loadWorkspaceProjects(): {
  projects: SystemDesignProject[];
  activeProjectId: string | null;
  error: string | null;
} {
  const storage = getLocalStorage();
  if (!storage) {
    return {
      projects: [],
      activeProjectId: null,
      error: 'Local storage is unavailable in this browser environment.',
    };
  }

  try {
    const raw = storage.getItem(WORKSPACE_STORAGE_KEY);
    if (raw && raw.trim().length > 0) {
      const parsed = JSON.parse(raw) as Partial<WorkspaceSnapshot>;
      const validProjects: SystemDesignProject[] = [];
      if (Array.isArray(parsed.projects)) {
        for (const item of parsed.projects) {
          const check = validateAndParseProject(item);
          if (check.ok) {
            validProjects.push(check.project);
          }
        }
      }
      validProjects.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
      return {
        projects: validProjects,
        activeProjectId:
          typeof parsed.activeProjectId === 'string' ? parsed.activeProjectId : null,
        error: null,
      };
    }

    // Migrate legacy single v1 project if present
    const legacy = loadStoredProject();
    if (legacy.project) {
      const migrated = [legacy.project];
      saveWorkspaceProjects(migrated, legacy.project.id);
      return {
        projects: migrated,
        activeProjectId: legacy.project.id,
        error: null,
      };
    }

    return { projects: [], activeProjectId: null, error: null };
  } catch (err: unknown) {
    return {
      projects: [],
      activeProjectId: null,
      error: describeStorageError(err, 'read'),
    };
  }
}

export function saveWorkspaceProjects(
  projects: SystemDesignProject[],
  activeProjectId: string | null,
): SaveStoredProjectResult {
  const storage = getLocalStorage();
  if (!storage) {
    return {
      ok: false,
      error: 'Local storage is unavailable in this browser environment.',
    };
  }

  try {
    const payload: WorkspaceSnapshot = {
      version: 2,
      activeProjectId,
      projects,
    };
    storage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch (err: unknown) {
    return {
      ok: false,
      error: describeStorageError(err, 'save'),
    };
  }
}

export function upsertWorkspaceProject(
  project: SystemDesignProject,
): { ok: true; projects: SystemDesignProject[] } | { ok: false; error: string } {
  const { projects } = loadWorkspaceProjects();
  const idx = projects.findIndex((p) => p.id === project.id);
  const next = [...projects];
  if (idx >= 0) {
    next[idx] = project;
  } else {
    next.unshift(project);
  }
  next.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  const saved = saveWorkspaceProjects(next, project.id);
  if (!saved.ok) {
    return saved;
  }
  // Keep legacy v1 key updated for single-project compatibility
  saveStoredProject(project);
  return { ok: true, projects: next };
}

export function deleteWorkspaceProject(
  projectId: string,
): { ok: true; projects: SystemDesignProject[] } | { ok: false; error: string } {
  const { projects, activeProjectId } = loadWorkspaceProjects();
  const next = projects.filter((p) => p.id !== projectId);
  const nextActive = activeProjectId === projectId ? (next[0]?.id ?? null) : activeProjectId;
  const saved = saveWorkspaceProjects(next, nextActive);
  if (!saved.ok) {
    return saved;
  }
  return { ok: true, projects: next };
}

/**
 * Recent web icons / images tray persistence
 */
export function loadRecentMedia(): RecentMediaItem[] {
  const storage = getLocalStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(MEDIA_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecentMediaItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        (item.kind === 'icon' || item.kind === 'image') &&
        typeof item.url === 'string' &&
        typeof item.label === 'string',
    );
  } catch {
    return [];
  }
}

export function saveRecentMedia(items: RecentMediaItem[]): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.setItem(MEDIA_STORAGE_KEY, JSON.stringify(items.slice(0, 36)));
  } catch {
    // Ignore quota errors on non-critical recent media tray
  }
}

export const USER_PROFILE_KEY = 'sdc:user:v1';

export interface WorkspaceUser {
  id: string;
  name: string;
  email: string;
  role: string;
  signedUpAt: string;
}

export function loadUserProfile(): WorkspaceUser | null {
  const storage = getLocalStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(USER_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof parsed.id === 'string' &&
      typeof parsed.name === 'string' &&
      typeof parsed.email === 'string'
    ) {
      return parsed as WorkspaceUser;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveUserProfile(user: WorkspaceUser): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.setItem(USER_PROFILE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors for user profile
  }
}

export function clearUserProfile(): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.removeItem(USER_PROFILE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const UI_THEME_KEY = 'sdc:ui-theme:v1';

export type UiThemeId = 'redsun' | 'midnight' | 'emerald' | 'violet' | 'light';

export interface UiThemeOption {
  id: UiThemeId;
  name: string;
  tagline: string;
  bgSwatch: string;
  surfaceSwatch: string;
  accentSwatch: string;
}

export const UI_THEME_OPTIONS: UiThemeOption[] = [
  {
    id: 'redsun',
    name: 'RedSun',
    tagline: 'Deep obsidian with solar orange glow (Default)',
    bgSwatch: '#060910',
    surfaceSwatch: '#131620',
    accentSwatch: '#f66f14',
  },
  {
    id: 'midnight',
    name: 'Midnight Cyan',
    tagline: 'Matte charcoal with electric sky accents',
    bgSwatch: '#111113',
    surfaceSwatch: '#1c1c20',
    accentSwatch: '#38bdf8',
  },
  {
    id: 'emerald',
    name: 'Emerald Terminal',
    tagline: 'Dark forest slate with emerald highlights',
    bgSwatch: '#07110e',
    surfaceSwatch: '#101d19',
    accentSwatch: '#10b981',
  },
  {
    id: 'violet',
    name: 'Violet Dusk',
    tagline: 'Deep indigo obsidian with luminous violet',
    bgSwatch: '#0b0914',
    surfaceSwatch: '#171426',
    accentSwatch: '#a78bfa',
  },
  {
    id: 'light',
    name: 'Paper Light',
    tagline: 'Clean bright workspace with cobalt accents',
    bgSwatch: '#f8fafc',
    surfaceSwatch: '#ffffff',
    accentSwatch: '#2563eb',
  },
];

const VALID_UI_THEMES = new Set<UiThemeId>(['redsun', 'midnight', 'emerald', 'violet', 'light']);

export function loadUiTheme(): UiThemeId {
  const storage = getLocalStorage();
  if (!storage) return 'redsun';
  try {
    const raw = storage.getItem(UI_THEME_KEY);
    if (raw && VALID_UI_THEMES.has(raw as UiThemeId)) {
      return raw as UiThemeId;
    }
    return 'redsun';
  } catch {
    return 'redsun';
  }
}

export function saveUiTheme(theme: UiThemeId): void {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.setItem(UI_THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}
