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
      className="source-card relative z-10 rounded-[12px] p-3 cursor-grab active:cursor-grabbing select-none"
      style={{
        backgroundColor: isHovered ? '#BFDBFE' : isSelected ? '#BFDBFE' : '#DBEAFE',
      }}
    >
      {/* Top Meta Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded-[4px] flex items-center justify-center font-bold"
            style={{ backgroundColor: '#2563EB' }}
          >
            <Icon className="w-3.5 h-3.5 text-white" strokeWidth={2} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E3A8A]">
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
              className="p-1 rounded-[4px] text-[#1E3A8A] hover:bg-[#BFDBFE] transition-colors"
              title="Open publication"
            >
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={2} />
            </a>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
            className="btn-delete p-1 rounded-[4px] text-[#1E3A8A] hover:bg-[#BFDBFE] transition-colors"
            title="Remove source"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <div className="source-card-inspect space-y-1">
        <h4 className="font-bold text-xs text-[#1E3A8A] line-clamp-2 leading-snug">
          {node.title}
        </h4>
        <p className="text-[11px] line-clamp-2 leading-relaxed text-[#1E40AF]">
          {node.summary}
        </p>
      </div>

      {/* Tags & Quick Actions - No divider lines */}
      <div className="mt-2.5 pt-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1 overflow-hidden max-w-[150px]">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded-[6px] font-mono text-[9px] font-bold truncate text-white"
              style={{
                backgroundColor: '#2563EB',
              }}
            >
              #{t}
            </span>
          ))}
        </div>

        {(node.type === 'paper' || node.type === 'code') && (
          <button
            onClick={(e) => { e.stopPropagation(); runExperimentSequence(node.id); }}
            className="btn-reproduce flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[10px] font-bold cursor-pointer"
            style={{
              backgroundColor: '#F2A93B',
              color: '#14161B',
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
