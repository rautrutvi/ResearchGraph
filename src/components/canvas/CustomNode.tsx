import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import {
  FileText,
  Globe,
  Database,
  Code2,
  StickyNote,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  HelpCircle,
  ExternalLink,
  Trash2,
  Sparkles
} from 'lucide-react';
import { ResearchNode, NodeType } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

const TYPE_CONFIG: Record<
  NodeType,
  {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    badgeBg: string;
    badgeText: string;
    border: string;
    borderSelected: string;
    headerBg: string;
  }
> = {
  paper: {
    icon: FileText,
    label: 'Paper',
    badgeBg: 'bg-sky-100',
    badgeText: 'text-sky-800',
    border: 'border-sky-300',
    borderSelected: 'border-sky-500 ring-2 ring-sky-400/50 shadow-lg shadow-sky-500/15',
    headerBg: 'bg-sky-50/80 border-sky-100'
  },
  webpage: {
    icon: Globe,
    label: 'Webpage',
    badgeBg: 'bg-cyan-100',
    badgeText: 'text-cyan-800',
    border: 'border-cyan-300',
    borderSelected: 'border-cyan-500 ring-2 ring-cyan-400/50 shadow-lg shadow-cyan-500/15',
    headerBg: 'bg-cyan-50/80 border-cyan-100'
  },
  dataset: {
    icon: Database,
    label: 'Dataset',
    badgeBg: 'bg-teal-100',
    badgeText: 'text-teal-800',
    border: 'border-teal-300',
    borderSelected: 'border-teal-500 ring-2 ring-teal-400/50 shadow-lg shadow-teal-500/15',
    headerBg: 'bg-teal-50/80 border-teal-100'
  },
  code: {
    icon: Code2,
    label: 'Code Repository',
    badgeBg: 'bg-indigo-100',
    badgeText: 'text-indigo-800',
    border: 'border-indigo-300',
    borderSelected: 'border-indigo-500 ring-2 ring-indigo-400/50 shadow-lg shadow-indigo-500/15',
    headerBg: 'bg-indigo-50/80 border-indigo-100'
  },
  note: {
    icon: StickyNote,
    label: 'Research Note',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-800',
    border: 'border-amber-300',
    borderSelected: 'border-amber-500 ring-2 ring-amber-400/50 shadow-lg shadow-amber-500/15',
    headerBg: 'bg-amber-50/80 border-amber-100'
  },
  result: {
    icon: CheckCircle2,
    label: 'Verified Result',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-900 font-bold',
    border: 'border-emerald-400',
    borderSelected: 'border-emerald-600 ring-2 ring-emerald-500/50 shadow-lg shadow-emerald-500/20',
    headerBg: 'bg-emerald-50 border-emerald-200'
  },
  failure: {
    icon: AlertTriangle,
    label: 'Execution Failure',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-900 font-bold',
    border: 'border-rose-400',
    borderSelected: 'border-rose-600 ring-2 ring-rose-500/50 shadow-lg shadow-rose-500/20',
    headerBg: 'bg-rose-50 border-rose-200'
  },
  fix: {
    icon: Wrench,
    label: 'Debugger Fix',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-900 font-bold',
    border: 'border-amber-400',
    borderSelected: 'border-amber-600 ring-2 ring-amber-500/50 shadow-lg shadow-amber-500/20',
    headerBg: 'bg-amber-50 border-amber-200'
  },
  question: {
    icon: HelpCircle,
    label: 'Core Hypothesis',
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-900 font-bold',
    border: 'border-purple-300',
    borderSelected: 'border-purple-500 ring-2 ring-purple-400/50 shadow-lg shadow-purple-500/15',
    headerBg: 'bg-purple-50/80 border-purple-100'
  },
  group: {
    icon: Sparkles,
    label: 'Topic Cluster',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-700',
    border: 'border-slate-300',
    borderSelected: 'border-slate-400',
    headerBg: 'bg-slate-50 border-slate-200'
  }
};

export const CustomNode = memo(({ id, data, selected }: NodeProps<{ node: ResearchNode }>) => {
  const node = data.node;
  const config = TYPE_CONFIG[node.type] || TYPE_CONFIG.paper;
  const Icon = config.icon;
  const deleteNode = useWorkspaceStore((s) => s.deleteNode);
  const setSelectedNodeId = useWorkspaceStore((s) => s.setSelectedNodeId);

  return (
    <div
      onClick={() => setSelectedNodeId(id)}
      className={`relative group w-80 rounded-2xl bg-white border transition-all duration-200 select-none cursor-pointer shadow-sm ${
        selected
          ? config.borderSelected
          : `${config.border} hover:border-slate-400 hover:shadow-md`
      }`}
    >
      {/* React Flow Handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-slate-400 !border-2 !border-white transition-colors hover:!bg-sky-500"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-slate-400 !border-2 !border-white transition-colors hover:!bg-sky-500"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!w-3 !h-3 !bg-slate-400 !border-2 !border-white transition-colors hover:!bg-sky-500"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!w-3 !h-3 !bg-slate-400 !border-2 !border-white transition-colors hover:!bg-sky-500"
      />

      {/* Header bar */}
      <div className={`p-3 rounded-t-2xl border-b flex items-center justify-between ${config.headerBg}`}>
        <div className="flex items-center gap-2 overflow-hidden">
          <div className={`p-1.5 rounded-lg ${config.badgeBg} ${config.badgeText}`}>
            <Icon className="w-4 h-4" />
          </div>
          <span className={`text-xs font-bold uppercase tracking-wider ${config.badgeText}`}>
            {config.label}
          </span>
        </div>

        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
          {node.link && (
            <a
              href={node.link}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1 rounded text-slate-500 hover:text-sky-600 hover:bg-white transition-colors"
              title="Open external source"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteNode(id);
            }}
            className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Delete node"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-2.5">
        <h4 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2">
          {node.title}
        </h4>

        <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
          {node.summary}
        </p>

        {/* Experiment Metrics if available */}
        {node.metrics && (
          <div className="grid grid-cols-2 gap-2 pt-1 pb-1">
            {node.metrics.accuracy && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2 text-center">
                <span className="text-[10px] text-emerald-700 block uppercase font-mono font-semibold">Accuracy</span>
                <span className="text-xs font-extrabold text-emerald-900 font-mono">{node.metrics.accuracy}</span>
              </div>
            )}
            {node.metrics.latency && (
              <div className="bg-sky-50 border border-sky-200 rounded-xl p-2 text-center">
                <span className="text-[10px] text-sky-700 block uppercase font-mono font-semibold">Latency</span>
                <span className="text-xs font-extrabold text-sky-900 font-mono">{node.metrics.latency}</span>
              </div>
            )}
          </div>
        )}

        {/* Footer: Tags & Agent Attribution */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex flex-wrap gap-1 max-w-[190px] overflow-hidden">
            {node.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-medium"
              >
                #{tag}
              </span>
            ))}
            {node.tags.length > 2 && (
              <span className="text-[10px] text-slate-400 font-medium">+{node.tags.length - 2}</span>
            )}
          </div>

          <span className="text-[10px] text-slate-600 font-mono bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 font-medium">
            {node.created_by}
          </span>
        </div>
      </div>
    </div>
  );
});

CustomNode.displayName = 'CustomNode';
