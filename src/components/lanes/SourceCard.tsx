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
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    label: string;
    borderAccent: string;
    iconColor: string;
  }
> = {
  paper: {
    icon: FileText,
    label: 'Paper',
    borderAccent: 'border-l-accent-sky',
    iconColor: 'text-accent-sky'
  },
  webpage: {
    icon: Globe,
    label: 'Webpage',
    borderAccent: 'border-l-accent-teal',
    iconColor: 'text-accent-teal'
  },
  dataset: {
    icon: Database,
    label: 'Dataset',
    borderAccent: 'border-l-accent-amber',
    iconColor: 'text-accent-amber'
  },
  code: {
    icon: Code2,
    label: 'Repository',
    borderAccent: 'border-l-[#8EA0C0]',
    iconColor: 'text-[#8EA0C0]'
  },
  note: {
    icon: StickyNote,
    label: 'Note',
    borderAccent: 'border-l-[#E6D26A]',
    iconColor: 'text-[#E6D26A]'
  },
  result: {
    icon: CheckCircle2,
    label: 'Result',
    borderAccent: 'border-l-accent-green',
    iconColor: 'text-accent-green'
  },
  failure: {
    icon: HelpCircle,
    label: 'Failure',
    borderAccent: 'border-l-accent-coral',
    iconColor: 'text-accent-coral'
  },
  fix: {
    icon: HelpCircle,
    label: 'Fix',
    borderAccent: 'border-l-accent-orchid',
    iconColor: 'text-accent-orchid'
  },
  question: {
    icon: HelpCircle,
    label: 'Question',
    borderAccent: 'border-l-accent-rose',
    iconColor: 'text-accent-rose'
  },
  group: {
    icon: FileText,
    label: 'Group',
    borderAccent: 'border-l-text-faint',
    iconColor: 'text-text-muted'
  }
};

export const SourceCard: React.FC<SourceCardProps> = ({ node }) => {
  const { selectedNodeId, setSelectedNodeId, deleteNode, runExperimentSequence } = useWorkspaceStore();
  const isSelected = selectedNodeId === node.id;
  const config = TYPE_CONFIG[node.type] || TYPE_CONFIG.paper;
  const Icon = config.icon;

  const handleCardClick = () => {
    setSelectedNodeId(node.id);
  };

  return (
    <div
      id={`card-${node.id}`}
      onClick={handleCardClick}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', node.id);
      }}
      className={`relative group bg-surface-2 rounded-card border-l-[3px] ${config.borderAccent} border border-border p-3 transition-colors duration-120 hover:bg-surface-3 hover:border-border-strong cursor-grab active:cursor-grabbing select-none ${
        isSelected ? 'border-accent-amber ring-1 ring-accent-amber' : ''
      }`}
    >
      {/* Top Meta Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <Icon className={`w-3.5 h-3.5 ${config.iconColor}`} strokeWidth={1.75} />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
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
              className="p-1 rounded text-text-faint hover:text-accent-amber transition-colors"
              title="Open publication"
            >
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
            </a>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteNode(node.id);
            }}
            className="p-1 rounded text-text-faint hover:text-accent-coral transition-colors"
            title="Remove source"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Title & Short Description */}
      <div className="space-y-1">
        <h4 className="font-medium text-xs text-text line-clamp-2 leading-snug">
          {node.title}
        </h4>
        <p className="text-[11px] text-text-muted line-clamp-2 leading-relaxed">
          {node.summary}
        </p>
      </div>

      {/* Tags & Quick Actions */}
      <div className="mt-2.5 pt-2 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-1 overflow-hidden max-w-[170px]">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded bg-surface border border-border text-text-faint font-mono text-[10px] truncate"
            >
              #{t}
            </span>
          ))}
        </div>

        {(node.type === 'paper' || node.type === 'code') && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              runExperimentSequence(node.id);
            }}
            className="flex items-center gap-1 px-2 py-1 rounded-card bg-accent-amber hover:bg-[#E59E30] text-bg text-[11px] font-medium transition-colors duration-120 cursor-pointer"
            title="Run reproduction benchmark in Lane 4"
          >
            <FlaskConical className="w-3 h-3 text-bg" strokeWidth={1.75} />
            <span>Reproduce</span>
          </button>
        )}
      </div>
    </div>
  );
};
