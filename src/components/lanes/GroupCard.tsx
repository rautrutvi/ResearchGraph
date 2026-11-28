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
      className="relative group rounded-xl p-3 transition-all duration-150 cursor-grab active:cursor-grabbing select-none card-enter shadow-xl"
      style={{
        backgroundColor: '#EA580C', // Lighter Solid Orange (Pops against dark amber #331503 lane)
        border: isSelected ? '3px solid #FFFFFF' : '2px solid #FED7AA',
        borderLeft: '6px solid #FFFFFF',
        boxShadow: isSelected ? '0 0 16px rgba(255,255,255,0.9)' : '0 4px 10px rgba(0,0,0,0.4)',
        opacity: 1,
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded-md flex items-center justify-center font-bold shadow"
            style={{ backgroundColor: '#C2410C' }}
          >
            <Layers className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-wider text-white">
            Topic Cluster
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded text-white/80 hover:text-white transition-colors"
          title="Remove group"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={2.5} />
        </button>
      </div>

      {/* Title & Summary */}
      <h4 className="font-extrabold text-xs text-white line-clamp-1 leading-snug mb-1">
        {node.title}
      </h4>
      <p className="text-[11px] line-clamp-2 leading-relaxed mb-2 text-white font-medium">
        {node.summary}
      </p>

      {/* Suggested Links - Solid Box */}
      {suggestedEdges.length > 0 && (
        <div
          className="rounded-lg p-2 space-y-1.5 mb-2 shadow-inner"
          style={{
            backgroundColor: '#C2410C',
            border: '1.5px solid #FED7AA',
            opacity: 1,
          }}
        >
          <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-amber-200">
            <Link2 className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            <span>Suggested Link</span>
          </div>

          {suggestedEdges.slice(0, 2).map((edge) => (
            <div
              key={edge.id}
              className="flex items-center justify-between gap-1 p-1.5 rounded-lg text-xs"
              style={{
                backgroundColor: '#9A3412',
                border: '1px solid #FED7AA',
                opacity: 1,
              }}
            >
              <span className="font-mono truncate max-w-[110px] text-[10px] font-bold text-white">
                {edge.label || 'Link'}
              </span>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); acceptSuggestedEdge(edge.id); }}
                  className="flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-black transition-all cursor-pointer shadow hover:opacity-90"
                  style={{ backgroundColor: '#10B981', color: '#000000' }}
                  title="Accept"
                >
                  <Check className="w-3 h-3" strokeWidth={3} />
                  <span>Accept</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); rejectSuggestedEdge(edge.id); }}
                  className="p-0.5 rounded transition-all cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: '#DC2626', color: '#FFFFFF' }}
                  title="Reject"
                >
                  <X className="w-3 h-3" strokeWidth={3} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="pt-1.5 flex items-center justify-between text-[10px]" style={{ borderTop: '1px solid rgba(255,255,255,0.3)' }}>
        <span className="font-mono font-black text-amber-200">By Clusterer</span>
        <span
          className="px-2 py-0.5 rounded font-mono font-black shadow-sm text-white"
          style={{
            backgroundColor: '#C2410C',
            border: '1px solid #FED7AA',
          }}
        >
          Mapped
        </span>
      </div>
    </div>
  );
};
