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
  Sparkles,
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
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    borderAccent: string;
    badgeStyle: string;
    iconColor: string;
  }
> = {
  paper: {
    icon: FileText,
    label: 'Paper',
    borderAccent: 'border-l-blue-500',
    badgeStyle: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    iconColor: 'text-blue-600 dark:text-blue-400'
  },
  webpage: {
    icon: Globe,
    label: 'Webpage',
    borderAccent: 'border-l-teal-500',
    badgeStyle: 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300 border-teal-200 dark:border-teal-800',
    iconColor: 'text-teal-600 dark:text-teal-400'
  },
  dataset: {
    icon: Database,
    label: 'Dataset',
    borderAccent: 'border-l-amber-500',
    badgeStyle: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    iconColor: 'text-amber-600 dark:text-amber-400'
  },
  code: {
    icon: Code2,
    label: 'Repository',
    borderAccent: 'border-l-indigo-500',
    badgeStyle: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    iconColor: 'text-indigo-600 dark:text-indigo-400'
  },
  note: {
    icon: StickyNote,
    label: 'Note',
    borderAccent: 'border-l-yellow-500',
    badgeStyle: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
    iconColor: 'text-yellow-600 dark:text-yellow-400'
  },
  result: {
    icon: Sparkles,
    label: 'Result',
    borderAccent: 'border-l-emerald-500',
    badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconColor: 'text-emerald-600'
  },
  failure: {
    icon: HelpCircle,
    label: 'Failure',
    borderAccent: 'border-l-rose-500',
    badgeStyle: 'bg-rose-50 text-rose-700 border-rose-200',
    iconColor: 'text-rose-600'
  },
  fix: {
    icon: HelpCircle,
    label: 'Fix',
    borderAccent: 'border-l-purple-500',
    badgeStyle: 'bg-purple-50 text-purple-700 border-purple-200',
    iconColor: 'text-purple-600'
  },
  question: {
    icon: HelpCircle,
    label: 'Question',
    borderAccent: 'border-l-pink-500',
    badgeStyle: 'bg-pink-50 text-pink-700 border-pink-200',
    iconColor: 'text-pink-600'
  },
  group: {
    icon: FileText,
    label: 'Group',
    borderAccent: 'border-l-slate-400',
    badgeStyle: 'bg-slate-50 text-slate-700 border-slate-200',
    iconColor: 'text-slate-500'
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
      className={`relative group bg-white dark:bg-slate-800 rounded-2xl border-l-[5px] ${config.borderAccent} border border-slate-200/80 dark:border-slate-700/80 p-3.5 shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-grab active:cursor-grabbing select-none ${
        isSelected ? 'ring-2 ring-blue-500/80 shadow-md border-blue-300 dark:border-blue-600' : ''
      }`}
    >
      {/* Top Meta Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <div className={`p-1 rounded-md bg-white dark:bg-slate-900 shadow-xs border border-slate-100 dark:border-slate-800 ${config.iconColor}`}>
            <Icon className="w-3.5 h-3.5" />
          </div>
          <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${config.badgeStyle}`}>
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
              className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              title="Open publication"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteNode(node.id);
            }}
            className="p-1 rounded-md text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            title="Remove source"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Title & Short Description */}
      <div className="space-y-1">
        <h4 className="font-semibold text-xs text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug">
          {node.title}
        </h4>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {node.summary}
        </p>
      </div>

      {/* Tags & Quick Actions */}
      <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
        <div className="flex items-center gap-1 overflow-hidden max-w-[170px]">
          {node.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 text-[10px] truncate"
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
            className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-semibold transition-colors cursor-pointer"
            title="Run reproduction benchmark in Lane 4"
          >
            <FlaskConical className="w-3 h-3" />
            <span>Reproduce</span>
          </button>
        )}
      </div>
    </div>
  );
};
