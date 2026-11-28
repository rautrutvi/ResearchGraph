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
      className="relative group rounded-xl p-3.5 transition-all duration-150 cursor-grab active:cursor-grabbing select-none card-enter shadow-lg"
      style={{
        backgroundColor: '#361F0A',
        border: isSelected ? '2.5px solid #FFFFFF' : '2px solid #D97706',
        borderLeft: '5px solid #FBBF24',
        boxShadow: isSelected ? '0 0 16px rgba(251,191,36,0.6)' : '0 4px 12px rgba(0,0,0,0.3)',
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center font-bold"
            style={{ backgroundColor: '#78350F', color: '#FEF3C7' }}
          >
            <Layers className="w-4 h-4 text-amber-300" strokeWidth={2} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
            Topic Cluster
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded text-amber-300 hover:text-red-300 transition-colors"
          title="Remove group"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Title & Summary */}
      <h4 className="font-bold text-xs text-white line-clamp-1 leading-snug mb-1">
        {node.title}
      </h4>
      <p className="text-[11px] line-clamp-2 leading-relaxed mb-2.5 text-amber-100">
        {node.summary}
      </p>

      {/* Suggested Links - Solid Box */}
      {suggestedEdges.length > 0 && (
        <div
          className="rounded-lg p-2.5 space-y-2 mb-2 shadow-inner"
          style={{
            backgroundColor: '#231304',
            border: '1.5px solid #B45309',
          }}
        >
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            <Link2 className="w-3.5 h-3.5 text-amber-400" strokeWidth={2} />
            <span>Suggested Link</span>
          </div>

          {suggestedEdges.slice(0, 2).map((edge) => (
            <div
              key={edge.id}
              className="flex items-center justify-between gap-1.5 p-2 rounded-lg text-xs"
              style={{
                backgroundColor: '#3B2109',
                border: '1px solid #D97706',
              }}
            >
              <span className="font-mono truncate max-w-[130px] text-[11px] font-semibold text-white">
                {edge.label || 'Candidate Link'}
              </span>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); acceptSuggestedEdge(edge.id); }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer shadow hover:opacity-90"
                  style={{ backgroundColor: '#10B981', color: '#000000' }}
                  title="Accept"
                >
                  <Check className="w-3 h-3" strokeWidth={2.5} />
                  <span>Accept</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); rejectSuggestedEdge(edge.id); }}
                  className="p-1 rounded-md transition-all cursor-pointer hover:opacity-80"
                  style={{ backgroundColor: '#7F1D1D', color: '#FCA5A5', border: '1px solid #DC2626' }}
                  title="Reject"
                >
                  <X className="w-3 h-3" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="pt-2 flex items-center justify-between text-[10px]" style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
        <span className="font-mono font-bold text-amber-300">By Clusterer</span>
        <span
          className="px-2 py-0.5 rounded-md font-mono font-bold"
          style={{
            backgroundColor: '#231304',
            color: '#FDE68A',
            border: '1px solid #F59E0B',
          }}
        >
          Mapped
        </span>
      </div>
    </div>
  );
};
