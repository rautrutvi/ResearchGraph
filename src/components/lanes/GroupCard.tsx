import React, { useState } from 'react';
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

  const [isHovered, setIsHovered] = useState(false);
  const isSelected = selectedNodeId === node.id;
  const suggestedEdges = edges.filter((e) => e.suggested);

  return (
    <div
      id={`card-${node.id}`}
      onClick={() => setSelectedNodeId(node.id)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', node.id); }}
      className="relative z-10 rounded-[10px] p-3 cursor-grab active:cursor-grabbing select-none"
      style={{
        backgroundColor: isHovered ? '#A44E12' : '#8F4210',
        border: isSelected ? '2px solid #F2A93B' : '1px solid #D06E22',
        boxShadow: '0 1px 2px #00000066',
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded-[4px] flex items-center justify-center font-bold"
            style={{ backgroundColor: '#6E2E08', border: '1px solid #D06E22' }}
          >
            <Layers className="w-3.5 h-3.5 text-white" strokeWidth={2} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-white">
            Topic Cluster
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded-[4px] text-white hover:bg-[#B85A14] transition-colors"
          title="Remove group"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Title & Summary */}
      <h4 className="font-bold text-xs text-white line-clamp-1 leading-snug mb-1">
        {node.title}
      </h4>
      <p className="text-[11px] line-clamp-2 leading-relaxed mb-2 font-normal" style={{ color: '#FFE3CC' }}>
        {node.summary}
      </p>

      {/* Suggested Links - Inner Box (--orange-inner, 1px --orange-border, radius 8px) */}
      {suggestedEdges.length > 0 && (
        <div
          className="rounded-[8px] p-2 space-y-1.5 mb-2"
          style={{
            backgroundColor: '#B85A14',
            border: '1px solid #D06E22',
          }}
        >
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white">
            <Link2 className="w-3.5 h-3.5 text-white" strokeWidth={2} />
            <span>Suggested Link</span>
          </div>

          {suggestedEdges.slice(0, 2).map((edge) => (
            <div
              key={edge.id}
              className="flex items-center justify-between gap-1 p-1.5 rounded-[6px] text-xs"
              style={{
                backgroundColor: '#8F4210',
                border: '1px solid #D06E22',
              }}
            >
              <span className="font-mono truncate max-w-[110px] text-[10px] font-bold text-white">
                {edge.label || 'Link'}
              </span>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); acceptSuggestedEdge(edge.id); }}
                  className="flex items-center gap-0.5 px-2 py-0.5 rounded-[4px] text-[10px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: '#2FBF71',
                    color: '#14161B',
                  }}
                  title="Accept link"
                >
                  <Check className="w-3 h-3" strokeWidth={2.5} />
                  <span>Accept</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); rejectSuggestedEdge(edge.id); }}
                  className="p-1 rounded-[4px] cursor-pointer"
                  style={{
                    backgroundColor: '#E5484D',
                    color: '#FFFFFF',
                  }}
                  title="Reject link"
                >
                  <X className="w-3 h-3" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer Tags: background = --orange-lane, 1px --orange-border, white text, radius 6px */}
      <div
        className="pt-2 flex items-center justify-between text-[10px]"
        style={{ borderTop: '1px solid #D06E22' }}
      >
        <span
          className="px-2 py-0.5 rounded-[6px] font-mono text-[9px] font-bold text-white"
          style={{
            backgroundColor: '#6E2E08',
            border: '1px solid #D06E22',
          }}
        >
          By Clusterer
        </span>
        <span
          className="px-2 py-0.5 rounded-[6px] font-mono text-[9px] font-bold text-white"
          style={{
            backgroundColor: '#6E2E08',
            border: '1px solid #D06E22',
          }}
        >
          Mapped
        </span>
      </div>
    </div>
  );
};
