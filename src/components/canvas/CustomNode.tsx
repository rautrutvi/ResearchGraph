import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import {
  FileText,
  Globe,
  Database,
  Code2,
  StickyNote,
  CheckCircle2,
  AlertCircle,
  Wrench,
  HelpCircle,
  ExternalLink,
  Trash2
} from 'lucide-react';
import { ResearchNode, NodeType } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

const TYPE_CONFIG: Record<
  NodeType,
  {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    badgeStyle: string;
    borderStyle: string;
    iconColor: string;
  }
> = {
  paper: {
    icon: FileText,
    label: 'Paper',
    badgeStyle: 'bg-slate-100 text-slate-700',
    borderStyle: 'border-slate-200 hover:border-slate-300',
    iconColor: 'text-blue-600'
  },
  webpage: {
    icon: Globe,
    label: 'Webpage',
    badgeStyle: 'bg-slate-100 text-slate-700',
    borderStyle: 'border-slate-200 hover:border-slate-300',
    iconColor: 'text-slate-600'
  },
  dataset: {
    icon: Database,
    label: 'Dataset',
    badgeStyle: 'bg-slate-100 text-slate-700',
    borderStyle: 'border-slate-200 hover:border-slate-300',
    iconColor: 'text-emerald-600'
  },
  code: {
    icon: Code2,
    label: 'Repository',
    badgeStyle: 'bg-slate-100 text-slate-700',
    borderStyle: 'border-slate-200 hover:border-slate-300',
    iconColor: 'text-indigo-600'
  },
  note: {
    icon: StickyNote,
    label: 'Note',
    badgeStyle: 'bg-slate-100 text-slate-700',
    borderStyle: 'border-slate-200 hover:border-slate-300',
    iconColor: 'text-amber-600'
  },
  result: {
    icon: CheckCircle2,
    label: 'Result',
    badgeStyle: 'bg-emerald-50 text-emerald-800 font-semibold',
    borderStyle: 'border-emerald-300 bg-emerald-50/20 hover:border-emerald-400',
    iconColor: 'text-emerald-600'
  },
  failure: {
    icon: AlertCircle,
    label: 'Failure',
    badgeStyle: 'bg-rose-50 text-rose-800 font-semibold',
    borderStyle: 'border-rose-300 bg-rose-50/20 hover:border-rose-400',
    iconColor: 'text-rose-600'
  },
  fix: {
    icon: Wrench,
    label: 'Fix',
    badgeStyle: 'bg-amber-50 text-amber-800 font-semibold',
    borderStyle: 'border-amber-300 bg-amber-50/20 hover:border-amber-400',
    iconColor: 'text-amber-600'
  },
  question: {
    icon: HelpCircle,
    label: 'Hypothesis',
    badgeStyle: 'bg-blue-50 text-blue-800 font-semibold',
    borderStyle: 'border-blue-300 bg-blue-50/10 hover:border-blue-400',
    iconColor: 'text-blue-600'
  },
  group: {
    icon: FileText,
    label: 'Cluster',
    badgeStyle: 'bg-slate-100 text-slate-700',
    borderStyle: 'border-slate-200',
    iconColor: 'text-slate-500'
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
      className={`relative group w-80 rounded-xl bg-white border transition-all duration-150 select-none cursor-pointer shadow-[0_1px_3px_rgba(0,0,0,0.06)] ${
        selected
          ? 'border-blue-600 ring-2 ring-blue-100 shadow-[0_4px_12px_rgba(0,0,0,0.08)]'
          : config.borderStyle
      }`}
    >
      {/* Handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2.5 !h-2.5 !bg-slate-300 !border-2 !border-white transition-colors hover:!bg-blue-600"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-2.5 !h-2.5 !bg-slate-300 !border-2 !border-white transition-colors hover:!bg-blue-600"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!w-2.5 !h-2.5 !bg-slate-300 !border-2 !border-white transition-colors hover:!bg-blue-600"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!w-2.5 !h-2.5 !bg-slate-300 !border-2 !border-white transition-colors hover:!bg-blue-600"
      />

      {/* Top Meta Header */}
      <div className="px-3.5 pt-3 pb-2 flex items-center justify-between border-b border-slate-100">
        <div className="flex items-center gap-1.5">
          <Icon className={`w-3.5 h-3.5 ${config.iconColor}`} />
          <span className={`text-[11px] uppercase tracking-wide font-medium px-1.5 py-0.5 rounded ${config.badgeStyle}`}>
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
              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Open source"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteNode(id);
            }}
            className="p-1 rounded text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Remove"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-3.5 space-y-2">
        <h4 className="font-semibold text-xs text-slate-900 leading-snug line-clamp-2">
          {node.title}
        </h4>

        <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">
          {node.summary}
        </p>

        {/* Structured Metrics if available */}
        {node.metrics && (
          <div className="flex items-center gap-2 pt-1">
            {node.metrics.accuracy && (
              <div className="flex-1 bg-slate-50 border border-slate-200/80 rounded-lg px-2 py-1 text-center">
                <span className="text-[9px] text-slate-500 uppercase block font-medium">Accuracy</span>
                <span className="text-xs font-semibold text-slate-900">{node.metrics.accuracy}</span>
              </div>
            )}
            {node.metrics.latency && (
              <div className="flex-1 bg-slate-50 border border-slate-200/80 rounded-lg px-2 py-1 text-center">
                <span className="text-[9px] text-slate-500 uppercase block font-medium">Latency</span>
                <span className="text-xs font-semibold text-slate-900">{node.metrics.latency}</span>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
          <div className="flex items-center gap-1 overflow-hidden">
            {node.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="px-1.5 py-0.5 rounded bg-slate-50 text-slate-600 border border-slate-200/60 font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>

          <span className="font-mono text-slate-400">
            {node.created_by}
          </span>
        </div>
      </div>
    </div>
  );
});

CustomNode.displayName = 'CustomNode';
