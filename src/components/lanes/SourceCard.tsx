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

// 100% Solid Opaque Lighter Colors for things added into Lane 1 (contrasts against deep navy #0F1D36)
const TYPE_CONFIG: Record<
  NodeType,
  {
    icon: React.ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>;
    label: string;
    bg: string;
    border: string;
    borderLeft: string;
    badgeBg: string;
    tagBg: string;
  }
> = {
  paper: {
    icon: FileText,
    label: 'Paper',
    bg: '#2563EB', // Solid Lighter Blue
    border: '2px solid #93C5FD',
    borderLeft: '6px solid #FFFFFF',
    badgeBg: '#1D4ED8',
    tagBg: '#1E40AF',
  },
  webpage: {
    icon: Globe,
    label: 'Webpage',
    bg: '#0D9488', // Solid Lighter Teal
    border: '2px solid #5EEAD4',
    borderLeft: '6px solid #FFFFFF',
    badgeBg: '#0F766E',
    tagBg: '#115E59',
  },
  dataset: {
    icon: Database,
    label: 'Dataset',
    bg: '#EA580C', // Solid Lighter Rust/Orange
    border: '2px solid #FED7AA',
    borderLeft: '6px solid #FFFFFF',
    badgeBg: '#C2410C',
    tagBg: '#9A3412',
  },
  code: {
    icon: Code2,
    label: 'Repository',
    bg: '#4F46E5', // Solid Lighter Indigo
    border: '2px solid #C7D2FE',
    borderLeft: '6px solid #FFFFFF',
    badgeBg: '#4338CA',
    tagBg: '#3730A3',
  },
  note: {
    icon: StickyNote,
    label: 'Note',
    bg: '#CA8A04', // Solid Lighter Yellow/Gold
    border: '2px solid #FEF08A',
    borderLeft: '6px solid #FFFFFF',
    badgeBg: '#A16207',
    tagBg: '#854D0E',
  },
  result: {
    icon: CheckCircle2,
    label: 'Result',
    bg: '#059669', // Solid Lighter Green
    border: '2px solid #A7F3D0',
    borderLeft: '6px solid #FFFFFF',
    badgeBg: '#047857',
    tagBg: '#065F46',
  },
  failure: {
    icon: HelpCircle,
    label: 'Failure',
    bg: '#DC2626', // Solid Lighter Red
    border: '2px solid #FECACA',
    borderLeft: '6px solid #FFFFFF',
    badgeBg: '#B91C1C',
    tagBg: '#991B1B',
  },
  fix: {
    icon: HelpCircle,
    label: 'Fix',
    bg: '#7C3AED', // Solid Lighter Purple
    border: '2px solid #E9D5FF',
    borderLeft: '6px solid #FFFFFF',
    badgeBg: '#6D28D9',
    tagBg: '#581C87',
  },
  question: {
    icon: HelpCircle,
    label: 'Question',
    bg: '#DB2777', // Solid Lighter Pink
    border: '2px solid #FBCFE8',
    borderLeft: '6px solid #FFFFFF',
    badgeBg: '#BE185D',
    tagBg: '#9D174D',
  },
  group: {
    icon: FileText,
    label: 'Group',
    bg: '#D97706', // Solid Lighter Amber
    border: '2px solid #FEF3C7',
    borderLeft: '6px solid #FFFFFF',
    badgeBg: '#B45309',
    tagBg: '#78350F',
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
      className="relative group rounded-xl p-3 transition-all duration-150 cursor-grab active:cursor-grabbing select-none card-enter shadow-xl"
      style={{
        backgroundColor: config.bg,
        border: isSelected ? '3px solid #FFFFFF' : config.border,
        borderLeft: config.borderLeft,
        boxShadow: isSelected ? '0 0 16px rgba(255,255,255,0.9)' : '0 4px 10px rgba(0,0,0,0.4)',
        opacity: 1,
      }}
    >
      {/* Top Meta Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded-md flex items-center justify-center font-bold shadow"
            style={{ backgroundColor: config.badgeBg }}
          >
            <Icon className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-wider text-white">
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
              className="p-1 rounded text-white hover:text-amber-200 transition-colors"
              title="Open publication"
            >
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={2.5} />
            </a>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
            className="p-1 rounded text-white/80 hover:text-white transition-colors"
            title="Remove source"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-0.5">
        <h4 className="font-extrabold text-xs text-white line-clamp-2 leading-snug">
          {node.title}
        </h4>
        <p className="text-[11px] line-clamp-2 leading-relaxed text-white/95 font-medium">
          {node.summary}
        </p>
      </div>

      {/* Tags & Quick Actions */}
      <div className="mt-2 pt-1.5 flex items-center justify-between" style={{ borderTop: '1px solid rgba(255,255,255,0.3)' }}>
        <div className="flex items-center gap-1 overflow-hidden max-w-[150px]">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded font-mono text-[9px] font-extrabold truncate text-white shadow-sm"
              style={{
                backgroundColor: config.tagBg,
                border: '1px solid rgba(255,255,255,0.4)',
              }}
            >
              #{t}
            </span>
          ))}
        </div>

        {(node.type === 'paper' || node.type === 'code') && (
          <button
            onClick={(e) => { e.stopPropagation(); runExperimentSequence(node.id); }}
            className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-black transition-all duration-150 cursor-pointer shadow hover:opacity-95 active:scale-95"
            style={{ backgroundColor: '#F59E0B', color: '#000000' }}
            title="Run reproduction benchmark"
          >
            <FlaskConical className="w-3 h-3" strokeWidth={2.5} />
            <span>Reproduce</span>
          </button>
        )}
      </div>
    </div>
  );
};
