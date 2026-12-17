import React from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalSpaceAround,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalSpaceAround,
  ArrowLeftRight,
  BoxSelect,
  Copy,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { FDE_LAYERS } from '../data/fdeLayers';
import type {
  ComponentCategoryId,
  ComponentNodeData,
  DiagramEdge,
  DiagramEdgeData,
  DiagramNode,
  EdgeDirection,
  EdgeLineStyle,
  EdgeRouting,
  FdeLayerId,
  GroupNodeData,
  ImageNodeData,
  NoteNodeData,
} from '../types/diagram';

const ACCENT_PRESETS = [
  '#38BDF8',
  '#818CF8',
  '#34D399',
  '#F59E0B',
  '#F472B6',
  '#2DD4BF',
  '#A78BFA',
  '#FB7185',
];

interface DetailsInspectorProps {
  isOpen: boolean;
  selectedNode: DiagramNode | null;
  selectedEdge: DiagramEdge | null;
  multiSelectCount: number;
  selectedNodeCount: number;
  onCloseDrawer: () => void;
  onUpdateNodeData: (
    nodeId: string,
    patch:
      | Partial<ComponentNodeData>
      | Partial<NoteNodeData>
      | Partial<ImageNodeData>
      | Partial<GroupNodeData>,
  ) => void;
  onUpdateEdgeData: (edgeId: string, patch: Partial<DiagramEdgeData>) => void;
  onReverseEdge: (edgeId: string) => void;
  onDuplicateNode: (nodeId: string) => void;
  onDuplicateEdge: (edgeId: string) => void;
  onDuplicateSelected: () => void;
  onCopySelected: () => void;
  onDeleteSelected: () => void;
  onAlignNodes: (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => void;
  onDistributeNodes: (axis: 'horizontal' | 'vertical') => void;
  onGroupSelected: () => void;
}

export const DetailsInspector: React.FC<DetailsInspectorProps> = ({
  isOpen,
  selectedNode,
  selectedEdge,
  multiSelectCount,
  selectedNodeCount,
  onCloseDrawer,
  onUpdateNodeData,
  onUpdateEdgeData,
  onReverseEdge,
  onDuplicateNode,
  onDuplicateEdge,
  onDuplicateSelected,
  onCopySelected,
  onDeleteSelected,
  onAlignNodes,
  onDistributeNodes,
  onGroupSelected,
}) => {
  const renderEmpty = () => (
    <div className="inspector-empty">
      <h3>Details Inspector</h3>
      <p>
        Select any component, connection, or note on the canvas to edit its architecture details,
        rationale, tradeoffs, and FDE project layer.
      </p>
      <ul className="inspector-hints">
        <li>
          <strong>Add components:</strong> Drag from the left library or click an item to place it
          near center.
        </li>
        <li>
          <strong>Connect:</strong> Hover a component and drag from an output dot (right/bottom) to
          an input dot (left/top).
        </li>
        <li>
          <strong>Explain tradeoffs:</strong> Use the rationale fields to record why you chose a
          component and what would make you revisit it.
        </li>
        <li>
          <strong>FDE Lens:</strong> Press <span className="kbd">L</span> to highlight how each
          technical layer connects to discovery, co-design, integration, and handoff.
        </li>
      </ul>
    </div>
  );

  const renderMultiSelect = () => (
    <div className="inspector-multi">
      <h3>{multiSelectCount} items selected</h3>
      <p>Align, distribute, wrap in a VPC/Zone frame, or delete the selection together.</p>

      {selectedNodeCount >= 2 && (
        <>
          <div className="field-group">
            <span className="field-label">
              <span>Align nodes</span>
            </span>
            <div className="align-grid">
              <button type="button" className="btn btn-sm" onClick={() => onAlignNodes('left')} title="Align Left">
                <AlignStartVertical size={14} />
              </button>
              <button type="button" className="btn btn-sm" onClick={() => onAlignNodes('center')} title="Align Center X">
                <AlignCenterVertical size={14} />
              </button>
              <button type="button" className="btn btn-sm" onClick={() => onAlignNodes('right')} title="Align Right">
                <AlignEndVertical size={14} />
              </button>
              <button type="button" className="btn btn-sm" onClick={() => onAlignNodes('top')} title="Align Top">
                <AlignStartHorizontal size={14} />
              </button>
              <button type="button" className="btn btn-sm" onClick={() => onAlignNodes('middle')} title="Align Middle Y">
                <AlignCenterHorizontal size={14} />
              </button>
              <button type="button" className="btn btn-sm" onClick={() => onAlignNodes('bottom')} title="Align Bottom">
                <AlignEndHorizontal size={14} />
              </button>
            </div>
          </div>

          {selectedNodeCount >= 3 && (
            <div className="field-group">
              <span className="field-label">
                <span>Distribute evenly</span>
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => onDistributeNodes('horizontal')}
                >
                  <AlignHorizontalSpaceAround size={14} />
                  <span>Horizontal</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => onDistributeNodes('vertical')}
                >
                  <AlignVerticalSpaceAround size={14} />
                  <span>Vertical</span>
                </button>
              </div>
            </div>
          )}

          <div className="field-group">
            <button
              type="button"
              className="btn btn-sm btn-primary"
              style={{ width: '100%' }}
              onClick={onGroupSelected}
            >
              <BoxSelect size={14} aria-hidden="true" />
              <span>Wrap in Zone / VPC Frame</span>
            </button>
          </div>
        </>
      )}

      <div className="field-group" style={{ display: 'flex', gap: 6 }}>
        <button
          type="button"
          className="btn btn-sm"
          style={{ flex: 1 }}
          onClick={onCopySelected}
          title="Copy selected items & connecting lines (Ctrl+C)"
        >
          <Copy size={13} aria-hidden="true" />
          <span>Copy</span>
        </button>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          style={{ flex: 1 }}
          onClick={onDuplicateSelected}
          title="Duplicate selected items & connecting lines (Ctrl+D)"
        >
          <Copy size={13} aria-hidden="true" />
          <span>Duplicate All</span>
        </button>
      </div>

      <button
        type="button"
        className="btn btn-danger"
        style={{ width: '100%' }}
        onClick={onDeleteSelected}
      >
        <Trash2 size={14} aria-hidden="true" />
        <span>Delete {multiSelectCount} items</span>
      </button>
    </div>
  );

  const renderComponentInspector = (node: DiagramNode, data: ComponentNodeData) => (
    <div>
      <div className="field-group">
        <label className="field-label" htmlFor="insp-label">
          <span>Display name</span>
          <span className="field-hint">{data.label.length}/60</span>
        </label>
        <input
          id="insp-label"
          type="text"
          className="field-input"
          value={data.label}
          maxLength={60}
          onChange={(e) => onUpdateNodeData(node.id, { label: e.target.value })}
          placeholder="e.g. Ticket API"
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="insp-tech">
          <span>Technology / implementation</span>
          <span className="field-hint">Shown on card</span>
        </label>
        <input
          id="insp-tech"
          type="text"
          className="field-input"
          value={data.technology}
          maxLength={48}
          onChange={(e) => onUpdateNodeData(node.id, { technology: e.target.value })}
          placeholder="e.g. React, FastAPI, SQLite, Rules engine"
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="insp-resp">
          <span>Responsibility</span>
          <span className="field-hint">What this part does</span>
        </label>
        <textarea
          id="insp-resp"
          className="field-textarea"
          value={data.responsibility}
          maxLength={240}
          onChange={(e) => onUpdateNodeData(node.id, { responsibility: e.target.value })}
          placeholder="Concise summary of what this component owns..."
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="insp-why">
          <span>Why this choice fits</span>
          <span className="field-hint">Design rationale</span>
        </label>
        <textarea
          id="insp-why"
          className="field-textarea"
          value={data.whyChoice}
          onChange={(e) => onUpdateNodeData(node.id, { whyChoice: e.target.value })}
          placeholder="Why this choice? e.g. Fast local setup, predictable behavior..."
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="insp-tradeoff">
          <span>Tradeoff or limitation</span>
        </label>
        <textarea
          id="insp-tradeoff"
          className="field-textarea"
          value={data.tradeoff}
          onChange={(e) => onUpdateNodeData(node.id, { tradeoff: e.target.value })}
          placeholder="What limitation does this introduce, and when would you revisit it?"
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="insp-assumption">
          <span>Assumption or constraint</span>
        </label>
        <textarea
          id="insp-assumption"
          className="field-textarea"
          value={data.assumption}
          onChange={(e) => onUpdateNodeData(node.id, { assumption: e.target.value })}
          placeholder="e.g. Single-region prototype, synthetic data only..."
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="insp-fde">
          <span>FDE connection / project layer</span>
        </label>
        <select
          id="insp-fde"
          className="field-select"
          value={data.fdeLayer}
          onChange={(e) =>
            onUpdateNodeData(node.id, { fdeLayer: e.target.value as FdeLayerId | '' })
          }
        >
          <option value="">None (unassigned)</option>
          {FDE_LAYERS.map((layer) => (
            <option key={layer.id} value={layer.id}>
              L{layer.order}: {layer.name} — {layer.fdeFocus}
            </option>
          ))}
        </select>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="insp-cat">
          <span>Category override</span>
        </label>
        <select
          id="insp-cat"
          className="field-select"
          value={data.categoryOverride || data.category}
          onChange={(e) =>
            onUpdateNodeData(node.id, {
              categoryOverride: e.target.value as ComponentCategoryId,
            })
          }
        >
          {CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      <div className="field-group">
        <span className="field-label">
          <span>Accent color override</span>
          {data.accentOverride ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ height: 20, padding: '0 6px', fontSize: 11 }}
              onClick={() => onUpdateNodeData(node.id, { accentOverride: undefined })}
            >
              Reset
            </button>
          ) : null}
        </span>
        <div className="color-swatches" role="group" aria-label="Accent color presets">
          {ACCENT_PRESETS.map((color) => (
            <button
              key={color}
              type="button"
              className={`color-swatch-btn ${data.accentOverride === color ? 'active' : ''}`}
              style={{ backgroundColor: color }}
              onClick={() => onUpdateNodeData(node.id, { accentOverride: color })}
              aria-label={`Set accent color ${color}`}
            />
          ))}
        </div>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="insp-custom-icon">
          <span>Custom web icon / image URL</span>
          {data.customIconUrl ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ height: 20, padding: '0 6px', fontSize: 11 }}
              onClick={() => onUpdateNodeData(node.id, { customIconUrl: undefined })}
            >
              Reset
            </button>
          ) : null}
        </label>
        <input
          id="insp-custom-icon"
          type="url"
          className="field-input"
          value={data.customIconUrl ?? ''}
          onChange={(e) =>
            onUpdateNodeData(node.id, {
              customIconUrl: e.target.value.trim() || undefined,
            })
          }
          placeholder="https://api.iconify.design/logos/aws.svg"
        />
      </div>

      <div className="field-group">
        <label className="field-checkbox-row">
          <input
            type="checkbox"
            checked={Boolean(data.isOptionalFuture)}
            onChange={(e) =>
              onUpdateNodeData(node.id, {
                isOptionalFuture: e.target.checked,
                optionalBadge: e.target.checked
                  ? data.optionalBadge || 'Later if justified'
                  : undefined,
              })
            }
          />
          <span>Mark as optional / future component (dashed)</span>
        </label>
      </div>

      <div className="field-group">
        <label className="field-checkbox-row">
          <input
            type="checkbox"
            checked={Boolean(data.locked)}
            onChange={(e) => onUpdateNodeData(node.id, { locked: e.target.checked })}
          />
          <span>Lock position on canvas</span>
        </label>
      </div>

      <div className="inspector-actions">
        <button
          type="button"
          className="btn btn-sm"
          style={{ flex: 1 }}
          onClick={() => onDuplicateNode(node.id)}
        >
          <Copy size={13} aria-hidden="true" />
          <span>Duplicate</span>
        </button>
        <button
          type="button"
          className="btn btn-sm btn-danger"
          style={{ flex: 1 }}
          onClick={onDeleteSelected}
        >
          <Trash2 size={13} aria-hidden="true" />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );

  const renderNoteInspector = (node: DiagramNode, data: NoteNodeData) => (
    <div>
      <div className="field-group">
        <label className="field-label" htmlFor="note-title">
          <span>Note title</span>
        </label>
        <input
          id="note-title"
          type="text"
          className="field-input"
          value={data.title}
          maxLength={70}
          onChange={(e) => onUpdateNodeData(node.id, { title: e.target.value })}
          placeholder="e.g. Tradeoff note"
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="note-body">
          <span>Note content</span>
        </label>
        <textarea
          id="note-body"
          className="field-textarea"
          style={{ minHeight: 110 }}
          value={data.body}
          onChange={(e) => onUpdateNodeData(node.id, { body: e.target.value })}
          placeholder="Add context, rationale, or caveats for viewers..."
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="note-tone">
          <span>Callout tone</span>
        </label>
        <select
          id="note-tone"
          className="field-select"
          value={data.tone}
          onChange={(e) =>
            onUpdateNodeData(node.id, {
              tone: e.target.value as NoteNodeData['tone'],
            })
          }
        >
          <option value="amber">Amber (Caveat / Prototype notice)</option>
          <option value="blue">Blue (Workflow / Rationale)</option>
          <option value="emerald">Emerald (Evaluation / Guardrail)</option>
          <option value="slate">Slate (Neutral annotation)</option>
        </select>
      </div>

      <div className="inspector-actions">
        <button
          type="button"
          className="btn btn-sm"
          style={{ flex: 1 }}
          onClick={() => onDuplicateNode(node.id)}
        >
          <Copy size={13} aria-hidden="true" />
          <span>Duplicate</span>
        </button>
        <button
          type="button"
          className="btn btn-sm btn-danger"
          style={{ flex: 1 }}
          onClick={onDeleteSelected}
        >
          <Trash2 size={13} aria-hidden="true" />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );

  const renderImageInspector = (node: DiagramNode, data: ImageNodeData) => (
    <div>
      <div className="field-group">
        <label className="field-label" htmlFor="img-src">
          <span>Image URL / Data Source</span>
        </label>
        <input
          id="img-src"
          type="text"
          className="field-input"
          value={data.src}
          onChange={(e) => onUpdateNodeData(node.id, { src: e.target.value })}
          placeholder="https://example.com/architecture.png"
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="img-caption">
          <span>Caption</span>
        </label>
        <input
          id="img-caption"
          type="text"
          className="field-input"
          value={data.caption}
          maxLength={80}
          onChange={(e) => onUpdateNodeData(node.id, { caption: e.target.value })}
          placeholder="Optional caption below image"
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="img-fit">
          <span>Image scaling</span>
        </label>
        <select
          id="img-fit"
          className="field-select"
          value={data.fit}
          onChange={(e) =>
            onUpdateNodeData(node.id, { fit: e.target.value as 'contain' | 'cover' })
          }
        >
          <option value="contain">Contain (preserve full image)</option>
          <option value="cover">Cover (fill frame)</option>
        </select>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="img-radius">
          <span>Corner radius</span>
          <span className="field-hint">{data.borderRadius ?? 10}px</span>
        </label>
        <input
          id="img-radius"
          type="range"
          min={0}
          max={28}
          value={data.borderRadius ?? 10}
          onChange={(e) =>
            onUpdateNodeData(node.id, { borderRadius: Number(e.target.value) })
          }
          style={{ width: '100%' }}
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="img-opacity">
          <span>Opacity</span>
          <span className="field-hint">{Math.round((data.opacity ?? 1) * 100)}%</span>
        </label>
        <input
          id="img-opacity"
          type="range"
          min={20}
          max={100}
          value={Math.round((data.opacity ?? 1) * 100)}
          onChange={(e) =>
            onUpdateNodeData(node.id, { opacity: Number(e.target.value) / 100 })
          }
          style={{ width: '100%' }}
        />
      </div>

      <div className="field-group">
        <label className="field-checkbox-row">
          <input
            type="checkbox"
            checked={Boolean(data.showFrame)}
            onChange={(e) => onUpdateNodeData(node.id, { showFrame: e.target.checked })}
          />
          <span>Show dark card frame &amp; border</span>
        </label>
      </div>

      <div className="field-group">
        <label className="field-checkbox-row">
          <input
            type="checkbox"
            checked={Boolean(data.locked)}
            onChange={(e) => onUpdateNodeData(node.id, { locked: e.target.checked })}
          />
          <span>Lock position &amp; size</span>
        </label>
      </div>

      <div className="inspector-actions">
        <button
          type="button"
          className="btn btn-sm"
          style={{ flex: 1 }}
          onClick={() => onDuplicateNode(node.id)}
        >
          <Copy size={13} aria-hidden="true" />
          <span>Duplicate</span>
        </button>
        <button
          type="button"
          className="btn btn-sm btn-danger"
          style={{ flex: 1 }}
          onClick={onDeleteSelected}
        >
          <Trash2 size={13} aria-hidden="true" />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );

  const renderGroupInspector = (node: DiagramNode, data: GroupNodeData) => (
    <div>
      <div className="field-group">
        <label className="field-label" htmlFor="grp-label">
          <span>Zone / Boundary label</span>
        </label>
        <input
          id="grp-label"
          type="text"
          className="field-input"
          value={data.label}
          maxLength={70}
          onChange={(e) => onUpdateNodeData(node.id, { label: e.target.value })}
          placeholder="e.g. AWS us-east-1 VPC"
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="grp-sub">
          <span>Subtitle / metadata</span>
        </label>
        <input
          id="grp-sub"
          type="text"
          className="field-input"
          value={data.subtitle}
          maxLength={80}
          onChange={(e) => onUpdateNodeData(node.id, { subtitle: e.target.value })}
          placeholder="e.g. Private Subnet · 3 AZs"
        />
      </div>

      <div className="field-group">
        <span className="field-label">
          <span>Zone accent color</span>
        </span>
        <div className="color-swatches" role="group" aria-label="Zone accent color">
          {ACCENT_PRESETS.map((color) => (
            <button
              key={color}
              type="button"
              className={`color-swatch-btn ${data.accent === color ? 'active' : ''}`}
              style={{ backgroundColor: color }}
              onClick={() => onUpdateNodeData(node.id, { accent: color })}
              aria-label={`Set zone accent ${color}`}
            />
          ))}
        </div>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="grp-border">
          <span>Border style</span>
        </label>
        <select
          id="grp-border"
          className="field-select"
          value={data.borderStyle}
          onChange={(e) =>
            onUpdateNodeData(node.id, {
              borderStyle: e.target.value as 'dashed' | 'solid',
            })
          }
        >
          <option value="dashed">Dashed (Logical boundary)</option>
          <option value="solid">Solid (Network / Region perimeter)</option>
        </select>
      </div>

      <div className="field-group">
        <label className="field-checkbox-row">
          <input
            type="checkbox"
            checked={Boolean(data.locked)}
            onChange={(e) => onUpdateNodeData(node.id, { locked: e.target.checked })}
          />
          <span>Lock zone position &amp; size</span>
        </label>
      </div>

      <div className="inspector-actions">
        <button
          type="button"
          className="btn btn-sm"
          style={{ flex: 1 }}
          onClick={() => onDuplicateNode(node.id)}
        >
          <Copy size={13} aria-hidden="true" />
          <span>Duplicate</span>
        </button>
        <button
          type="button"
          className="btn btn-sm btn-danger"
          style={{ flex: 1 }}
          onClick={onDeleteSelected}
        >
          <Trash2 size={13} aria-hidden="true" />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );

  const renderEdgeInspector = (edge: DiagramEdge) => {
    const data = edge.data;
    return (
      <div>
        <div className="field-group">
          <label className="field-label" htmlFor="edge-label">
            <span>Label / protocol</span>
            <span className="field-hint">Shown on line</span>
          </label>
          <input
            id="edge-label"
            type="text"
            className="field-input"
            value={data.label}
            maxLength={48}
            onChange={(e) => onUpdateEdgeData(edge.id, { label: e.target.value })}
            placeholder="e.g. HTTPS, REST, gRPC, publishes event"
          />
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="edge-payload">
            <span>Data or event passed</span>
          </label>
          <textarea
            id="edge-payload"
            className="field-textarea"
            value={data.payload}
            onChange={(e) => onUpdateEdgeData(edge.id, { payload: e.target.value })}
            placeholder="Describe the request payload, response, or event schema..."
          />
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="edge-direction">
            <span>Arrow direction</span>
          </label>
          <select
            id="edge-direction"
            className="field-select"
            value={data.direction}
            onChange={(e) =>
              onUpdateEdgeData(edge.id, {
                direction: e.target.value as EdgeDirection,
              })
            }
          >
            <option value="forward">Forward (Source → Target)</option>
            <option value="bidirectional">Bidirectional (Source ↔ Target)</option>
            <option value="none">No arrowheads</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="edge-style">
            <span>Line style</span>
          </label>
          <select
            id="edge-style"
            className="field-select"
            value={data.lineStyle}
            onChange={(e) =>
              onUpdateEdgeData(edge.id, {
                lineStyle: e.target.value as EdgeLineStyle,
              })
            }
          >
            <option value="solid">Solid (active request / sync)</option>
            <option value="dashed">Dashed (async / optional / future)</option>
            <option value="dotted">Dotted (telemetry / reference)</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="edge-routing">
            <span>Connector routing</span>
          </label>
          <select
            id="edge-routing"
            className="field-select"
            value={data.routing ?? 'smoothstep'}
            onChange={(e) =>
              onUpdateEdgeData(edge.id, {
                routing: e.target.value as EdgeRouting,
              })
            }
          >
            <option value="smoothstep">Rounded Elbow (Smooth Step)</option>
            <option value="bezier">Smooth Curve (Bezier)</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-checkbox-row">
            <input
              type="checkbox"
              checked={data.animated !== false}
              onChange={(e) =>
                onUpdateEdgeData(edge.id, {
                  animated: e.target.checked,
                })
              }
            />
            <span>Animate live data packets along flow</span>
          </label>
        </div>

        <div className="field-group">
          <label className="field-checkbox-row">
            <input
              type="checkbox"
              checked={Boolean(data.isOptionalFuture)}
              onChange={(e) =>
                onUpdateEdgeData(edge.id, {
                  isOptionalFuture: e.target.checked,
                  lineStyle: e.target.checked ? 'dashed' : data.lineStyle,
                })
              }
            />
            <span>Mark connection as optional / later</span>
          </label>
        </div>

        <div className="inspector-actions">
          <button
            type="button"
            className="btn btn-sm"
            style={{ flex: 1 }}
            onClick={() => onDuplicateEdge(edge.id)}
            title="Duplicate this connection (Ctrl+D)"
          >
            <Copy size={13} aria-hidden="true" />
            <span>Duplicate</span>
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{ flex: 1 }}
            onClick={() => onReverseEdge(edge.id)}
          >
            <ArrowLeftRight size={13} aria-hidden="true" />
            <span>Reverse</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-danger"
            onClick={onDeleteSelected}
            title="Delete connection"
            aria-label="Delete connection"
          >
            <Trash2 size={13} aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  };

  const panelTitle = selectedEdge
    ? 'Connection'
    : selectedNode
      ? selectedNode.data.kind === 'note'
        ? 'Note / Callout'
        : selectedNode.data.kind === 'image'
          ? 'Image / Media'
          : selectedNode.data.kind === 'group'
            ? 'Architecture Zone'
            : 'Component'
      : 'Inspector';

  return (
    <aside
      className={`sidebar-right ${isOpen ? 'open' : ''}`}
      aria-label="Details inspector"
    >
      <div className="sidebar-header">
        <h2 className="sidebar-title">{panelTitle}</h2>
        <button
          type="button"
          className="btn btn-ghost btn-icon btn-sm drawer-toggle-btn"
          onClick={onCloseDrawer}
          aria-label="Close details inspector"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      <div className="sidebar-body">
        {multiSelectCount > 1
          ? renderMultiSelect()
          : selectedEdge
            ? renderEdgeInspector(selectedEdge)
            : selectedNode
              ? selectedNode.data.kind === 'component'
                ? renderComponentInspector(selectedNode, selectedNode.data)
                : selectedNode.data.kind === 'note'
                  ? renderNoteInspector(selectedNode, selectedNode.data)
                  : selectedNode.data.kind === 'image'
                    ? renderImageInspector(selectedNode, selectedNode.data)
                    : renderGroupInspector(selectedNode, selectedNode.data)
              : renderEmpty()}
      </div>
    </aside>
  );
};
