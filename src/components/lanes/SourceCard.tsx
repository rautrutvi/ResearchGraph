import React, { useState } from 'react';
import {
  FileText,
  Globe,
  Database,
  Code2,
  StickyNote,
  HelpCircle,
  ExternalLink,
  Trash2,
  CheckCircle2,
  FlaskConical
} from 'lucide-react';
import { ResearchNode, NodeType } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

interface SourceCardProps {
  node: ResearchNode;
}

const TYPE_ICONS: Record<
  NodeType,
  {
    icon: React.ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>;
    label: string;
  }
> = {
  paper: { icon: FileText, label: 'Paper' },
  webpage: { icon: Globe, label: 'Webpage' },
  dataset: { icon: Database, label: 'Dataset' },
  code: { icon: Code2, label: 'Repository' },
  note: { icon: StickyNote, label: 'Note' },
  result: { icon: CheckCircle2, label: 'Result' },
  failure: { icon: HelpCircle, label: 'Failure' },
  fix: { icon: HelpCircle, label: 'Fix' },
  question: { icon: HelpCircle, label: 'Question' },
  group: { icon: FileText, label: 'Group' },
};

export const SourceCard: React.FC<SourceCardProps> = ({ node }) => {
  const { selectedNodeId, setSelectedNodeId, deleteNode, runExperimentSequence } = useWorkspaceStore();
  const [isHovered, setIsHovered] = useState(false);
  const isSelected = selectedNodeId === node.id;
  const config = TYPE_ICONS[node.type] || TYPE_ICONS.paper;
  const Icon = config.icon;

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
        backgroundColor: isHovered ? '#335FC3' : '#2B54B5',
        border: isSelected ? '2px solid #F2A93B' : '1px solid #4A7BE0',
        boxShadow: '0 1px 2px #00000066',
      }}
    >
      {/* Top Meta Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded-[4px] flex items-center justify-center font-bold"
            style={{ backgroundColor: '#1D3F8F', border: '1px solid #4A7BE0' }}
          >
            <Icon className="w-3.5 h-3.5 text-white" strokeWidth={2} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-white">
            {config.label}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {node.link && (
            <a
              href={node.link}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1 rounded-[4px] text-white hover:bg-[#3B6BD0] transition-colors"
              title="Open publication"
            >
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={2} />
            </a>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
            className="p-1 rounded-[4px] text-white hover:bg-[#3B6BD0] transition-colors"
            title="Remove source"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-1">
        <h4 className="font-bold text-xs text-white line-clamp-2 leading-snug">
          {node.title}
        </h4>
        <p className="text-[11px] line-clamp-2 leading-relaxed" style={{ color: '#D3E0FF' }}>
          {node.summary}
        </p>
      </div>

      {/* Tags & Quick Actions */}
      <div
        className="mt-2.5 pt-2 flex items-center justify-between"
        style={{ borderTop: '1px solid #4A7BE0' }}
      >
        <div className="flex items-center gap-1 overflow-hidden max-w-[150px]">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded-[6px] font-mono text-[9px] font-bold truncate text-white"
              style={{
                backgroundColor: '#1D3F8F',
                border: '1px solid #4A7BE0',
              }}
            >
              #{t}
            </span>
          ))}
        </div>

        {(node.type === 'paper' || node.type === 'code') && (
          <button
            onClick={(e) => { e.stopPropagation(); runExperimentSequence(node.id); }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[10px] font-bold cursor-pointer"
            style={{
              backgroundColor: '#F2A93B',
              color: '#14161B',
              boxShadow: '0 1px 2px #00000066',
            }}
            title="Run reproduction benchmark"
          >
            <FlaskConical className="w-3 h-3 text-[#14161B]" strokeWidth={2} />
            <span>Reproduce</span>
          </button>
        )}
      </div>
    </div>
  );
};
