import React from 'react';
import {
  Layers,
  Link2,
  Check,
  X,
  Trash2
} from 'lucide-react';
import { ResearchNode } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

interface GroupCardProps {
  node: ResearchNode;
}

export const GroupCard: React.FC<GroupCardProps> = ({ node }) => {
  const {
    edges,
    selectedNodeId,
    setSelectedNodeId,
    deleteNode,
    acceptSuggestedEdge,
    rejectSuggestedEdge
  } = useWorkspaceStore();

  const isSelected = selectedNodeId === node.id;
  const suggestedEdges = edges.filter((e) => e.suggested);

  return (
    <div
      id={`card-${node.id}`}
      onClick={() => setSelectedNodeId(node.id)}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', node.id); }}
      className="relative group rounded-lg p-3 transition-all duration-150 cursor-grab active:cursor-grabbing select-none card-glow-amber"
      style={{
        backgroundColor: 'var(--surface-2)',
        borderLeft: '4px solid #F2A93B',
        border: isSelected ? '1.5px solid var(--amber)' : '1px solid var(--border)',
        borderLeftWidth: '4px',
        borderLeftColor: '#F2A93B',
        boxShadow: isSelected ? '0 0 0 2px rgba(242,169,59,0.25)' : undefined,
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ backgroundColor: 'rgba(242,169,59,0.2)' }}
          >
            <Layers className="w-3.5 h-3.5" style={{ color: '#F2A93B' }} strokeWidth={1.75} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#F2A93B' }}>
            Topic Cluster
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded transition-colors hover:opacity-80"
          style={{ color: 'var(--text-faint)' }}
          title="Remove group"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Title & Summary */}
      <h4 className="font-semibold text-xs line-clamp-1 leading-snug mb-1" style={{ color: 'var(--text)' }}>
        {node.title}
      </h4>
      <p className="text-[11px] line-clamp-2 leading-relaxed mb-2.5" style={{ color: 'var(--text-muted)' }}>
        {node.summary}
      </p>

      {/* Suggested Links */}
      {suggestedEdges.length > 0 && (
        <div
          className="rounded-lg p-2.5 space-y-1.5 mb-2"
          style={{
            backgroundColor: 'rgba(242,169,59,0.06)',
            border: '1px solid rgba(242,169,59,0.2)',
          }}
        >
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest" style={{ color: '#F2A93B' }}>
            <Link2 className="w-3 h-3" style={{ color: '#F2A93B' }} strokeWidth={1.75} />
            <span>Suggested Link</span>
          </div>

          {suggestedEdges.slice(0, 2).map((edge) => (
            <div
              key={edge.id}
              className="flex items-center justify-between gap-1.5 p-2 rounded-lg text-xs"
              style={{
                backgroundColor: 'var(--surface-2)',
                border: '1px solid var(--border)',
              }}
            >
              <span className="font-mono truncate max-w-[130px] text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {edge.label || 'Candidate Link'}
              </span>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); acceptSuggestedEdge(edge.id); }}
                  className="flex items-center gap-0.5 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: '#2EC4B6', color: 'var(--bg)' }}
                  title="Accept"
                >
                  <Check className="w-3 h-3" strokeWidth={2} />
                  <span>Accept</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); rejectSuggestedEdge(edge.id); }}
                  className="p-1 rounded-md transition-all cursor-pointer hover:opacity-80"
                  style={{ color: '#FF6B5B', border: '1px solid rgba(255,107,91,0.4)' }}
                  title="Reject"
                >
                  <X className="w-3 h-3" strokeWidth={2} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="pt-2 flex items-center justify-between text-[10px]" style={{ borderTop: '1px solid var(--border)' }}>
        <span className="font-mono font-semibold" style={{ color: '#F2A93B' }}>Clusterer</span>
        <span
          className="px-2 py-0.5 rounded-md font-mono font-bold"
          style={{
            backgroundColor: 'rgba(242,169,59,0.12)',
            color: '#F2A93B',
            border: '1px solid rgba(242,169,59,0.25)',
          }}
        >
          Mapped
        </span>
      </div>
    </div>
  );
};
