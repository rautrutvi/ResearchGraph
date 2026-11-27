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
    <header className="h-13 border-b border-slate-200 bg-white px-4 flex items-center justify-between z-20 select-none">
      {/* Left: Sidebar Toggle, Title */}
      <div className="flex items-center gap-3">
        {activeScreen === 'workspace' && (
          <button
            onClick={toggleLeftSidebar}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            title={isLeftSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {isLeftSidebarOpen ? (
              <PanelLeftClose className="w-4 h-4 text-slate-500" />
            ) : (
              <PanelLeftOpen className="w-4 h-4 text-blue-600" />
            )}
          </button>
        )}

        <button
          onClick={() => setActiveScreen('landing')}
          className="flex items-center gap-2 text-left group"
          title="Home"
        >
          <div className="w-6 h-6 rounded-md bg-slate-900 flex items-center justify-center text-white">
            <Network className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-slate-900">
            ResearchGraph
          </span>
        </button>

        <span className="text-slate-300 font-light">/</span>
        <span className="text-xs text-slate-500 hidden sm:inline font-medium">Face Detection Benchmark</span>
      </div>

      {/* Center: Clean Segmented Screen Navigation */}
      <nav className="flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/80">
        <button
          onClick={() => setActiveScreen('workspace')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
            activeScreen === 'workspace'
              ? 'bg-white text-slate-900 shadow-sm font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Network className="w-3.5 h-3.5" />
          <span>Canvas</span>
        </button>

        <button
          onClick={() => setActiveScreen('experiment')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
            activeScreen === 'experiment'
              ? 'bg-white text-slate-900 shadow-sm font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FlaskConical className="w-3.5 h-3.5 text-blue-600" />
          <span>Reproduce</span>
        </button>

        <button
          onClick={() => setActiveScreen('memory')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
            activeScreen === 'memory'
              ? 'bg-white text-slate-900 shadow-sm font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <History className="w-3.5 h-3.5 text-slate-500" />
          <span className="hidden md:inline">Memory</span>
        </button>

        <button
          onClick={() => setActiveScreen('comparison')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
            activeScreen === 'comparison'
              ? 'bg-white text-slate-900 shadow-sm font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Scale className="w-3.5 h-3.5 text-slate-500" />
          <span className="hidden md:inline">Compare</span>
        </button>
      </nav>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Canvas View Switcher (Only on workspace) */}
        {activeScreen === 'workspace' && (
          <div className="hidden lg:flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/80 mr-1">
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
                  className={`p-1.5 rounded-md text-xs transition-all ${
                    active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title={`${view.label} view`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>
        )}

        {/* Primary Action Button */}
        {activeScreen === 'workspace' && (
          <>
            {isOrganizing ? (
              <button
                onClick={pauseOrganizeSequence}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 text-xs font-medium transition-colors"
              >
                <Pause className="w-3 h-3" />
                <span>Pause</span>
              </button>
            ) : organizePaused ? (
              <button
                onClick={resumeOrganizeSequence}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-medium transition-colors"
              >
                <Play className="w-3 h-3" />
                <span>Resume</span>
              </button>
            ) : (
              <button
                onClick={startOrganizeSequence}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs shadow-sm transition-all"
                title="AI agents will read papers, summarize findings, and propose relations"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Organize with AI</span>
              </button>
            )}
          </>
        )}

        {/* Export Button */}
        <button
          onClick={() => setShowExportModal(true)}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium transition-colors"
          title="Export as Markdown"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Export</span>
        </button>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          title="Share link"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
        </button>

        {/* Reset */}
        <button
          onClick={resetWorkspace}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          title="Reset demo data"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
