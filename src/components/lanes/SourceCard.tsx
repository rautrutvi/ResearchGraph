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
    bg: '#1D4ED8', // Solid vibrant blue
    border: '2px solid #60A5FA',
    borderLeft: '6px solid #BFDBFE',
    badgeBg: '#1E3A8A',
    badgeText: '#FFFFFF',
    tagBg: '#172554',
    tagText: '#DBEAFE',
  },
  webpage: {
    icon: Globe,
    label: 'Webpage',
    bg: '#0F766E', // Solid vibrant teal
    border: '2px solid #2DD4BF',
    borderLeft: '6px solid #99F6E4',
    badgeBg: '#115E59',
    badgeText: '#FFFFFF',
    tagBg: '#134E48',
    tagText: '#CCFBF1',
  },
  dataset: {
    icon: Database,
    label: 'Dataset',
    bg: '#C2410C', // Solid vibrant rust/amber
    border: '2px solid #FB923C',
    borderLeft: '6px solid #FED7AA',
    badgeBg: '#9A3412',
    badgeText: '#FFFFFF',
    tagBg: '#7C2D12',
    tagText: '#FFEDD5',
  },
  code: {
    icon: Code2,
    label: 'Repository',
    bg: '#4338CA', // Solid vibrant indigo
    border: '2px solid #818CF8',
    borderLeft: '6px solid #C7D2FE',
    badgeBg: '#3730A3',
    badgeText: '#FFFFFF',
    tagBg: '#312E81',
    tagText: '#E0E7FF',
  },
  note: {
    icon: StickyNote,
    label: 'Note',
    bg: '#A16207', // Solid vibrant gold
    border: '2px solid #FACC15',
    borderLeft: '6px solid #FEF08A',
    badgeBg: '#854D0E',
    badgeText: '#FFFFFF',
    tagBg: '#713F12',
    tagText: '#FEF9C3',
  },
  result: {
    icon: CheckCircle2,
    label: 'Result',
    bg: '#047857', // Solid vibrant green
    border: '2px solid #34D399',
    borderLeft: '6px solid #A7F3D0',
    badgeBg: '#065F46',
    badgeText: '#FFFFFF',
    tagBg: '#064E3B',
    tagText: '#D1FAE5',
  },
  failure: {
    icon: HelpCircle,
    label: 'Failure',
    bg: '#B91C1C', // Solid vibrant red
    border: '2px solid #F87171',
    borderLeft: '6px solid #FECACA',
    badgeBg: '#991B1B',
    badgeText: '#FFFFFF',
    tagBg: '#7F1D1D',
    tagText: '#FEE2E2',
  },
  fix: {
    icon: HelpCircle,
    label: 'Fix',
    bg: '#6D28D9', // Solid vibrant purple
    border: '2px solid #C084FC',
    borderLeft: '6px solid #E9D5FF',
    badgeBg: '#581C87',
    badgeText: '#FFFFFF',
    tagBg: '#4C1D95',
    tagText: '#F3E8FF',
  },
  question: {
    icon: HelpCircle,
    label: 'Question',
    bg: '#BE185D', // Solid vibrant pink
    border: '2px solid #F472B6',
    borderLeft: '6px solid #FBCFE8',
    badgeBg: '#9D174D',
    badgeText: '#FFFFFF',
    tagBg: '#831843',
    tagText: '#FCE7F3',
  },
  group: {
    icon: FileText,
    label: 'Group',
    bg: '#B45309', // Solid vibrant amber
    border: '2px solid #FCD34D',
    borderLeft: '6px solid #FEF3C7',
    badgeBg: '#92400E',
    badgeText: '#FFFFFF',
    tagBg: '#78350F',
    tagText: '#FEF3C7',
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
        boxShadow: isSelected ? '0 0 16px rgba(255,255,255,0.8)' : '0 4px 10px rgba(0,0,0,0.4)',
        opacity: 1,
      }}
    >
      {/* Top Meta Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded-md flex items-center justify-center font-bold shadow"
            style={{ backgroundColor: config.badgeBg, color: config.badgeText }}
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
      <div className="mt-2 pt-1.5 flex items-center justify-between" style={{ borderTop: '1px solid rgba(255,255,255,0.25)' }}>
        <div className="flex items-center gap-1 overflow-hidden max-w-[150px]">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded font-mono text-[9px] font-extrabold truncate shadow-sm"
              style={{
                backgroundColor: config.tagBg,
                color: config.tagText,
                border: '1px solid rgba(255,255,255,0.3)',
              }}
            >
              #{t}
            </span>
          ))}
        </div>

        {(node.type === 'paper' || node.type === 'code') && (
          <button
            onClick={(e) => { e.stopPropagation(); runExperimentSequence(node.id); }}
            className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-black transition-all duration-150 cursor-pointer shadow hover:opacity-90 active:scale-95"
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
