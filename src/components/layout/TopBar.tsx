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
  Bot,
  Zap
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

  const screenTabs = [
    { key: 'workspace', label: 'Lanes', color: '#5AA9FF' },
    { key: 'experiment', label: 'Reproduce', color: '#F2A93B' },
    { key: 'memory', label: 'Memory', color: '#B58CFF' },
    { key: 'comparison', label: 'Compare', color: '#2EC4B6' },
  ];

  return (
    <header className="topbar-gradient px-4 py-3 z-20 select-none">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
        {/* Left: Logo & Project Name */}
        <div className="flex items-center gap-2.5 shrink-0 w-full lg:w-auto justify-between lg:justify-start">
          <div
            onClick={() => setActiveScreen('workspace')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'var(--amber)' }}
            >
              <Network className="w-4.5 h-4.5" style={{ color: 'var(--bg)' }} strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight flex items-center gap-2" style={{ color: 'var(--text)' }}>
                <span>ResearchGraph</span>
                <span
                  className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-md font-semibold"
                  style={{
                    backgroundColor: 'rgba(90,169,255,0.15)',
                    color: 'var(--sky)',
                    border: '1px solid rgba(90,169,255,0.3)',
                  }}
                >
                  Pipeline
                </span>
              </h1>
            </div>
          </div>

          {/* Screen Switcher - colorful tabs */}
          <nav className="hidden sm:flex items-center p-1 rounded-lg text-xs" style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}>
            {screenTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveScreen(tab.key as any)}
                className="px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150"
                style={{
                  backgroundColor: activeScreen === tab.key ? 'var(--surface-3)' : 'transparent',
                  color: activeScreen === tab.key ? tab.color : 'var(--text-muted)',
                  boxShadow: activeScreen === tab.key ? `inset 0 -2px 0 ${tab.color}` : 'none',
                }}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Quick Side Panel toggle on mobile */}
          <button
            onClick={toggleSidePanel}
            className="lg:hidden p-1.5 rounded-lg hover:bg-surface-3"
            style={{ color: 'var(--amber)' }}
          >
            <Bot className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Center: Editable Research Question & Constraint Chips */}
        <div className="flex-1 max-w-2xl w-full flex flex-col items-center gap-2">
          <div className="relative w-full">
            <Zap className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--amber)' }} strokeWidth={2} />
            <input
              type="text"
              value={researchQuestion}
              onChange={(e) => setResearchQuestion(e.target.value)}
              placeholder="What do you want to find out? (e.g. Which vision model is fastest on mobile?)"
              className="w-full rounded-lg pl-9 pr-4 py-2 text-xs font-medium focus:outline-none transition-all text-center"
              style={{
                backgroundColor: 'var(--surface-2)',
                border: '1.5px solid var(--border-strong)',
                color: 'var(--text)',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'var(--amber)';
                e.target.style.boxShadow = '0 0 0 3px rgba(242,169,59,0.2)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'var(--border-strong)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          {/* Constraint Chips */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {constraints.map((c, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold"
                style={{
                  backgroundColor: 'rgba(242,169,59,0.12)',
                  color: 'var(--amber)',
                  border: '1px solid rgba(242,169,59,0.3)',
                }}
              >
                <span>{c}</span>
                <button
                  type="button"
                  onClick={() => removeConstraint(idx)}
                  style={{ color: 'var(--coral)' }}
                  className="hover:opacity-80"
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
                  className="rounded-lg px-2 py-0.5 text-[10px] font-mono focus:outline-none"
                  style={{
                    backgroundColor: 'var(--surface-2)',
                    border: '1px solid var(--amber)',
                    color: 'var(--text)',
                  }}
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold"
                  style={{ backgroundColor: 'var(--amber)', color: 'var(--bg)' }}
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowConstraintInput(false)}
                  style={{ color: 'var(--text-faint)' }}
                  className="p-0.5 hover:opacity-80"
                >
                  <X className="w-3 h-3" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowConstraintInput(true)}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'transparent',
                  border: '1px dashed var(--border-strong)',
                  color: 'var(--text-faint)',
                }}
              >
                <Plus className="w-2.5 h-2.5" />
                <span>Add constraint</span>
              </button>
            )}
          </div>
        </div>

        {/* Right: Actions - colorful buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Tidy Up */}
          <button
            onClick={tidyUp}
            className="h-8 flex items-center gap-1.5 px-3 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer"
            style={{
              backgroundColor: 'transparent',
              border: '1px solid var(--border-strong)',
              color: 'var(--text-muted)',
            }}
            title="Auto-align cards"
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--sky)'; e.currentTarget.style.borderColor = 'var(--sky)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
          >
            <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Tidy up</span>
          </button>

          {/* Pause All */}
          <button
            onClick={handleTogglePauseAll}
            className="h-8 flex items-center gap-1.5 px-3 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer"
            style={{
              backgroundColor: allPaused ? 'rgba(242,169,59,0.15)' : 'transparent',
              border: allPaused ? '1px solid var(--amber)' : '1px solid var(--border-strong)',
              color: allPaused ? 'var(--amber)' : 'var(--text-muted)',
            }}
            title="Pause or resume all agents"
          >
            {allPaused
              ? <Play className="w-3.5 h-3.5" style={{ color: 'var(--amber)' }} strokeWidth={1.75} />
              : <Pause className="w-3.5 h-3.5" strokeWidth={1.75} />
            }
            <span className="hidden sm:inline">{allPaused ? 'Resume All' : 'Pause All'}</span>
          </button>

          {/* Export - bold amber */}
          <button
            onClick={() => setShowExportModal(true)}
            className="h-8 flex items-center gap-1.5 px-4 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer hover:opacity-90"
            style={{ backgroundColor: 'var(--amber)', color: 'var(--bg)' }}
            title="Export research dossier"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Export dossier</span>
          </button>

          {/* Load Sample */}
          <button
            onClick={loadSampleProject}
            className="h-8 flex items-center gap-1.5 px-3 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer"
            style={{
              backgroundColor: 'transparent',
              border: '1px solid var(--border-strong)',
              color: 'var(--text-muted)',
            }}
            title="Load sample project"
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--green)'; e.currentTarget.style.borderColor = 'var(--green)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
          >
            <FolderOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span className="hidden md:inline">Sample project</span>
          </button>

          {/* Reset Workspace */}
          {nodes.length > 0 && (
            <button
              onClick={clearWorkspace}
              className="h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-150"
              style={{ border: '1px solid var(--border-strong)', color: 'var(--text-faint)' }}
              title="Clear workspace"
              onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--coral)'; e.currentTarget.style.borderColor = 'var(--coral)'; e.currentTarget.style.backgroundColor = 'rgba(255,107,91,0.1)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-faint)'; e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          )}

          {/* Light / Dark */}
          <button
            onClick={toggleDarkMode}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-150"
            style={{ border: '1px solid var(--border-strong)', color: isDarkMode ? 'var(--amber)' : 'var(--text-muted)' }}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5" strokeWidth={1.75} /> : <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />}
          </button>

          {/* Agent Panel Toggle */}
          <button
            onClick={toggleSidePanel}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-150"
            style={{
              backgroundColor: isSidePanelOpen ? 'rgba(242,169,59,0.15)' : 'transparent',
              border: isSidePanelOpen ? '1px solid var(--amber)' : '1px solid var(--border-strong)',
              color: isSidePanelOpen ? 'var(--amber)' : 'var(--text-muted)',
            }}
            title="Toggle Agent & Timeline Panel"
          >
            <Bot className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </header>
  );
};
