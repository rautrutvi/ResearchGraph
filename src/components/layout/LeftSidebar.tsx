import React, { useState } from 'react';
import {
  Search,
  Plus,
  Filter,
  FileText,
  Database,
  Code2,
  StickyNote,
  CheckCircle2,
  AlertTriangle,
  FolderOpen,
  Loader2,
  Sparkles,
  HelpCircle,
  Wrench,
  Layers,
  PanelLeftClose
} from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { NodeType } from '../../types';

export const LeftSidebar: React.FC = () => {
  const {
    nodes,
    searchQuery,
    setSearchQuery,
    typeFilter,
    setTypeFilter,
    addNewSource,
    toggleLeftSidebar
  } = useWorkspaceStore();

  const [inputSource, setInputSource] = useState('');
  const [selectedAddType, setSelectedAddType] = useState<NodeType>('paper');
  const [isAdding, setIsAdding] = useState(false);

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputSource.trim() || isAdding) return;
    setIsAdding(true);
    try {
      await addNewSource(inputSource.trim(), selectedAddType);
      setInputSource('');
    } finally {
      setIsAdding(false);
    }
  };

  const nodeTypeCounts = nodes.reduce((acc, node) => {
    acc[node.type] = (acc[node.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const filterOptions: { type: NodeType | null; label: string; icon: any }[] = [
    { type: null, label: 'All Entities', icon: Layers },
    { type: 'paper', label: 'Papers', icon: FileText },
    { type: 'dataset', label: 'Datasets', icon: Database },
    { type: 'code', label: 'Code Repos', icon: Code2 },
    { type: 'result', label: 'Results', icon: CheckCircle2 },
    { type: 'failure', label: 'Failures', icon: AlertTriangle },
    { type: 'fix', label: 'Fixes', icon: Wrench },
    { type: 'note', label: 'Notes', icon: StickyNote },
    { type: 'question', label: 'Questions', icon: HelpCircle },
  ];

  return (
    <aside className="w-68 border-r border-slate-200 bg-white flex flex-col h-full z-10 select-none shadow-sm">
      {/* Workspace Header */}
      <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2 overflow-hidden">
          <FolderOpen className="w-4 h-4 text-sky-600 shrink-0" />
          <div className="overflow-hidden">
            <h2 className="text-xs font-bold text-slate-900 truncate">Face Detection Bench</h2>
            <p className="text-[10px] text-slate-500 font-mono">{nodes.length} nodes on canvas</p>
          </div>
        </div>

        <button
          onClick={toggleLeftSidebar}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          title="Collapse sidebar"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      {/* Clean Search Input */}
      <div className="p-3 border-b border-slate-200">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search papers or tags..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition-all font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs px-1"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Add Source Input (Clean & High Contrast) */}
      <div className="p-3 border-b border-slate-200 bg-sky-50/30">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-sky-600" />
            <span>Add Source</span>
          </span>
          <span className="text-[10px] text-slate-500 font-mono">arXiv / GitHub</span>
        </div>

        <form onSubmit={handleAddSource} className="space-y-2">
          <input
            type="text"
            value={inputSource}
            onChange={(e) => setInputSource(e.target.value)}
            placeholder="e.g. arxiv.org/abs/2308.08638"
            disabled={isAdding}
            className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition-all"
          />

          <div className="flex items-center gap-1.5">
            <select
              value={selectedAddType}
              onChange={(e) => setSelectedAddType(e.target.value as NodeType)}
              disabled={isAdding}
              className="bg-white border border-slate-200 rounded-xl px-2 py-1 text-[11px] text-slate-700 focus:outline-none focus:border-sky-500 font-medium"
            >
              <option value="paper">Paper (arXiv)</option>
              <option value="code">Code Repo</option>
              <option value="dataset">Dataset</option>
              <option value="webpage">Webpage</option>
              <option value="note">Note</option>
            </select>

            <button
              type="submit"
              disabled={!inputSource.trim() || isAdding}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-1 bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              {isAdding ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Adding...</span>
                </>
              ) : (
                <>
                  <Plus className="w-3 h-3" />
                  <span>Add</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Filter by Type */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        <div className="flex items-center justify-between px-2 py-1 mb-1 text-[10px] font-mono uppercase text-slate-500 font-bold">
          <span>Filter by Type</span>
          {typeFilter && (
            <button
              onClick={() => setTypeFilter(null)}
              className="text-sky-600 hover:underline font-semibold"
            >
              Reset
            </button>
          )}
        </div>

        {filterOptions.map((opt) => {
          const Icon = opt.icon;
          const count = opt.type ? nodeTypeCounts[opt.type] || 0 : nodes.length;
          const isSelected = typeFilter === opt.type;

          return (
            <button
              key={opt.label}
              onClick={() => setTypeFilter(opt.type)}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                isSelected
                  ? 'bg-sky-100 text-sky-900 border border-sky-300 shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-sky-700' : 'text-slate-500'}`} />
                <span>{opt.label}</span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.2 rounded-full font-bold ${
                isSelected ? 'bg-sky-200 text-sky-900' : 'bg-slate-100 text-slate-600'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
