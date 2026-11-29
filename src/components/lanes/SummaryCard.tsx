import React, { useState } from 'react';
import {
  Bot,
  Sliders,
  Trash2
} from 'lucide-react';
import { ResearchNode } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

interface SummaryCardProps {
  node: ResearchNode;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ node }) => {
  const { selectedNodeId, setSelectedNodeId, deleteNode } = useWorkspaceStore();
  const [isHovered, setIsHovered] = useState(false);
  const isSelected = selectedNodeId === node.id;

  return (
    <div
      id={`card-${node.id}`}
      onClick={() => setSelectedNodeId(node.id)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', node.id); }}
      className="relative z-10 rounded-[12px] p-3 cursor-grab active:cursor-grabbing select-none"
      style={{
        backgroundColor: isHovered ? '#DDD6FE' : isSelected ? '#DDD6FE' : '#EDE9FE',
      }}
    >
      {/* Top Badge */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded-[4px] flex items-center justify-center font-bold"
            style={{ backgroundColor: '#7C3AED' }}
          >
            <Bot className="w-3.5 h-3.5 text-white" strokeWidth={2} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#4C1D95]">
            AI Summary
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="btn-delete p-1 rounded-[4px] text-[#4C1D95] hover:bg-[#DDD6FE] transition-colors"
          title="Remove summary"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Title */}
      <h4 className="font-bold text-xs text-[#4C1D95] line-clamp-1 leading-snug mb-1.5">
        {node.title.replace('AI Summary: ', '')}
      </h4>

      {/* 3-line structured summary - Inner Box (--purple-inner #F5F3FF, dark text #4C1D95, radius 10px) */}
      <p
        className="text-[11px] line-clamp-3 leading-relaxed rounded-[10px] p-2.5 mb-2 font-medium"
        style={{
          backgroundColor: '#F5F3FF',
          color: '#4C1D95',
        }}
      >
        {node.summary}
      </p>

      {/* Key Trade-Offs - Inner Box (--purple-inner #F5F3FF, dark text #4C1D95, radius 10px) */}
      {node.notes && (
        <div
          className="flex items-start gap-1.5 p-2.5 rounded-[10px] text-[11px] mb-2 font-medium"
          style={{
            backgroundColor: '#F5F3FF',
            color: '#4C1D95',
          }}
        >
          <Sliders className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#4C1D95]" strokeWidth={2} />
          <span className="line-clamp-2">{node.notes}</span>
        </div>
      )}

      {/* Footer Tags: background = --purple-lane #7C3AED, white text, radius 6px */}
      <div className="pt-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1 overflow-hidden">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded-[6px] font-mono text-[9px] font-bold text-white"
              style={{
                backgroundColor: '#7C3AED',
              }}
            >
              #{t}
            </span>
          ))}
        </div>
        <span
          className="px-2 py-0.5 rounded-[6px] font-mono text-[9px] font-bold text-white"
          style={{
            backgroundColor: '#7C3AED',
          }}
        >
          By Summarizer
        </span>
      </div>
    </div>
  );
};
