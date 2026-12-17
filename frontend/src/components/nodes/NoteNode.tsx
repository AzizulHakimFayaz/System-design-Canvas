import React from 'react';
import { StickyNote } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';
import type { NoteNodeData } from '../../types/diagram';

export const NoteNode: React.FC<NodeProps> = ({ data, selected }) => {
  const note = data as NoteNodeData;
  const toneClass = note.tone ? `tone-${note.tone}` : '';

  return (
    <div
      className={`note-node ${toneClass} ${selected ? 'selected' : ''}`}
      role="group"
      aria-label={`Note: ${note.title || 'Untitled note'}`}
    >
      <div className="note-node-title">
        <StickyNote size={13} aria-hidden="true" />
        <span>{note.title || 'Note'}</span>
      </div>
      <div className="note-node-body">
        {note.body || 'Click to edit note details in the inspector.'}
      </div>
    </div>
  );
};
