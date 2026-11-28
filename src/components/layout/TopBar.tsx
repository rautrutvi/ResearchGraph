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
    { key: 'workspace', label: 'Lanes', color: '#60A5FA', activeBg: '#1E3A8A' },
    { key: 'experiment', label: 'Reproduce', color: '#FBBF24', activeBg: '#78350F' },
    { key: 'memory', label: 'Memory', color: '#C084FC', activeBg: '#4C1D95' },
    { key: 'comparison', label: 'Compare', color: '#34D399', activeBg: '#064E3B' },
  ];

  return (
    <header
      className="px-5 py-3 z-20 select-none shadow-md"
      style={{
        backgroundColor: '#111520',
        borderBottom: '2px solid #28334E',
      }}
    >
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
        {/* Left: Logo & Project Name */}
        <div className="flex items-center gap-3 shrink-0 w-full lg:w-auto justify-between lg:justify-start">
          <div
            onClick={() => setActiveScreen('workspace')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg"
              style={{ backgroundColor: '#F59E0B' }}
            >
              <Network className="w-5 h-5 text-black" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight flex items-center gap-2 text-white">
                <span>ResearchGraph</span>
                <span
                  className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-md font-bold"
                  style={{
                    backgroundColor: '#1E3A8A',
                    color: '#93C5FD',
                    border: '1.5px solid #3B82F6',
                  }}
                >
                  Pipeline
                </span>
              </h1>
            </div>
          </div>

          {/* Screen Switcher - solid colorful tabs */}
          <nav
            className="hidden sm:flex items-center p-1 rounded-xl text-xs shadow-inner"
            style={{ backgroundColor: '#1A2234', border: '1.5px solid #28334E' }}
          >
            {screenTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveScreen(tab.key as any)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer"
                style={{
                  backgroundColor: activeScreen === tab.key ? tab.activeBg : 'transparent',
                  color: activeScreen === tab.key ? '#FFFFFF' : '#94A3B8',
                  border: activeScreen === tab.key ? `1.5px solid ${tab.color}` : '1.5px solid transparent',
                  boxShadow: activeScreen === tab.key ? '0 2px 8px rgba(0,0,0,0.3)' : 'none',
                }}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Mobile Side Panel button */}
          <button
            onClick={toggleSidePanel}
            className="lg:hidden p-2 rounded-xl text-amber-400 bg-amber-950 border border-amber-600"
          >
            <Bot className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Center: Research Question Input Box */}
        <div className="flex-1 max-w-2xl w-full flex flex-col items-center gap-2">
          <div className="relative w-full">
            <Zap className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-amber-400" strokeWidth={2.5} />
            <input
              type="text"
              value={researchQuestion}
              onChange={(e) => setResearchQuestion(e.target.value)}
              placeholder="What do you want to find out? (e.g. Which vision model is fastest on mobile?)"
              className="w-full rounded-xl pl-9 pr-4 py-2 text-xs font-semibold focus:outline-none transition-all text-center placeholder-gray-400 shadow-inner"
              style={{
                backgroundColor: '#172238',
                border: '2px solid #3B82F6',
                color: '#FFFFFF',
              }}
            />
          </div>

          {/* Constraint Chips */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {constraints.map((c, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-mono font-bold shadow-sm"
                style={{
                  backgroundColor: '#78350F',
                  color: '#FEF3C7',
                  border: '1.5px solid #F59E0B',
                }}
              >
                <span>{c}</span>
                <button
                  type="button"
                  onClick={() => removeConstraint(idx)}
                  className="text-amber-200 hover:text-red-400"
                >
                  <X className="w-3 h-3" strokeWidth={2.5} />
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
                  className="rounded-lg px-2.5 py-0.5 text-[11px] font-mono text-white focus:outline-none"
                  style={{
                    backgroundColor: '#1E293B',
                    border: '1.5px solid #F59E0B',
                  }}
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold text-black"
                  style={{ backgroundColor: '#F59E0B' }}
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowConstraintInput(false)}
                  className="p-0.5 text-gray-400 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowConstraintInput(true)}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all cursor-pointer text-gray-300 hover:text-white"
                style={{
                  backgroundColor: '#1A2234',
                  border: '1.5px dashed #475569',
                }}
              >
                <Plus className="w-3 h-3" strokeWidth={2} />
                <span>Add constraint</span>
              </button>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Tidy Up */}
          <button
            onClick={tidyUp}
            className="h-8 flex items-center gap-1.5 px-3 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer shadow hover:opacity-90"
            style={{
              backgroundColor: '#1E3A8A',
              color: '#BFDBFE',
              border: '1.5px solid #3B82F6',
            }}
            title="Auto-align cards"
          >
            <LayoutGrid className="w-3.5 h-3.5" strokeWidth={2} />
            <span className="hidden sm:inline">Tidy up</span>
          </button>

          {/* Pause All */}
          <button
            onClick={handleTogglePauseAll}
            className="h-8 flex items-center gap-1.5 px-3 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer shadow hover:opacity-90"
            style={{
              backgroundColor: allPaused ? '#78350F' : '#1E293B',
              color: allPaused ? '#FDE68A' : '#94A3B8',
              border: allPaused ? '1.5px solid #F59E0B' : '1.5px solid #334155',
            }}
            title="Pause or resume all agents"
          >
            {allPaused
              ? <Play className="w-3.5 h-3.5 text-amber-400" strokeWidth={2} />
              : <Pause className="w-3.5 h-3.5" strokeWidth={2} />
            }
            <span className="hidden sm:inline">{allPaused ? 'Resume All' : 'Pause All'}</span>
          </button>

          {/* Export Dossier - Bold Amber */}
          <button
            onClick={() => setShowExportModal(true)}
            className="h-8 flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-extrabold transition-all duration-150 cursor-pointer shadow-md hover:opacity-90 active:scale-95"
            style={{ backgroundColor: '#F59E0B', color: '#000000' }}
            title="Export research dossier"
          >
            <Download className="w-4 h-4" strokeWidth={2.5} />
            <span>Export dossier</span>
          </button>

          {/* Load Sample Project - Bold Emerald Green */}
          <button
            onClick={loadSampleProject}
            className="h-8 flex items-center gap-1.5 px-3 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer shadow hover:opacity-90"
            style={{
              backgroundColor: '#064E3B',
              color: '#A7F3D0',
              border: '1.5px solid #10B981',
            }}
            title="Load sample project"
          >
            <FolderOpen className="w-3.5 h-3.5" strokeWidth={2} />
            <span className="hidden md:inline">Sample project</span>
          </button>

          {/* Reset Workspace */}
          {nodes.length > 0 && (
            <button
              onClick={clearWorkspace}
              className="h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-150 shadow"
              style={{ backgroundColor: '#7F1D1D', color: '#FCA5A5', border: '1.5px solid #EF4444' }}
              title="Clear workspace"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          )}

          {/* Light / Dark */}
          <button
            onClick={toggleDarkMode}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-150 text-amber-400 bg-slate-800 border border-slate-700 shadow"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5" strokeWidth={2} /> : <Moon className="w-3.5 h-3.5" strokeWidth={2} />}
          </button>

          {/* Agent Panel Toggle */}
          <button
            onClick={toggleSidePanel}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-150 shadow"
            style={{
              backgroundColor: isSidePanelOpen ? '#78350F' : '#1E293B',
              border: isSidePanelOpen ? '1.5px solid #F59E0B' : '1.5px solid #334155',
              color: isSidePanelOpen ? '#FDE68A' : '#94A3B8',
            }}
            title="Toggle Agent & Timeline Panel"
          >
            <Bot className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </div>
    </header>
  );
};
