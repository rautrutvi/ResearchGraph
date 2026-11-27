import React, { useState } from 'react';
import {
  Search,
  Plus,
  FileText,
  Database,
  Code2,
  StickyNote,
  CheckCircle2,
  AlertTriangle,
  FolderKanban,
  Loader2,
  HelpCircle,
  Wrench,
  Layers,
  PanelLeftClose,
  X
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

  const filterOptions: { type: NodeType | null; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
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
    <aside className="w-64 border-r border-slate-200 bg-white flex flex-col h-full z-10 select-none">
      {/* Workspace Header */}
      <div className="h-12 px-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2 overflow-hidden">
          <FolderKanban className="w-4 h-4 text-slate-700 shrink-0" />
          <div className="overflow-hidden">
            <h2 className="text-xs font-semibold text-slate-900 truncate">Face Detection Bench</h2>
            <p className="text-[10px] text-slate-500 font-mono">{nodes.length} nodes total</p>
          </div>
        </div>

        <button
          onClick={toggleLeftSidebar}
          className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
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
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-7 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all font-normal"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Filter by Entity Type */}
      <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
        <div className="px-2 py-1.5 flex items-center justify-between text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
          <span>Entity Directory</span>
          {typeFilter && (
            <button
              onClick={() => setTypeFilter(null)}
              className="text-blue-600 hover:underline font-normal capitalize"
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
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                isSelected
                  ? 'bg-slate-100 text-slate-900 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{opt.label}</span>
              </div>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                isSelected ? 'bg-white text-slate-800 font-semibold border border-slate-200' : 'text-slate-400'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Add Entity Section */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/50">
        <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider block mb-2">
          Add Entity
        </span>

        <form onSubmit={handleAddSource} className="space-y-2">
          <input
            type="text"
            value={inputSource}
            onChange={(e) => setInputSource(e.target.value)}
            placeholder="e.g. arxiv.org/abs/..."
            disabled={isAdding}
            className="w-full bg-white border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
          />

          <div className="flex items-center gap-1.5">
            <select
              value={selectedAddType}
              onChange={(e) => setSelectedAddType(e.target.value as NodeType)}
              disabled={isAdding}
              className="bg-white border border-slate-200 rounded-md px-2 py-1 text-xs text-slate-700 focus:outline-none focus:border-blue-600"
            >
              <option value="paper">Paper</option>
              <option value="code">Code</option>
              <option value="dataset">Dataset</option>
              <option value="note">Note</option>
            </select>

            <button
              type="submit"
              disabled={!inputSource.trim() || isAdding}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-1 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-md text-xs font-medium transition-colors"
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
    </aside>
  );
};
