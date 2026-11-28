import React from 'react';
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

const TYPE_CONFIG: Record<
  NodeType,
  {
    icon: React.ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>;
    label: string;
    bg: string;
    border: string;
    borderLeft: string;
    badgeBg: string;
    badgeText: string;
    tagBg: string;
    tagText: string;
  }
> = {
  paper: {
    icon: FileText,
    label: 'Paper',
    bg: '#172B4D',
    border: '2px solid #2563EB',
    borderLeft: '5px solid #60A5FA',
    badgeBg: '#1E40AF',
    badgeText: '#DBEAFE',
    tagBg: '#0F1C33',
    tagText: '#93C5FD',
  },
  webpage: {
    icon: Globe,
    label: 'Webpage',
    bg: '#113330',
    border: '2px solid #0D9488',
    borderLeft: '5px solid #2DD4BF',
    badgeBg: '#134E48',
    badgeText: '#CCFBF1',
    tagBg: '#0A211F',
    tagText: '#5EEAD4',
  },
  dataset: {
    icon: Database,
    label: 'Dataset',
    bg: '#33200A',
    border: '2px solid #D97706',
    borderLeft: '5px solid #FBBF24',
    badgeBg: '#78350F',
    badgeText: '#FEF3C7',
    tagBg: '#211406',
    tagText: '#FDE68A',
  },
  code: {
    icon: Code2,
    label: 'Repository',
    bg: '#1E2542',
    border: '2px solid #4F46E5',
    borderLeft: '5px solid #818CF8',
    badgeBg: '#312E81',
    badgeText: '#E0E7FF',
    tagBg: '#13182E',
    tagText: '#A5B4FC',
  },
  note: {
    icon: StickyNote,
    label: 'Note',
    bg: '#332E0A',
    border: '2px solid #CA8A04',
    borderLeft: '5px solid #FACC15',
    badgeBg: '#713F12',
    badgeText: '#FEF9C3',
    tagBg: '#211D06',
    tagText: '#FDE047',
  },
  result: {
    icon: CheckCircle2,
    label: 'Result',
    bg: '#123320',
    border: '2px solid #059669',
    borderLeft: '5px solid #34D399',
    badgeBg: '#064E3B',
    badgeText: '#D1FAE5',
    tagBg: '#0B2114',
    tagText: '#6EE7B7',
  },
  failure: {
    icon: HelpCircle,
    label: 'Failure',
    bg: '#3B1414',
    border: '2px solid #DC2626',
    borderLeft: '5px solid #F87171',
    badgeBg: '#7F1D1D',
    badgeText: '#FEE2E2',
    tagBg: '#260B0B',
    tagText: '#FCA5A5',
  },
  fix: {
    icon: HelpCircle,
    label: 'Fix',
    bg: '#2C1642',
    border: '2px solid #7C3AED',
    borderLeft: '5px solid #C084FC',
    badgeBg: '#4C1D95',
    badgeText: '#F3E8FF',
    tagBg: '#1A0C2B',
    tagText: '#D8B4FE',
  },
  question: {
    icon: HelpCircle,
    label: 'Question',
    bg: '#3B1425',
    border: '2px solid #DB2777',
    borderLeft: '5px solid #F472B6',
    badgeBg: '#831843',
    badgeText: '#FCE7F3',
    tagBg: '#260A17',
    tagText: '#F9A8D4',
  },
  group: {
    icon: FileText,
    label: 'Group',
    bg: '#2B1A0A',
    border: '2px solid #B45309',
    borderLeft: '5px solid #F59E0B',
    badgeBg: '#78350F',
    badgeText: '#FEF3C7',
    tagBg: '#1A1005',
    tagText: '#FCD34D',
  },
};

export const SourceCard: React.FC<SourceCardProps> = ({ node }) => {
  const { selectedNodeId, setSelectedNodeId, deleteNode, runExperimentSequence } = useWorkspaceStore();
  const isSelected = selectedNodeId === node.id;
  const config = TYPE_CONFIG[node.type] || TYPE_CONFIG.paper;
  const Icon = config.icon;

  return (
    <div
      id={`card-${node.id}`}
      onClick={() => setSelectedNodeId(node.id)}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', node.id); }}
      className="relative group rounded-xl p-3.5 transition-all duration-150 cursor-grab active:cursor-grabbing select-none card-enter shadow-lg"
      style={{
        backgroundColor: config.bg,
        border: isSelected ? '2.5px solid #F59E0B' : config.border,
        borderLeft: config.borderLeft,
        boxShadow: isSelected ? '0 0 16px rgba(245,158,11,0.5)' : '0 4px 12px rgba(0,0,0,0.3)',
      }}
    >
      {/* Top Meta Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center font-bold"
            style={{ backgroundColor: config.badgeBg, color: config.badgeText }}
          >
            <Icon className="w-3.5 h-3.5" strokeWidth={2.5} />
          </div>
          <span
            className="text-[11px] font-bold uppercase tracking-wider"
            style={{ color: config.badgeText }}
          >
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
              className="p-1 rounded text-blue-300 hover:text-white transition-colors"
              title="Open publication"
            >
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={2} />
            </a>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
            className="p-1 rounded text-red-300 hover:text-red-100 transition-colors"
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
        <p className="text-[11px] line-clamp-2 leading-relaxed" style={{ color: '#E2E8F0' }}>
          {node.summary}
        </p>
      </div>

      {/* Tags & Quick Actions */}
      <div className="mt-2.5 pt-2 flex items-center justify-between" style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
        <div className="flex items-center gap-1 overflow-hidden max-w-[170px]">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold truncate"
              style={{
                backgroundColor: config.tagBg,
                color: config.tagText,
                border: `1px solid ${config.borderLeft.split(' ')[2]}`,
              }}
            >
              #{t}
            </span>
          ))}
        </div>

        {(node.type === 'paper' || node.type === 'code') && (
          <button
            onClick={(e) => { e.stopPropagation(); runExperimentSequence(node.id); }}
            className="flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-bold transition-all duration-150 cursor-pointer shadow hover:opacity-90 active:scale-95"
            style={{ backgroundColor: '#F59E0B', color: '#000000' }}
            title="Run reproduction benchmark"
          >
            <FlaskConical className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Reproduce</span>
          </button>
        )}
      </div>
    </div>
  );
};
