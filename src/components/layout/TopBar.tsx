import React, { useState } from 'react';
import {
  Network,
  LayoutGrid,
  ListFilter,
  Layers,
  Share2,
  Download,
  Sparkles,
  Play,
  RotateCcw,
  FlaskConical,
  History,
  Scale,
  Check,
  Pause,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { ViewMode } from '../../types';

export const TopBar: React.FC = () => {
  const {
    viewMode,
    setViewMode,
    activeScreen,
    setActiveScreen,
    setShowExportModal,
    isOrganizing,
    organizePaused,
    startOrganizeSequence,
    pauseOrganizeSequence,
    resumeOrganizeSequence,
    resetWorkspace,
    isLeftSidebarOpen,
    toggleLeftSidebar,
  } = useWorkspaceStore();

  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="h-14 border-b border-slate-200 bg-white/95 backdrop-blur-md px-3 sm:px-4 flex items-center justify-between z-20 select-none shadow-sm">
      {/* Left: Sidebar Toggle, Logo & Core Navigation */}
      <div className="flex items-center gap-3">
        {activeScreen === 'workspace' && (
          <button
            onClick={toggleLeftSidebar}
            className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            title={isLeftSidebarOpen ? 'Hide sidebar (full canvas)' : 'Show sidebar'}
          >
            {isLeftSidebarOpen ? (
              <PanelLeftClose className="w-4 h-4 text-slate-600" />
            ) : (
              <PanelLeftOpen className="w-4 h-4 text-sky-600 font-bold" />
            )}
          </button>
        )}

        <button
          onClick={() => setActiveScreen('landing')}
          className="flex items-center gap-2 group text-left"
          title="Return to Home"
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform">
            <Network className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-900 hidden sm:inline">
            ResearchGraph
          </span>
        </button>

        <div className="h-4 w-[1px] bg-slate-200 hidden sm:block" />

        {/* Minimal Navigation Pills */}
        <nav className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveScreen('workspace')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeScreen === 'workspace'
                ? 'bg-white text-sky-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>Whiteboard</span>
          </button>
          <button
            onClick={() => setActiveScreen('experiment')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeScreen === 'experiment'
                ? 'bg-white text-emerald-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Reproduce</span>
          </button>
          <button
            onClick={() => setActiveScreen('memory')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeScreen === 'memory'
                ? 'bg-white text-amber-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Memory</span>
          </button>
          <button
            onClick={() => setActiveScreen('comparison')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeScreen === 'comparison'
                ? 'bg-white text-indigo-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Compare</span>
          </button>
        </nav>
      </div>

      {/* Center: View Switcher (Only active on Workspace screen) */}
      {activeScreen === 'workspace' && (
        <div className="hidden lg:flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200">
          {(
            [
              { id: 'graph', label: 'Graph', icon: Network },
              { id: 'topic', label: 'Topics', icon: Layers },
              { id: 'list', label: 'List', icon: ListFilter },
              { id: 'grid', label: 'Grid', icon: LayoutGrid },
            ] as const
          ).map((view) => {
            const Icon = view.icon;
            const active = viewMode === view.id;
            return (
              <button
                key={view.id}
                onClick={() => setViewMode(view.id as ViewMode)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  active
                    ? 'bg-white text-sky-700 shadow-sm font-bold border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title={`Switch to ${view.label} view`}
              >
                <Icon className="w-3 h-3" />
                <span>{view.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Right: Primary Action & Clean Secondary Actions */}
      <div className="flex items-center gap-2">
        {activeScreen === 'workspace' && (
          <>
            {isOrganizing ? (
              <button
                onClick={pauseOrganizeSequence}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100 text-xs font-bold animate-pulse transition-colors"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Pause Agents</span>
              </button>
            ) : organizePaused ? (
              <button
                onClick={resumeOrganizeSequence}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 text-xs font-bold transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Resume</span>
              </button>
            ) : (
              <button
                onClick={startOrganizeSequence}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-sky-600/20 active:scale-95 transition-all"
                title="AI agents will read papers, populate summaries, and suggest relationship edges"
              >
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>Organize with AI</span>
              </button>
            )}
          </>
        )}

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-sm"
          title="Share workspace link"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
        </button>

        {/* Export Button */}
        <button
          onClick={() => setShowExportModal(true)}
          className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-sm"
          title="Export as Markdown"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Export</span>
        </button>

        {/* Reset to demo */}
        <button
          onClick={resetWorkspace}
          className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition-colors"
          title="Reset to initial demo seed"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
