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
      className="relative group rounded-xl p-3 transition-all duration-150 cursor-grab active:cursor-grabbing select-none card-enter shadow-xl"
      style={{
        backgroundColor: '#7E22CE', // Lighter Solid Royal Purple (Pops against dark purple #250B3F lane)
        border: isSelected ? '3px solid #FFFFFF' : '2px solid #D8B4FE',
        borderLeft: '6px solid #FFFFFF',
        boxShadow: isSelected ? '0 0 16px rgba(255,255,255,0.9)' : '0 4px 10px rgba(0,0,0,0.4)',
        opacity: 1,
      }}
    >
      {/* Top Badge */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded-md flex items-center justify-center font-bold shadow"
            style={{ backgroundColor: '#581C87' }}
          >
            <Bot className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-wider text-white">
            AI Summary
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded text-white/80 hover:text-white transition-colors"
          title="Remove summary"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={2.5} />
        </button>
      </div>

      {/* Title */}
      <h4 className="font-extrabold text-xs text-white line-clamp-1 leading-snug mb-1.5">
        {node.title.replace('AI Summary: ', '')}
      </h4>

      {/* Summary box */}
      <p
        className="text-[11px] line-clamp-3 leading-relaxed rounded-lg p-2 mb-1.5 font-medium text-white shadow-inner"
        style={{
          backgroundColor: '#581C87',
          border: '1.5px solid #C084FC',
          opacity: 1,
        }}
      >
        {node.summary}
      </p>

      {/* Key Trade-Offs */}
      {node.notes && (
        <div
          className="flex items-start gap-1.5 p-1.5 rounded-lg text-[10px] mb-1.5 font-bold text-white shadow-inner"
          style={{
            backgroundColor: '#581C87',
            border: '1.5px solid #C084FC',
            opacity: 1,
          }}
        >
          <Sliders className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-300" strokeWidth={2.5} />
          <span className="line-clamp-2">{node.notes}</span>
        </div>
      )}

      {/* Footer Tags */}
      <div className="pt-1.5 flex items-center justify-between" style={{ borderTop: '1px solid rgba(255,255,255,0.3)' }}>
        <div className="flex items-center gap-1 overflow-hidden">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded font-mono text-[9px] font-extrabold shadow-sm text-white"
              style={{
                backgroundColor: '#581C87',
                border: '1px solid #D8B4FE',
              }}
            >
              #{t}
            </span>
          ))}
        </div>
        <span className="text-[10px] font-mono font-black text-amber-300">By Summarizer</span>
      </div>
    </div>
  );
};
