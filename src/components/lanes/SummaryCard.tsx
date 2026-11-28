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
      className="relative z-10 rounded-[10px] p-3 cursor-grab active:cursor-grabbing select-none"
      style={{
        backgroundColor: isHovered ? '#6737B8' : '#5B2DA8',
        border: isSelected ? '2px solid #F2A93B' : '1px solid #8554DB',
        boxShadow: '0 1px 2px #00000066',
      }}
    >
      {/* Top Badge */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded-[4px] flex items-center justify-center font-bold"
            style={{ backgroundColor: '#43207F', border: '1px solid #8554DB' }}
          >
            <Bot className="w-3.5 h-3.5 text-white" strokeWidth={2} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-white">
            AI Summary
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded-[4px] text-white hover:bg-[#7340C8] transition-colors"
          title="Remove summary"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Title */}
      <h4 className="font-bold text-xs text-white line-clamp-1 leading-snug mb-1.5">
        {node.title.replace('AI Summary: ', '')}
      </h4>

      {/* 3-line structured summary - Inner Box (--purple-inner, 1px --purple-border, radius 8px) */}
      <p
        className="text-[11px] line-clamp-3 leading-relaxed rounded-[8px] p-2 mb-2 font-normal text-white"
        style={{
          backgroundColor: '#7340C8',
          border: '1px solid #8554DB',
        }}
      >
        {node.summary}
      </p>

      {/* Key Trade-Offs - Inner Box (--purple-inner, 1px --purple-border, radius 8px) */}
      {node.notes && (
        <div
          className="flex items-start gap-1.5 p-2 rounded-[8px] text-[11px] mb-2 font-normal text-white"
          style={{
            backgroundColor: '#7340C8',
            border: '1px solid #8554DB',
          }}
        >
          <Sliders className="w-3.5 h-3.5 shrink-0 mt-0.5 text-white" strokeWidth={2} />
          <span className="line-clamp-2">{node.notes}</span>
        </div>
      )}

      {/* Footer Tags: background = --purple-lane, 1px --purple-border, white text, radius 6px */}
      <div
        className="pt-2 flex items-center justify-between"
        style={{ borderTop: '1px solid #8554DB' }}
      >
        <div className="flex items-center gap-1 overflow-hidden">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded-[6px] font-mono text-[9px] font-bold text-white"
              style={{
                backgroundColor: '#43207F',
                border: '1px solid #8554DB',
              }}
            >
              #{t}
            </span>
          ))}
        </div>
        <span
          className="px-2 py-0.5 rounded-[6px] font-mono text-[9px] font-bold text-white"
          style={{
            backgroundColor: '#43207F',
            border: '1px solid #8554DB',
          }}
        >
          By Summarizer
        </span>
      </div>
    </div>
  );
};
