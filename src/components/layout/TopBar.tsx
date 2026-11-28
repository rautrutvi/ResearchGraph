import React, { useState } from 'react';
import {
  Network,
  Download,
  FolderOpen,
  Sun,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Plus,
  X,
  LayoutGrid,
  Bot
} from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

export const TopBar: React.FC = () => {
  const {
    researchQuestion,
    setResearchQuestion,
    constraints,
    addConstraint,
    removeConstraint,
    isDarkMode,
    toggleDarkMode,
    setShowExportModal,
    loadSampleProject,
    clearWorkspace,
    tidyUp,
    nodes,
    toggleSidePanel,
    isSidePanelOpen,
    activeScreen,
    setActiveScreen
  } = useWorkspaceStore();

  const [newConstraint, setNewConstraint] = useState('');
  const [showConstraintInput, setShowConstraintInput] = useState(false);
  const [allPaused, setAllPaused] = useState(false);

  const handleAddConstraintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newConstraint.trim()) {
      addConstraint(newConstraint.trim());
      setNewConstraint('');
      setShowConstraintInput(false);
    }
  };

  const handleTogglePauseAll = () => {
    setAllPaused(!allPaused);
  };

  return (
    <header className="border-b border-border bg-surface px-4 py-2.5 z-20 select-none">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
        {/* Left: Logo & Project Name */}
        <div className="flex items-center gap-2.5 shrink-0 w-full lg:w-auto justify-between lg:justify-start">
          <div
            onClick={() => setActiveScreen('workspace')}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="w-7 h-7 rounded-card bg-surface-2 border border-border-strong flex items-center justify-center text-accent-amber">
              <Network className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-text flex items-center gap-1.5">
                <span>ResearchGraph</span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-surface-2 text-text-muted border border-border">
                  Pipeline
                </span>
              </h1>
            </div>
          </div>

          {/* Screen Switcher */}
          <nav className="hidden sm:flex items-center bg-surface-2 p-0.5 rounded-card border border-border text-xs">
            <button
              onClick={() => setActiveScreen('workspace')}
              className={`px-2.5 py-1 rounded-card text-xs font-medium transition-colors duration-120 ${
                activeScreen === 'workspace'
                  ? 'bg-surface-3 text-text'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              Lanes
            </button>
            <button
              onClick={() => setActiveScreen('experiment')}
              className={`px-2.5 py-1 rounded-card text-xs font-medium transition-colors duration-120 ${
                activeScreen === 'experiment'
                  ? 'bg-surface-3 text-text'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              Reproduce
            </button>
            <button
              onClick={() => setActiveScreen('memory')}
              className={`px-2.5 py-1 rounded-card text-xs font-medium transition-colors duration-120 ${
                activeScreen === 'memory'
                  ? 'bg-surface-3 text-text'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              Memory
            </button>
            <button
              onClick={() => setActiveScreen('comparison')}
              className={`px-2.5 py-1 rounded-card text-xs font-medium transition-colors duration-120 ${
                activeScreen === 'comparison'
                  ? 'bg-surface-3 text-text'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              Compare
            </button>
          </nav>

          {/* Quick Side Panel toggle on mobile */}
          <button
            onClick={toggleSidePanel}
            className="lg:hidden p-1.5 rounded-card text-text-muted hover:text-text hover:bg-surface-2"
          >
            <Bot className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Center: Editable Research Question & Constraint Chips */}
        <div className="flex-1 max-w-2xl w-full flex flex-col items-center gap-1.5">
          <div className="relative w-full">
            <input
              type="text"
              value={researchQuestion}
              onChange={(e) => setResearchQuestion(e.target.value)}
              placeholder="What do you want to find out? (e.g. Which vision model is fastest on mobile?)"
              className="w-full bg-surface-2 border border-border rounded-card px-3.5 py-1.5 text-xs text-text placeholder-text-faint focus:outline-none focus:border-accent-amber focus:ring-2 focus:ring-accent-amber/25 font-normal transition-colors text-center"
            />
          </div>

          {/* Constraint Chips */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {constraints.map((c, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-2 text-text-muted border border-border text-[10px] font-mono font-normal"
              >
                <span>{c}</span>
                <button
                  type="button"
                  onClick={() => removeConstraint(idx)}
                  className="text-text-faint hover:text-accent-coral"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
            ))}

            {showConstraintInput ? (
              <form onSubmit={handleAddConstraintSubmit} className="inline-flex items-center gap-1">
                <input
                  type="text"
                  value={newConstraint}
                  onChange={(e) => setNewConstraint(e.target.value)}
                  placeholder="e.g. Accuracy > 90%"
                  className="bg-surface-2 border border-accent-amber rounded-card px-2 py-0.5 text-[10px] font-mono text-text focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2 py-0.5 bg-accent-amber text-bg rounded-card text-[10px] font-medium"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowConstraintInput(false)}
                  className="p-0.5 text-text-faint hover:text-text"
                >
                  <X className="w-3 h-3" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowConstraintInput(true)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface text-text-faint hover:text-text border border-dashed border-border-strong text-[10px] font-mono transition-colors cursor-pointer"
              >
                <Plus className="w-2.5 h-2.5" />
                <span>Add constraint</span>
              </button>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Tidy Up Button */}
          <button
            onClick={tidyUp}
            className="h-8 flex items-center gap-1 px-2.5 rounded-card bg-transparent hover:bg-surface-3 text-text-muted hover:text-text border border-border-strong text-xs font-medium transition-colors duration-120 cursor-pointer"
            title="Auto-align cards into neat columns with zero overlap"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-text-muted" strokeWidth={1.75} />
            <span className="hidden sm:inline">Tidy up</span>
          </button>

          {/* Pause All */}
          <button
            onClick={handleTogglePauseAll}
            className={`h-8 flex items-center gap-1 px-2.5 rounded-card text-xs font-medium transition-colors duration-120 cursor-pointer border ${
              allPaused
                ? 'bg-surface-3 text-accent-amber border-accent-amber'
                : 'bg-transparent hover:bg-surface-3 text-text-muted hover:text-text border-border-strong'
            }`}
            title="Pause or resume all autonomous agent tasks"
          >
            {allPaused ? <Play className="w-3.5 h-3.5 text-accent-amber" strokeWidth={1.75} /> : <Pause className="w-3.5 h-3.5 text-text-muted" strokeWidth={1.75} />}
            <span className="hidden sm:inline">{allPaused ? 'Resume All' : 'Pause All'}</span>
          </button>

          {/* Export Report */}
          <button
            onClick={() => setShowExportModal(true)}
            className="h-8 flex items-center gap-1 px-3 rounded-card bg-accent-amber hover:bg-[#E59E30] text-bg text-xs font-medium transition-colors duration-120 cursor-pointer"
            title="Export research dossier as Markdown"
          >
            <Download className="w-3.5 h-3.5 text-bg" strokeWidth={1.75} />
            <span>Export dossier</span>
          </button>

          {/* Load Sample Project */}
          <button
            onClick={loadSampleProject}
            className="h-8 flex items-center gap-1 px-2.5 rounded-card bg-transparent hover:bg-surface-3 text-text-muted hover:text-text border border-border-strong text-xs font-medium transition-colors duration-120 cursor-pointer"
            title="Load sample project"
          >
            <FolderOpen className="w-3.5 h-3.5 text-text-muted" strokeWidth={1.75} />
            <span className="hidden md:inline">Sample project</span>
          </button>

          {/* Reset Workspace if not empty */}
          {nodes.length > 0 && (
            <button
              onClick={clearWorkspace}
              className="h-8 w-8 rounded-card text-text-faint hover:text-accent-coral hover:bg-surface-3 border border-border-strong transition-colors duration-120 flex items-center justify-center"
              title="Clear workspace"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          )}

          {/* Light / Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="h-8 w-8 rounded-card text-text-muted hover:text-text hover:bg-surface-3 border border-border-strong transition-colors duration-120 flex items-center justify-center"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5 text-accent-amber" strokeWidth={1.75} /> : <Moon className="w-3.5 h-3.5 text-text-muted" strokeWidth={1.75} />}
          </button>

          {/* Agent Side Panel Drawer Toggle */}
          <button
            onClick={toggleSidePanel}
            className={`h-8 w-8 rounded-card border transition-colors duration-120 flex items-center justify-center ${
              isSidePanelOpen
                ? 'bg-surface-3 text-accent-amber border-accent-amber'
                : 'bg-transparent text-text-muted hover:text-text hover:bg-surface-3 border-border-strong'
            }`}
            title="Toggle Agent & Timeline Panel"
          >
            <Bot className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </header>
  );
};
