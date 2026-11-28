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

  // Find suggested edges related to this group or connected nodes
  const suggestedEdges = edges.filter((e) => e.suggested);

  return (
    <div
      id={`card-${node.id}`}
      onClick={() => setSelectedNodeId(node.id)}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', node.id);
      }}
      className={`relative group bg-surface-2 rounded-card border-l-[3px] border-l-accent-amber border border-border p-3 transition-colors duration-120 hover:bg-surface-3 hover:border-border-strong cursor-grab active:cursor-grabbing select-none ${
        isSelected ? 'border-accent-amber ring-1 ring-accent-amber' : ''
      }`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-accent-amber" strokeWidth={1.75} />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
            Topic Cluster
          </span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteNode(node.id);
          }}
          className="p-1 rounded text-text-faint hover:text-accent-coral transition-colors"
          title="Remove group"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Title & Summary */}
      <h4 className="font-medium text-xs text-text line-clamp-1 leading-snug mb-1">
        {node.title}
      </h4>
      <p className="text-[11px] text-text-muted line-clamp-2 leading-relaxed mb-2.5">
        {node.summary}
      </p>

      {/* Suggested Relationship Link Section */}
      {suggestedEdges.length > 0 && (
        <div className="bg-surface border border-border rounded-card p-2 space-y-1.5 mb-2">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-text-muted uppercase tracking-wider">
            <Link2 className="w-3 h-3 text-accent-amber" strokeWidth={1.75} />
            <span>Suggested Link</span>
          </div>

          {suggestedEdges.slice(0, 2).map((edge) => (
            <div
              key={edge.id}
              className="flex items-center justify-between gap-1.5 bg-surface-2 p-1.5 rounded-card border border-border text-xs"
            >
              <span className="font-mono text-text-muted truncate max-w-[130px] text-[11px]">
                {edge.label || 'Candidate Link'}
              </span>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    acceptSuggestedEdge(edge.id);
                  }}
                  className="flex items-center gap-0.5 px-2 py-0.5 rounded bg-accent-teal hover:bg-[#28B0A3] text-bg text-[10px] font-medium transition-colors cursor-pointer"
                  title="Accept candidate link"
                >
                  <Check className="w-3 h-3" strokeWidth={2} />
                  <span>Accept</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    rejectSuggestedEdge(edge.id);
                  }}
                  className="p-0.5 rounded text-accent-coral border border-accent-coral/40 hover:bg-accent-coral/10 transition-colors cursor-pointer"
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
      <div className="pt-2 border-t border-border flex items-center justify-between text-[10px] text-text-faint">
        <span className="font-mono">By Clusterer</span>
        <span className="px-1.5 py-0.5 rounded bg-surface border border-border text-text-faint font-mono">
          Mapped
        </span>
      </div>
    </div>
  );
};
