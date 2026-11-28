import React from 'react';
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
  const isSelected = selectedNodeId === node.id;

  return (
    <div
      id={`card-${node.id}`}
      onClick={() => setSelectedNodeId(node.id)}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', node.id); }}
      className="relative group rounded-xl p-3.5 transition-all duration-150 cursor-grab active:cursor-grabbing select-none card-enter shadow-lg"
      style={{
        backgroundColor: '#27173F',
        border: isSelected ? '2.5px solid #F59E0B' : '2px solid #7C3AED',
        borderLeft: '5px solid #C084FC',
        boxShadow: isSelected ? '0 0 16px rgba(245,158,11,0.5)' : '0 4px 12px rgba(0,0,0,0.3)',
      }}
    >
      {/* Top Badge */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center font-bold"
            style={{ backgroundColor: '#4C1D95', color: '#F3E8FF' }}
          >
            <Bot className="w-4 h-4 text-purple-300" strokeWidth={2} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-200">
            AI Summary
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded text-purple-300 hover:text-red-300 transition-colors"
          title="Remove summary"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Title */}
      <h4 className="font-bold text-xs text-white line-clamp-1 leading-snug mb-2">
        {node.title.replace('AI Summary: ', '')}
      </h4>

      {/* Summary box - solid dark purple container */}
      <p
        className="text-[11px] line-clamp-3 leading-relaxed rounded-lg p-2.5 mb-2 font-normal text-purple-100 shadow-inner"
        style={{
          backgroundColor: '#190E2B',
          border: '1.5px solid #6D28D9',
        }}
      >
        {node.summary}
      </p>

      {/* Key Trade-Offs */}
      {node.notes && (
        <div
          className="flex items-start gap-1.5 p-2.5 rounded-lg text-[11px] mb-2 font-medium text-purple-200"
          style={{
            backgroundColor: '#190E2B',
            border: '1.5px solid #6D28D9',
          }}
        >
          <Sliders className="w-3.5 h-3.5 shrink-0 mt-0.5 text-purple-400" strokeWidth={2} />
          <span className="line-clamp-2">{node.notes}</span>
        </div>
      )}

      {/* Footer Tags */}
      <div className="pt-2 flex items-center justify-between" style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
        <div className="flex items-center gap-1 overflow-hidden">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold"
              style={{
                backgroundColor: '#190E2B',
                color: '#D8B4FE',
                border: '1px solid #8B5CF6',
              }}
            >
              #{t}
            </span>
          ))}
        </div>
        <span className="text-[10px] font-mono font-bold text-purple-300">By Summarizer</span>
      </div>
    </div>
  );
};
