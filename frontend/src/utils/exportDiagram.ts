import { CATEGORY_MAP } from '../data/catalog';
import { FDE_LAYERS, FDE_LAYER_MAP } from '../data/fdeLayers';
import { sanitizeFilename, serializeProject } from '../schema/projectSchema';
import type {
  ComponentNodeData,
  DiagramEdge,
  DiagramNode,
  FdeLayerId,
  GroupNodeData,
  ImageNodeData,
  NoteNodeData,
  SystemDesignProject,
  VisualStyle,
} from '../types/diagram';

export interface DiagramSvgOptions {
  background?: 'dark' | 'transparent';
  includeFdeLens?: boolean;
  padding?: number;
}

export interface DiagramSvgResult {
  svg: string;
  width: number;
  height: number;
}

export interface DiagramPngOptions {
  background?: 'dark' | 'transparent';
  includeFdeLens?: boolean;
  scale?: number;
}

interface Point {
  x: number;
  y: number;
}

interface NodeRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

type Side = 'top' | 'right' | 'bottom' | 'left';

const DEFAULT_COMPONENT_WIDTH = 184;
const DEFAULT_COMPONENT_HEIGHT = 128;
const DEFAULT_NOTE_WIDTH = 256;
const DEFAULT_NOTE_HEIGHT = 136;
const DEFAULT_PADDING = 64;
const WATERMARK_TOP_OFFSET = 44;
const FDE_LEGEND_HEIGHT = 64;

const SANS_FONT =
  "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO_FONT =
  "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const NOTE_TONE_STYLES: Record<
  NoteNodeData['tone'],
  { bg: string; headerBg: string; border: string; accent: string; titleColor: string }
> = {
  amber: {
    bg: '#1D1810',
    headerBg: '#2A2112',
    border: '#78511A',
    accent: '#F59E0B',
    titleColor: '#FDE68A',
  },
  blue: {
    bg: '#101B2D',
    headerBg: '#162742',
    border: '#254D85',
    accent: '#60A5FA',
    titleColor: '#BFDBFE',
  },
  emerald: {
    bg: '#0E1F1B',
    headerBg: '#132D26',
    border: '#1E614E',
    accent: '#34D399',
    titleColor: '#A7F3D0',
  },
  slate: {
    bg: '#141B29',
    headerBg: '#1C2538',
    border: '#334155',
    accent: '#94A3B8',
    titleColor: '#E2E8F0',
  },
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function estimateTextWidth(text: string, fontSize: number, isMono = false): number {
  const factor = isMono ? 0.62 : 0.56;
  return Math.ceil(text.length * fontSize * factor);
}

function truncateText(
  text: string,
  maxWidth: number,
  fontSize: number,
  isMono = false,
): string {
  const trimmed = text.trim();
  if (!trimmed) {
    return '';
  }
  const avgChar = fontSize * (isMono ? 0.62 : 0.56);
  const maxChars = Math.max(4, Math.floor(maxWidth / avgChar));
  if (trimmed.length <= maxChars) {
    return trimmed;
  }
  return `${trimmed.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
}

function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number,
  maxLines: number,
  isMono = false,
): string[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized || maxLines <= 0) {
    return [];
  }

  const avgChar = fontSize * (isMono ? 0.62 : 0.56);
  const maxCharsPerLine = Math.max(8, Math.floor(maxWidth / avgChar));
  const paragraphs = normalized.split('\n');
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      if (lines.length > 0 && lines.length < maxLines) {
        lines.push('');
      }
      continue;
    }

    let currentLine = '';
    for (const word of words) {
      if (!currentLine) {
        if (word.length > maxCharsPerLine) {
          lines.push(word.slice(0, maxCharsPerLine));
          currentLine = word.slice(maxCharsPerLine);
        } else {
          currentLine = word;
        }
      } else if (currentLine.length + 1 + word.length <= maxCharsPerLine) {
        currentLine = `${currentLine} ${word}`;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }

      if (lines.length >= maxLines) {
        break;
      }
    }

    if (currentLine && lines.length < maxLines) {
      lines.push(currentLine);
    }

    if (lines.length >= maxLines) {
      break;
    }
  }

  // Check if text was truncated and append ellipsis on the last line if needed
  const joinedOutput = lines.join(' ').replace(/\s+/g, ' ').trim();
  const joinedInput = normalized.replace(/\s+/g, ' ').trim();
  if (lines.length === maxLines && joinedOutput.length < joinedInput.length) {
    const lastIdx = lines.length - 1;
    const lastLine = lines[lastIdx] ?? '';
    if (lastLine.length >= maxCharsPerLine) {
      lines[lastIdx] = `${lastLine.slice(0, Math.max(1, maxCharsPerLine - 1)).trimEnd()}…`;
    } else if (!lastLine.endsWith('…')) {
      lines[lastIdx] = `${lastLine.trimEnd()}…`;
    }
  }

  return lines.slice(0, maxLines);
}

function getNodeRect(node: DiagramNode): NodeRect {
  const defaultWidth =
    node.type === 'groupNode'
      ? 420
      : node.type === 'imageNode'
        ? 240
        : node.type === 'noteNode'
          ? DEFAULT_NOTE_WIDTH
          : DEFAULT_COMPONENT_WIDTH;
  const defaultHeight =
    node.type === 'groupNode'
      ? 260
      : node.type === 'imageNode'
        ? 170
        : node.type === 'noteNode'
          ? DEFAULT_NOTE_HEIGHT
          : DEFAULT_COMPONENT_HEIGHT;

  return {
    x: node.position.x,
    y: node.position.y,
    width: node.width ?? defaultWidth,
    height: node.height ?? defaultHeight,
  };
}

function parseHandleSide(handleId?: string | null): Side | null {
  if (!handleId) {
    return null;
  }
  const lower = handleId.toLowerCase();
  if (lower.includes('top')) return 'top';
  if (lower.includes('right')) return 'right';
  if (lower.includes('bottom')) return 'bottom';
  if (lower.includes('left')) return 'left';
  return null;
}

function inferSides(source: NodeRect, target: NodeRect): {
  sourceSide: Side;
  targetSide: Side;
} {
  const sx = source.x + source.width / 2;
  const sy = source.y + source.height / 2;
  const tx = target.x + target.width / 2;
  const ty = target.y + target.height / 2;
  const dx = tx - sx;
  const dy = ty - sy;

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0
      ? { sourceSide: 'right', targetSide: 'left' }
      : { sourceSide: 'left', targetSide: 'right' };
  }
  return dy >= 0
    ? { sourceSide: 'bottom', targetSide: 'top' }
    : { sourceSide: 'top', targetSide: 'bottom' };
}

function getAnchorPoint(rect: NodeRect, side: Side): Point {
  switch (side) {
    case 'top':
      return { x: rect.x + rect.width / 2, y: rect.y };
    case 'right':
      return { x: rect.x + rect.width, y: rect.y + rect.height / 2 };
    case 'bottom':
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height };
    case 'left':
      return { x: rect.x, y: rect.y + rect.height / 2 };
  }
}

function getSideNormal(side: Side): Point {
  switch (side) {
    case 'top':
      return { x: 0, y: -1 };
    case 'right':
      return { x: 1, y: 0 };
    case 'bottom':
      return { x: 0, y: 1 };
    case 'left':
      return { x: -1, y: 0 };
  }
}

function buildRoundedPolylinePath(points: Point[], radius: number): string {
  if (points.length === 0) {
    return '';
  }
  if (points.length === 1) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;

  for (let i = 1; i < points.length - 1; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];

    const v1x = curr.x - prev.x;
    const v1y = curr.y - prev.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;

    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);

    if (len1 < 0.5 || len2 < 0.5) {
      d += ` L ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
      continue;
    }

    const r = Math.min(radius, len1 / 2, len2 / 2);
    const p1x = curr.x - (v1x / len1) * r;
    const p1y = curr.y - (v1y / len1) * r;
    const p2x = curr.x + (v2x / len2) * r;
    const p2y = curr.y + (v2y / len2) * r;

    d += ` L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;
  }

  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

function computeEdgeGeometry(
  sourceRect: NodeRect,
  targetRect: NodeRect,
  edge: DiagramEdge,
): { path: string; labelPos: Point; boundsPoints: Point[] } {
  const inferred = inferSides(sourceRect, targetRect);
  const sourceSide = parseHandleSide(edge.sourceHandle) ?? inferred.sourceSide;
  const targetSide = parseHandleSide(edge.targetHandle) ?? inferred.targetSide;

  const start = getAnchorPoint(sourceRect, sourceSide);
  const end = getAnchorPoint(targetRect, targetSide);
  const n1 = getSideNormal(sourceSide);
  const n2 = getSideNormal(targetSide);

  const routing = edge.data.routing ?? 'smoothstep';

  if (routing === 'bezier') {
    const dist = Math.hypot(end.x - start.x, end.y - start.y);
    const controlOffset = Math.max(48, Math.min(180, dist * 0.42));
    const c1: Point = {
      x: start.x + n1.x * controlOffset,
      y: start.y + n1.y * controlOffset,
    };
    const c2: Point = {
      x: end.x + n2.x * controlOffset,
      y: end.y + n2.y * controlOffset,
    };

    const path = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;

    // Cubic bezier midpoint at t = 0.5
    const labelPos: Point = {
      x: 0.125 * start.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * end.x,
      y: 0.125 * start.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * end.y,
    };

    return {
      path,
      labelPos,
      boundsPoints: [start, c1, c2, end, labelPos],
    };
  }

  // Smooth orthogonal (smoothstep) routing
  const stub = 24;
  const p1: Point = { x: start.x + n1.x * stub, y: start.y + n1.y * stub };
  const p2: Point = { x: end.x + n2.x * stub, y: end.y + n2.y * stub };

  const horizontalStart = sourceSide === 'left' || sourceSide === 'right';
  const horizontalEnd = targetSide === 'left' || targetSide === 'right';

  let waypoints: Point[];
  if (horizontalStart && horizontalEnd) {
    const midX = (p1.x + p2.x) / 2;
    waypoints = [
      start,
      p1,
      { x: midX, y: p1.y },
      { x: midX, y: p2.y },
      p2,
      end,
    ];
  } else if (!horizontalStart && !horizontalEnd) {
    const midY = (p1.y + p2.y) / 2;
    waypoints = [
      start,
      p1,
      { x: p1.x, y: midY },
      { x: p2.x, y: midY },
      p2,
      end,
    ];
  } else if (horizontalStart) {
    waypoints = [start, p1, { x: p2.x, y: p1.y }, p2, end];
  } else {
    waypoints = [start, p1, { x: p1.x, y: p2.y }, p2, end];
  }

  // Compute midpoint along polyline length for accurate label placement
  let totalLength = 0;
  const segLengths: number[] = [];
  for (let i = 0; i < waypoints.length - 1; i += 1) {
    const len = Math.hypot(
      waypoints[i + 1].x - waypoints[i].x,
      waypoints[i + 1].y - waypoints[i].y,
    );
    segLengths.push(len);
    totalLength += len;
  }

  let labelPos: Point = {
    x: (start.x + end.x) / 2,
    y: (start.y + end.y) / 2,
  };
  let targetDist = totalLength / 2;
  for (let i = 0; i < segLengths.length; i += 1) {
    const segLen = segLengths[i];
    if (targetDist <= segLen && segLen > 0) {
      const ratio = targetDist / segLen;
      labelPos = {
        x: waypoints[i].x + (waypoints[i + 1].x - waypoints[i].x) * ratio,
        y: waypoints[i].y + (waypoints[i + 1].y - waypoints[i].y) * ratio,
      };
      break;
    }
    targetDist -= segLen;
  }

  return {
    path: buildRoundedPolylinePath(waypoints, 12),
    labelPos,
    boundsPoints: [...waypoints, labelPos],
  };
}

function renderEdgeSvg(
  edge: DiagramEdge,
  sourceRect: NodeRect,
  targetRect: NodeRect,
  style: VisualStyle,
): string {
  const { path, labelPos } = computeEdgeGeometry(sourceRect, targetRect, edge);
  const isOptional = Boolean(edge.data.isOptionalFuture);
  const lineStyle = isOptional ? 'dashed' : edge.data.lineStyle;

  const strokeColor = isOptional
    ? '#A78BFA'
    : lineStyle === 'dashed'
      ? '#F59E0B'
      : lineStyle === 'dotted'
        ? '#2DD4BF'
        : '#60A5FA';

  let dashArrayAttr = '';
  if (lineStyle === 'dashed') {
    dashArrayAttr = ' stroke-dasharray="7 5"';
  } else if (lineStyle === 'dotted') {
    dashArrayAttr = ' stroke-dasharray="2 5" stroke-linecap="round"';
  }

  const direction = edge.data.direction;
  const markerEnd =
    direction === 'forward' || direction === 'bidirectional'
      ? ` marker-end="url(#${isOptional ? 'sdc-arrow-end-muted' : 'sdc-arrow-end'})"`
      : '';
  const markerStart =
    direction === 'bidirectional'
      ? ` marker-start="url(#${isOptional ? 'sdc-arrow-start-muted' : 'sdc-arrow-start'})"`
      : '';

  const parts: string[] = [];
  parts.push(
    `<g class="sdc-edge" data-edge-id="${escapeXml(edge.id)}">`,
    `  <path d="${path}" fill="none" stroke="${strokeColor}" stroke-width="${style === 'sketch' ? '1.8' : '1.75'}"${dashArrayAttr}${markerStart}${markerEnd} />`,
  );

  const labelText = edge.data.label.trim();
  const payloadText = edge.data.payload.trim();
  const combinedLabel =
    labelText && payloadText
      ? `${labelText} · ${payloadText}`
      : labelText || payloadText;

  if (combinedLabel) {
    const isMono = style === 'sketch';
    const fontSize = 10.5;
    const displayText = truncateText(combinedLabel, 210, fontSize, isMono);
    const pillWidth = Math.max(42, estimateTextWidth(displayText, fontSize, isMono) + 18);
    const pillHeight = 22;
    const pillX = labelPos.x - pillWidth / 2;
    const pillY = labelPos.y - pillHeight / 2;

    parts.push(
      `  <rect x="${pillX.toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillWidth.toFixed(1)}" height="${pillHeight}" rx="11" fill="#0F172A" stroke="${isOptional ? '#475569' : '#334155'}" stroke-width="1"${isOptional ? ' stroke-dasharray="4 3"' : ''} />`,
      `  <text x="${labelPos.x.toFixed(1)}" y="${(labelPos.y + 3.5).toFixed(1)}" text-anchor="middle" font-family="${isMono ? MONO_FONT : SANS_FONT}" font-size="${fontSize}" font-weight="500" fill="${isOptional ? '#94A3B8' : '#CBD5E1'}">${escapeXml(displayText)}</text>`,
    );
  }

  parts.push('</g>');
  return parts.join('\n');
}

function renderComponentNodeSvg(
  node: DiagramNode,
  data: ComponentNodeData,
  style: VisualStyle,
  includeFdeLens: boolean,
): string {
  const rect = getNodeRect(node);
  const { x, y, width, height } = rect;
  const effectiveCategory = data.categoryOverride ?? data.category;
  const categoryInfo = CATEGORY_MAP[effectiveCategory] ?? CATEGORY_MAP.compute;
  const accent = data.accentOverride?.trim() || categoryInfo.accent;
  const fdeLayerInfo =
    includeFdeLens && data.fdeLayer ? FDE_LAYER_MAP[data.fdeLayer] : undefined;
  const isOptional = Boolean(data.isOptionalFuture);
  const isSketch = style === 'sketch';
  const isIso = style === 'isometric';
  const fontFamily = isSketch ? MONO_FONT : SANS_FONT;
  const radius = isSketch ? 6 : 10;

  const parts: string[] = [];
  parts.push(
    `<g class="sdc-node sdc-component-node" data-node-id="${escapeXml(node.id)}">`,
  );

  // Isometric 2.5D extrusion polygons & drop shadow
  if (isIso) {
    const dx = 9;
    const dy = 9;
    const bottomPoly = [
      `${(x + radius).toFixed(1)},${(y + height).toFixed(1)}`,
      `${(x + width).toFixed(1)},${(y + height).toFixed(1)}`,
      `${(x + width + dx).toFixed(1)},${(y + height + dy).toFixed(1)}`,
      `${(x + radius + dx).toFixed(1)},${(y + height + dy).toFixed(1)}`,
    ].join(' ');
    const rightPoly = [
      `${(x + width).toFixed(1)},${(y + radius).toFixed(1)}`,
      `${(x + width + dx).toFixed(1)},${(y + radius + dy).toFixed(1)}`,
      `${(x + width + dx).toFixed(1)},${(y + height + dy).toFixed(1)}`,
      `${(x + width).toFixed(1)},${(y + height).toFixed(1)}`,
    ].join(' ');

    parts.push(
      `  <polygon points="${bottomPoly}" fill="#080D1B" stroke="#1E293B" stroke-width="1" />`,
      `  <polygon points="${rightPoly}" fill="#0E172A" stroke="#1E293B" stroke-width="1" />`,
    );
  }

  // Card background & border — matte charcoal palette matching live canvas
  const cardFill = isSketch ? '#1B1D24' : isIso ? '#1D202A' : '#1C1E26';
  const borderColor = fdeLayerInfo
    ? fdeLayerInfo.color
    : isOptional
      ? '#64748B'
      : isSketch
        ? '#475569'
        : '#24324D';
  const borderDash = isOptional
    ? ' stroke-dasharray="6 4"'
    : isSketch
      ? ' stroke-dasharray="9 3 3 3"'
      : '';
  const filterAttr = isIso ? ' filter="url(#sdc-iso-shadow)"' : '';

  if (isSketch) {
    // Secondary offset hand-drawn outline
    parts.push(
      `  <rect x="${(x + 2.5).toFixed(1)}" y="${(y + 2.5).toFixed(1)}" width="${width}" height="${height}" rx="${radius}" fill="none" stroke="#334155" stroke-width="1" stroke-dasharray="7 4" opacity="0.65" />`,
    );
  }

  parts.push(
    `  <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${width}" height="${height}" rx="${radius}" fill="${cardFill}" stroke="${borderColor}" stroke-width="${fdeLayerInfo ? '1.6' : '1.25'}"${borderDash}${filterAttr} />`,
  );

  // Subtle top highlight for isometric style
  if (isIso) {
    parts.push(
      `  <line x1="${(x + radius).toFixed(1)}" y1="${(y + 1).toFixed(1)}" x2="${(x + width - radius).toFixed(1)}" y2="${(y + 1).toFixed(1)}" stroke="#33486E" stroke-width="1" opacity="0.7" />`,
    );
  }

  // Left colored accent strip
  parts.push(
    `  <rect x="${(x + 1).toFixed(1)}" y="${(y + 8).toFixed(1)}" width="4" height="${Math.max(16, height - 16)}" rx="2" fill="${escapeXml(accent)}" />`,
  );

  // Optional FDE top accent bar
  if (fdeLayerInfo) {
    parts.push(
      `  <rect x="${(x + 10).toFixed(1)}" y="${(y + 1).toFixed(1)}" width="${Math.max(20, width - 20)}" height="3" rx="1.5" fill="${fdeLayerInfo.color}" />`,
    );
  }

  // Optional-future badge (top-right floating pill)
  if (isOptional) {
    const badgeLabel = (data.optionalBadge?.trim() || 'LATER IF JUSTIFIED').toUpperCase();
    const badgeFontSize = 8.5;
    const badgeWidth = Math.min(
      width - 16,
      Math.max(72, estimateTextWidth(badgeLabel, badgeFontSize, true) + 14),
    );
    const badgeX = x + width - badgeWidth - 8;
    const badgeY = y - 10;
    const badgeText = truncateText(badgeLabel, badgeWidth - 10, badgeFontSize, true);

    parts.push(
      `  <rect x="${badgeX.toFixed(1)}" y="${badgeY.toFixed(1)}" width="${badgeWidth.toFixed(1)}" height="18" rx="9" fill="#1E293B" stroke="#94A3B8" stroke-width="1" stroke-dasharray="3 2" />`,
      `  <text x="${(badgeX + badgeWidth / 2).toFixed(1)}" y="${(badgeY + 12).toFixed(1)}" text-anchor="middle" font-family="${MONO_FONT}" font-size="${badgeFontSize}" font-weight="600" letter-spacing="0.4" fill="#CBD5E1">${escapeXml(badgeText)}</text>`,
    );
  }

  // Content layout inside card
  const contentX = x + 14;
  const contentMaxWidth = width - 24;

  // Row 1: Category tag + optional FDE layer badge
  const categoryLabel = categoryInfo.label;
  parts.push(
    `  <text x="${contentX.toFixed(1)}" y="${(y + 22).toFixed(1)}" font-family="${MONO_FONT}" font-size="9" font-weight="700" letter-spacing="0.7" fill="${escapeXml(accent)}">${escapeXml(categoryLabel)}</text>`,
  );

  if (fdeLayerInfo) {
    const fdeText = fdeLayerInfo.shortName;
    const fdeFontSize = 8.5;
    const fdeBadgeWidth = Math.min(
      width - 96,
      Math.max(54, estimateTextWidth(fdeText, fdeFontSize, false) + 12),
    );
    const fdeBadgeX = x + width - fdeBadgeWidth - 10;
    const fdeBadgeY = y + 10;
    const fdeDisplay = truncateText(fdeText, fdeBadgeWidth - 8, fdeFontSize, false);

    parts.push(
      `  <rect x="${fdeBadgeX.toFixed(1)}" y="${fdeBadgeY.toFixed(1)}" width="${fdeBadgeWidth.toFixed(1)}" height="16" rx="8" fill="${fdeLayerInfo.color}" fill-opacity="0.16" stroke="${fdeLayerInfo.color}" stroke-opacity="0.65" stroke-width="0.9" />`,
      `  <text x="${(fdeBadgeX + fdeBadgeWidth / 2).toFixed(1)}" y="${(fdeBadgeY + 11).toFixed(1)}" text-anchor="middle" font-family="${SANS_FONT}" font-size="${fdeFontSize}" font-weight="600" fill="${fdeLayerInfo.color}">${escapeXml(fdeDisplay)}</text>`,
    );
  }

  // Row 2: Component Title
  const titleText = truncateText(data.label, contentMaxWidth, 13.5, isSketch);
  parts.push(
    `  <text x="${contentX.toFixed(1)}" y="${(y + 42).toFixed(1)}" font-family="${fontFamily}" font-size="13.5" font-weight="700" fill="#F8FAFC">${escapeXml(titleText)}</text>`,
  );

  // Row 3: Technology pill (if present)
  let nextY = y + 58;
  const techText = data.technology.trim();
  if (techText) {
    const techFontSize = 10;
    const techDisplay = truncateText(techText, contentMaxWidth - 16, techFontSize, true);
    const pillWidth = Math.min(
      contentMaxWidth,
      Math.max(36, estimateTextWidth(techDisplay, techFontSize, true) + 14),
    );
    const pillY = y + 50;

    parts.push(
      `  <rect x="${contentX.toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillWidth.toFixed(1)}" height="18" rx="5" fill="#0B1222" stroke="#263550" stroke-width="1" />`,
      `  <text x="${(contentX + 7).toFixed(1)}" y="${(pillY + 12.2).toFixed(1)}" font-family="${MONO_FONT}" font-size="${techFontSize}" font-weight="500" fill="#93C5FD">${escapeXml(techDisplay)}</text>`,
    );
    nextY = y + 83;
  }

  // Row 4: Responsibility text (wrapped)
  const respText = data.responsibility.trim();
  if (respText) {
    const availableHeight = Math.max(14, y + height - nextY - 4);
    const lineHeight = 14;
    const maxLines = Math.max(1, Math.min(3, Math.floor(availableHeight / lineHeight)));
    const lines = wrapText(respText, contentMaxWidth, 11, maxLines, isSketch);

    lines.forEach((line, idx) => {
      parts.push(
        `  <text x="${contentX.toFixed(1)}" y="${(nextY + idx * lineHeight).toFixed(1)}" font-family="${fontFamily}" font-size="11" fill="#94A3B8">${escapeXml(line)}</text>`,
      );
    });
  }

  parts.push('</g>');
  return parts.join('\n');
}

function renderNoteNodeSvg(
  node: DiagramNode,
  data: NoteNodeData,
  style: VisualStyle,
  includeFdeLens: boolean,
): string {
  const rect = getNodeRect(node);
  const { x, y, width, height } = rect;
  const tone = NOTE_TONE_STYLES[data.tone] ?? NOTE_TONE_STYLES.amber;
  const fdeLayerInfo =
    includeFdeLens && data.fdeLayer ? FDE_LAYER_MAP[data.fdeLayer] : undefined;
  const isSketch = style === 'sketch';
  const fontFamily = isSketch ? MONO_FONT : SANS_FONT;
  const radius = isSketch ? 6 : 10;

  const parts: string[] = [];
  parts.push(
    `<g class="sdc-node sdc-note-node" data-node-id="${escapeXml(node.id)}">`,
    `  <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${width}" height="${height}" rx="${radius}" fill="${tone.bg}" stroke="${fdeLayerInfo ? fdeLayerInfo.color : tone.border}" stroke-width="${fdeLayerInfo ? '1.6' : '1.25'}"${isSketch ? ' stroke-dasharray="8 3 3 3"' : ''} />`,
    `  <rect x="${(x + 1).toFixed(1)}" y="${(y + 1).toFixed(1)}" width="${width - 2}" height="30" rx="${Math.max(2, radius - 1)}" fill="${tone.headerBg}" />`,
    `  <rect x="${(x + 1).toFixed(1)}" y="${(y + 1).toFixed(1)}" width="4" height="${height - 2}" rx="2" fill="${tone.accent}" />`,
  );

  const titleText = truncateText(data.title || 'Note', width - 28, 12, isSketch);
  parts.push(
    `  <text x="${(x + 14).toFixed(1)}" y="${(y + 20).toFixed(1)}" font-family="${fontFamily}" font-size="12" font-weight="700" fill="${tone.titleColor}">${escapeXml(titleText)}</text>`,
  );

  const bodyText = data.body.trim();
  if (bodyText) {
    const startY = y + 48;
    const lineHeight = 15;
    const maxLines = Math.max(1, Math.floor((height - 54) / lineHeight));
    const lines = wrapText(bodyText, width - 28, 11, maxLines, isSketch);

    lines.forEach((line, idx) => {
      parts.push(
        `  <text x="${(x + 14).toFixed(1)}" y="${(startY + idx * lineHeight).toFixed(1)}" font-family="${fontFamily}" font-size="11" fill="#CBD5E1">${escapeXml(line)}</text>`,
      );
    });
  }

  parts.push('</g>');
  return parts.join('\n');
}

function renderFdeLegendSvg(
  canvasWidth: number,
  canvasHeight: number,
  usedLayers: Set<FdeLayerId>,
): string {
  const layersToShow =
    usedLayers.size > 0
      ? FDE_LAYERS.filter((layer) => usedLayers.has(layer.id))
      : FDE_LAYERS;

  const barHeight = 36;
  const barY = canvasHeight - barHeight - 16;
  const barPaddingX = 20;
  const barWidth = Math.max(240, canvasWidth - barPaddingX * 2);

  const parts: string[] = [];
  parts.push(
    '<g class="sdc-fde-legend">',
    `  <rect x="${barPaddingX}" y="${barY}" width="${barWidth}" height="${barHeight}" rx="8" fill="#0F172A" fill-opacity="0.92" stroke="#24324D" stroke-width="1" />`,
    `  <text x="${barPaddingX + 14}" y="${barY + 22}" font-family="${MONO_FONT}" font-size="9.5" font-weight="700" letter-spacing="0.6" fill="#94A3B8">FDE LENS</text>`,
  );

  let cursorX = barPaddingX + 86;
  const maxRight = barPaddingX + barWidth - 14;

  for (const layer of layersToShow) {
    const itemWidth = estimateTextWidth(layer.shortName, 10, false) + 26;
    if (cursorX + itemWidth > maxRight) {
      break;
    }

    parts.push(
      `  <circle cx="${(cursorX + 5).toFixed(1)}" cy="${(barY + 18).toFixed(1)}" r="4" fill="${layer.color}" />`,
      `  <text x="${(cursorX + 14).toFixed(1)}" y="${(barY + 21.5).toFixed(1)}" font-family="${SANS_FONT}" font-size="10" font-weight="500" fill="#CBD5E1">${escapeXml(layer.shortName)}</text>`,
    );

    cursorX += itemWidth;
  }

  parts.push('</g>');
  return parts.join('\n');
}

function renderGroupNodeSvg(node: DiagramNode, data: GroupNodeData): string {
  const rect = getNodeRect(node);
  const accent = data.accent || '#38BDF8';
  const dash = data.borderStyle === 'solid' ? '' : ' stroke-dasharray="8 6"';
  const opacity = data.fillOpacity ?? 0.05;
  const titleText = escapeXml(truncateText(data.label || 'Zone', rect.width - 40, 12, false));
  const subText = data.subtitle
    ? escapeXml(truncateText(data.subtitle, rect.width - 140, 10, true))
    : '';

  return [
    `<g class="sdc-group-node">`,
    `  <rect x="${rect.x.toFixed(1)}" y="${rect.y.toFixed(1)}" width="${rect.width.toFixed(1)}" height="${rect.height.toFixed(1)}" rx="14" fill="${accent}" fill-opacity="${opacity}" stroke="${accent}" stroke-opacity="0.5" stroke-width="1.5"${dash} />`,
    `  <circle cx="${(rect.x + 18).toFixed(1)}" cy="${(rect.y + 20).toFixed(1)}" r="4" fill="${accent}" />`,
    `  <text x="${(rect.x + 28).toFixed(1)}" y="${(rect.y + 24).toFixed(1)}" font-family="${SANS_FONT}" font-size="12" font-weight="700" fill="${accent}">${titleText}</text>`,
    subText
      ? `  <text x="${(rect.x + rect.width - 16).toFixed(1)}" y="${(rect.y + 23).toFixed(1)}" text-anchor="end" font-family="${MONO_FONT}" font-size="10" fill="#94A3B8">${subText}</text>`
      : '',
    '</g>',
  ]
    .filter(Boolean)
    .join('\n');
}

function renderImageNodeSvg(node: DiagramNode, data: ImageNodeData): string {
  const rect = getNodeRect(node);
  const radius = data.borderRadius ?? 10;
  const captionH = data.caption ? 26 : 0;
  const imgPad = data.showFrame ? 8 : 0;
  const imgW = Math.max(24, rect.width - imgPad * 2);
  const imgH = Math.max(24, rect.height - imgPad * 2 - captionH);
  const preserve = data.fit === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet';

  return [
    `<g class="sdc-image-node" opacity="${data.opacity ?? 1}">`,
    data.showFrame
      ? `  <rect x="${rect.x.toFixed(1)}" y="${rect.y.toFixed(1)}" width="${rect.width.toFixed(1)}" height="${rect.height.toFixed(1)}" rx="${radius}" fill="#1C1C20" stroke="#334155" stroke-width="1.4" />`
      : '',
    data.src
      ? `  <image href="${escapeXml(data.src)}" x="${(rect.x + imgPad).toFixed(1)}" y="${(rect.y + imgPad).toFixed(1)}" width="${imgW.toFixed(1)}" height="${imgH.toFixed(1)}" preserveAspectRatio="${preserve}" />`
      : '',
    data.caption
      ? `  <text x="${(rect.x + rect.width / 2).toFixed(1)}" y="${(rect.y + rect.height - 9).toFixed(1)}" text-anchor="middle" font-family="${SANS_FONT}" font-size="11" font-weight="500" fill="#CBD5E1">${escapeXml(truncateText(data.caption, rect.width - 16, 11, false))}</text>`
      : '',
    '</g>',
  ]
    .filter(Boolean)
    .join('\n');
}

export function generateDiagramSvg(
  project: SystemDesignProject,
  options?: DiagramSvgOptions,
): DiagramSvgResult {
  const background = options?.background ?? 'dark';
  const includeFdeLens =
    options?.includeFdeLens ?? project.visualSettings.showFdeInExport;
  const padding = options?.padding ?? DEFAULT_PADDING;
  const style = project.visualSettings.style;

  const nodeRectMap = new Map<string, NodeRect>();
  for (const node of project.nodes) {
    nodeRectMap.set(node.id, getNodeRect(node));
  }

  // Compute exact content bounding box across all nodes and edges
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  const isoExtra = style === 'isometric' ? 12 : 0;

  for (const node of project.nodes) {
    const rect = nodeRectMap.get(node.id);
    if (!rect) continue;

    const topBadgeExtra =
      node.type === 'componentNode' &&
      node.data.kind === 'component' &&
      node.data.isOptionalFuture
        ? 14
        : 0;

    minX = Math.min(minX, rect.x);
    minY = Math.min(minY, rect.y - topBadgeExtra);
    maxX = Math.max(maxX, rect.x + rect.width + isoExtra);
    maxY = Math.max(maxY, rect.y + rect.height + isoExtra);
  }

  for (const edge of project.edges) {
    const sourceRect = nodeRectMap.get(edge.source);
    const targetRect = nodeRectMap.get(edge.target);
    if (!sourceRect || !targetRect) continue;

    const geom = computeEdgeGeometry(sourceRect, targetRect, edge);
    for (const pt of geom.boundsPoints) {
      minX = Math.min(minX, pt.x - 40);
      minY = Math.min(minY, pt.y - 16);
      maxX = Math.max(maxX, pt.x + 40);
      maxY = Math.max(maxY, pt.y + 16);
    }
  }

  const hasContent =
    Number.isFinite(minX) &&
    Number.isFinite(minY) &&
    Number.isFinite(maxX) &&
    Number.isFinite(maxY);

  if (!hasContent) {
    minX = 0;
    minY = 0;
    maxX = 672;
    maxY = 352;
  }

  const hasTitle = project.title.trim().length > 0;
  const topReserve = hasTitle ? WATERMARK_TOP_OFFSET : 0;
  const bottomReserve = includeFdeLens ? FDE_LEGEND_HEIGHT : 0;

  const width = Math.max(
    420,
    Math.ceil(maxX - minX + padding * 2),
  );
  const height = Math.max(
    280,
    Math.ceil(maxY - minY + padding * 2 + topReserve + bottomReserve),
  );

  const offsetX = padding - minX;
  const offsetY = padding + topReserve - minY;

  const usedFdeLayers = new Set<FdeLayerId>();
  if (includeFdeLens) {
    for (const node of project.nodes) {
      if (node.data.kind === 'component' || node.data.kind === 'note') {
        const layer = node.data.fdeLayer;
        if (layer) {
          usedFdeLayers.add(layer);
        }
      }
    }
  }

  const groupSvgs: string[] = [];
  for (const node of project.nodes) {
    if (node.type === 'groupNode' && node.data.kind === 'group') {
      groupSvgs.push(renderGroupNodeSvg(node, node.data));
    }
  }

  const edgeSvgs: string[] = [];
  for (const edge of project.edges) {
    const sourceRect = nodeRectMap.get(edge.source);
    const targetRect = nodeRectMap.get(edge.target);
    if (!sourceRect || !targetRect) continue;
    edgeSvgs.push(renderEdgeSvg(edge, sourceRect, targetRect, style));
  }

  const nodeSvgs: string[] = [];
  for (const node of project.nodes) {
    if (node.type === 'componentNode' && node.data.kind === 'component') {
      nodeSvgs.push(renderComponentNodeSvg(node, node.data, style, includeFdeLens));
    } else if (node.type === 'noteNode' && node.data.kind === 'note') {
      nodeSvgs.push(renderNoteNodeSvg(node, node.data, style, includeFdeLens));
    } else if (node.type === 'imageNode' && node.data.kind === 'image') {
      nodeSvgs.push(renderImageNodeSvg(node, node.data));
    }
  }

  const defs = [
    '<defs>',
    '  <pattern id="sdc-dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">',
    '    <circle cx="2" cy="2" r="1" fill="#2A2D38" />',
    '  </pattern>',
    '  <marker id="sdc-arrow-end" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">',
    '    <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#60A5FA" />',
    '  </marker>',
    '  <marker id="sdc-arrow-start" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto">',
    '    <path d="M 9 1.5 L 1 5 L 9 8.5 z" fill="#60A5FA" />',
    '  </marker>',
    '  <marker id="sdc-arrow-end-muted" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">',
    '    <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#A78BFA" />',
    '  </marker>',
    '  <marker id="sdc-arrow-start-muted" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto">',
    '    <path d="M 9 1.5 L 1 5 L 9 8.5 z" fill="#A78BFA" />',
    '  </marker>',
    '  <filter id="sdc-iso-shadow" x="-15%" y="-15%" width="140%" height="145%">',
    '    <feDropShadow dx="4" dy="8" stdDeviation="6" flood-color="#020617" flood-opacity="0.5" />',
    '  </filter>',
    '</defs>',
  ].join('\n');

  const backgroundLayer =
    background === 'dark'
      ? [
          `<rect width="${width}" height="${height}" fill="#141519" />`,
          `<rect width="${width}" height="${height}" fill="url(#sdc-dot-grid)" opacity="0.8" />`,
        ].join('\n')
      : '';

  const watermarkLayer = hasTitle
    ? [
        '<g class="sdc-title-watermark">',
        `  <text x="24" y="30" font-family="${SANS_FONT}" font-size="14" font-weight="700" fill="#E2E8F0" fill-opacity="0.88">${escapeXml(truncateText(project.title, width - 48, 14, false))}</text>`,
        `  <text x="24" y="45" font-family="${MONO_FONT}" font-size="9.5" letter-spacing="0.6" fill="#64748B">SYSTEM DESIGN CANVAS · ${style.toUpperCase()}</text>`,
        '</g>',
      ].join('\n')
    : '';

  const legendLayer = includeFdeLens
    ? renderFdeLegendSvg(width, height, usedFdeLayers)
    : '';

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(project.title || 'System Design Diagram')}">`,
    defs,
    backgroundLayer,
    watermarkLayer,
    `<g transform="translate(${offsetX.toFixed(1)}, ${offsetY.toFixed(1)})">`,
    ...groupSvgs,
    ...edgeSvgs,
    ...nodeSvgs,
    '</g>',
    legendLayer,
    '</svg>',
  ]
    .filter(Boolean)
    .join('\n');

  return { svg, width, height };
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadTextFile(
  content: string,
  filename: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType });
  triggerBlobDownload(blob, filename);
}

export function exportProjectJson(project: SystemDesignProject): void {
  const slug = sanitizeFilename(project.title);
  const json = serializeProject(project);
  downloadTextFile(json, `${slug}.sdc.json`, 'application/json;charset=utf-8');
}

export function exportProjectSvg(
  project: SystemDesignProject,
  options?: { background?: 'dark' | 'transparent'; includeFdeLens?: boolean },
): void {
  const slug = sanitizeFilename(project.title);
  const { svg } = generateDiagramSvg(project, options);
  downloadTextFile(svg, `${slug}.svg`, 'image/svg+xml;charset=utf-8');
}

export async function exportProjectPng(
  project: SystemDesignProject,
  options?: DiagramPngOptions,
): Promise<void> {
  const scale = Math.max(1, options?.scale ?? 2);
  const { svg, width, height } = generateDiagramSvg(project, {
    background: options?.background,
    includeFdeLens: options?.includeFdeLens,
  });

  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => resolve(image);
      image.onerror = () =>
        reject(new Error('Failed to render diagram SVG into an image.'));
      image.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context for PNG export.');
    }

    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Canvas failed to encode PNG blob.'));
          }
        },
        'image/png',
        1,
      );
    });

    const slug = sanitizeFilename(project.title);
    triggerBlobDownload(pngBlob, `${slug}.png`);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
