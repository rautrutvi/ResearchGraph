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
    accentColor: string;
    glowClass: string;
  }
> = {
  paper: { icon: FileText, label: 'Paper', accentColor: '#5AA9FF', glowClass: 'card-glow-blue' },
  webpage: { icon: Globe, label: 'Webpage', accentColor: '#2EC4B6', glowClass: 'card-glow-teal' },
  dataset: { icon: Database, label: 'Dataset', accentColor: '#F2A93B', glowClass: 'card-glow-amber' },
  code: { icon: Code2, label: 'Repository', accentColor: '#8EA0C0', glowClass: 'card-glow-blue' },
  note: { icon: StickyNote, label: 'Note', accentColor: '#E6D26A', glowClass: 'card-glow-amber' },
  result: { icon: CheckCircle2, label: 'Result', accentColor: '#6FCF6A', glowClass: 'card-glow-green' },
  failure: { icon: HelpCircle, label: 'Failure', accentColor: '#FF6B5B', glowClass: 'card-glow-coral' },
  fix: { icon: HelpCircle, label: 'Fix', accentColor: '#B58CFF', glowClass: 'card-glow-orchid' },
  question: { icon: HelpCircle, label: 'Question', accentColor: '#F472A8', glowClass: 'card-glow-coral' },
  group: { icon: FileText, label: 'Group', accentColor: '#6B7385', glowClass: '' },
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
      className={`relative group rounded-lg p-3 transition-all duration-150 cursor-grab active:cursor-grabbing select-none card-enter ${config.glowClass}`}
      style={{
        backgroundColor: 'var(--surface-2)',
        borderLeft: `4px solid ${config.accentColor}`,
        border: isSelected ? '1.5px solid var(--amber)' : '1px solid var(--border)',
        borderLeftWidth: '4px',
        borderLeftColor: config.accentColor,
        boxShadow: isSelected ? '0 0 0 2px rgba(242,169,59,0.25)' : undefined,
      }}
    >
      {/* Top Meta Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ backgroundColor: `${config.accentColor}20` }}
          >
            <Icon className="w-3.5 h-3.5" style={{ color: config.accentColor }} strokeWidth={1.75} />
          </div>
          <span
            className="text-[10px] font-bold uppercase tracking-widest"
            style={{ color: config.accentColor }}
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
              className="p-1 rounded transition-colors"
              style={{ color: 'var(--text-faint)' }}
              title="Open publication"
            >
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
            </a>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
            className="p-1 rounded transition-colors hover:opacity-80"
            style={{ color: 'var(--text-faint)' }}
            title="Remove source"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-1">
        <h4 className="font-semibold text-xs line-clamp-2 leading-snug" style={{ color: 'var(--text)' }}>
          {node.title}
        </h4>
        <p className="text-[11px] line-clamp-2 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {node.summary}
        </p>
      </div>

      {/* Tags & Quick Actions */}
      <div className="mt-2.5 pt-2 flex items-center justify-between" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex items-center gap-1 overflow-hidden max-w-[170px]">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded-md font-mono text-[10px] truncate"
              style={{
                backgroundColor: `${config.accentColor}15`,
                color: config.accentColor,
                border: `1px solid ${config.accentColor}30`,
              }}
            >
              #{t}
            </span>
          ))}
        </div>

        {(node.type === 'paper' || node.type === 'code') && (
          <button
            onClick={(e) => { e.stopPropagation(); runExperimentSequence(node.id); }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all duration-150 cursor-pointer hover:opacity-90"
            style={{ backgroundColor: 'var(--amber)', color: 'var(--bg)' }}
            title="Run reproduction benchmark"
          >
            <FlaskConical className="w-3 h-3" strokeWidth={1.75} />
            <span>Reproduce</span>
          </button>
        )}
      </div>
    </div>
  );
};
