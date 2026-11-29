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
  Sparkles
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
    setActiveScreen,
    isCursorTrailEnabled,
    toggleCursorTrail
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
    { key: 'landing', label: 'Home' },
    { key: 'workspace', label: 'Lanes' },
    { key: 'experiment', label: 'Reproduce' },
    { key: 'memory', label: 'Memory' },
    { key: 'comparison', label: 'Compare' },
  ];

  return (
    <header
      className="px-5 py-2.5 z-20 select-none shadow-md transition-colors"
      style={{
        background: 'linear-gradient(90deg, #1D4ED8 0%, #6D28D9 33%, #C2410C 66%, #047857 100%)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
      }}
    >
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
        {/* Left: Logo & Project Name */}
        <div className="flex items-center gap-3 shrink-0 w-full lg:w-auto justify-between lg:justify-start">
          <div
            onClick={() => setActiveScreen('landing')}
            className="flex items-center gap-2 cursor-pointer group"
            title="Go to Home / Overview page"
          >
            <div
              className="w-8 h-8 rounded-[8px] flex items-center justify-center shadow-sm"
              style={{ backgroundColor: '#F2A93B' }}
            >
              <Network className="w-4 h-4 text-[#14161B]" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight flex items-center gap-2 text-white drop-shadow-sm">
                <span>ResearchGraph</span>
                <span
                  className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-[4px] font-bold"
                  style={{
                    backgroundColor: 'rgba(11, 14, 23, 0.65)',
                    color: '#F8FAFC',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                  }}
                >
                  Pipeline
                </span>
              </h1>
            </div>
          </div>

          {/* Screen Switcher */}
          <nav
            className="hidden sm:flex items-center p-0.5 rounded-[8px] text-xs backdrop-blur-sm"
            style={{
              backgroundColor: 'rgba(11, 14, 23, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}
          >
            {screenTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveScreen(tab.key as any)}
                className="px-3 py-1 rounded-[6px] text-xs font-bold transition-all cursor-pointer"
                style={{
                  backgroundColor: activeScreen === tab.key ? '#FFFFFF' : 'transparent',
                  color: activeScreen === tab.key ? '#0F172A' : '#F1F5F9',
                  boxShadow: activeScreen === tab.key ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Mobile Side Panel button */}
          <button
            onClick={toggleSidePanel}
            className="lg:hidden p-1.5 rounded-[8px] text-white hover:bg-black/30"
          >
            <Bot className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Center: Research Question Input Box */}
        <div className="flex-1 max-w-2xl w-full flex flex-col items-center gap-1.5">
          <div className="relative w-full search-field-wrapper">
            <input
              type="text"
              value={researchQuestion}
              onChange={(e) => setResearchQuestion(e.target.value)}
              placeholder="What do you want to find out? (e.g. Which vision model is fastest on mobile?)"
              className="w-full rounded-[8px] px-3.5 py-1.5 text-xs font-medium focus:outline-none transition-all text-center shadow-inner"
              style={{
                backgroundColor: 'rgba(11, 14, 23, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#FFFFFF',
              }}
              onFocus={(e) => { e.target.style.border = '2px solid #F2A93B'; }}
              onBlur={(e) => { e.target.style.border = '1px solid rgba(255, 255, 255, 0.25)'; }}
            />
          </div>

          {/* Constraint Chips - Colorfully coded */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {constraints.map((c, idx) => {
              const chipColors = [
                { bg: '#DBEAFE', text: '#1E3A8A' },
                { bg: '#EDE9FE', text: '#4C1D95' },
                { bg: '#FFEDD5', text: '#7C2D12' },
                { bg: '#D1FAE5', text: '#064E3B' },
              ];
              const col = chipColors[idx % chipColors.length];
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold shadow-xs"
                  style={{
                    backgroundColor: col.bg,
                    color: col.text,
                  }}
                >
                  <span>{c}</span>
                  <button
                    type="button"
                    onClick={() => removeConstraint(idx)}
                    className="opacity-70 hover:opacity-100 hover:text-[#EF4444]"
                  >
                    <X className="w-2.5 h-2.5" strokeWidth={2} />
                  </button>
                </span>
              );
            })}

            {showConstraintInput ? (
              <form onSubmit={handleAddConstraintSubmit} className="inline-flex items-center gap-1">
                <input
                  type="text"
                  value={newConstraint}
                  onChange={(e) => setNewConstraint(e.target.value)}
                  placeholder="e.g. Accuracy > 90%"
                  className="rounded-[6px] px-2 py-0.5 text-[10px] font-mono focus:outline-none text-white"
                  style={{
                    backgroundColor: 'rgba(11, 14, 23, 0.85)',
                    border: '1px solid #F2A93B',
                  }}
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold"
                  style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowConstraintInput(false)}
                  className="p-0.5 text-white/70 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowConstraintInput(true)}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono transition-all cursor-pointer text-white/90 hover:text-white"
                style={{
                  backgroundColor: 'rgba(11, 14, 23, 0.55)',
                  border: '1px dashed rgba(255, 255, 255, 0.4)',
                }}
              >
                <Plus className="w-2.5 h-2.5" strokeWidth={2} />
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
            className="h-8 flex items-center gap-1.5 px-3 rounded-[8px] text-xs font-medium cursor-pointer hover:bg-black/30 text-white"
            style={{
              backgroundColor: 'rgba(11, 14, 23, 0.55)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
            title="Auto-align cards"
          >
            <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Tidy up</span>
          </button>

          {/* Pause All */}
          <button
            onClick={handleTogglePauseAll}
            className="h-8 flex items-center gap-1.5 px-3 rounded-[8px] text-xs font-medium cursor-pointer hover:bg-black/30"
            style={{
              backgroundColor: allPaused
                ? '#F2A93B'
                : 'rgba(11, 14, 23, 0.55)',
              color: allPaused
                ? '#14161B'
                : '#FFFFFF',
              border: allPaused
                ? '1px solid #F2A93B'
                : '1px solid rgba(255, 255, 255, 0.2)',
            }}
            title="Pause or resume all agents"
          >
            {allPaused
              ? <Play className="w-3.5 h-3.5 text-[#14161B]" strokeWidth={1.75} />
              : <Pause className="w-3.5 h-3.5" strokeWidth={1.75} />
            }
            <span className="hidden sm:inline">{allPaused ? 'Resume All' : 'Pause All'}</span>
          </button>

          {/* Export Dossier - Primary Action Amber */}
          <button
            onClick={() => setShowExportModal(true)}
            className="h-8 flex items-center gap-1.5 px-3.5 rounded-[8px] text-xs font-bold cursor-pointer hover:brightness-110 shadow-sm"
            style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
            title="Export research dossier"
          >
            <Download className="w-3.5 h-3.5 text-[#14161B]" strokeWidth={2} />
            <span>Export dossier</span>
          </button>

          {/* Load Sample Project */}
          <button
            onClick={loadSampleProject}
            className="h-8 flex items-center gap-1.5 px-3 rounded-[8px] text-xs font-medium cursor-pointer hover:bg-black/30 text-white"
            style={{
              backgroundColor: 'rgba(11, 14, 23, 0.55)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
            title="Load sample project"
          >
            <FolderOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span className="hidden md:inline">Sample project</span>
          </button>

          {/* Reset Workspace */}
          {nodes.length > 0 && (
            <button
              onClick={clearWorkspace}
              className="btn-delete h-8 w-8 rounded-[8px] flex items-center justify-center hover:bg-black/30 text-white"
              style={{
                backgroundColor: 'rgba(11, 14, 23, 0.55)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
              }}
              title="Clear workspace"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          )}

          {/* Rainbow Cursor Glow Trail Toggle */}
          <button
            onClick={toggleCursorTrail}
            className={`h-8 w-8 rounded-[8px] flex items-center justify-center border transition-all ${
              isCursorTrailEnabled
                ? 'border-transparent bg-gradient-to-r from-[#FF3366] via-[#FFD200] to-[#00D2FF] text-white shadow-[0_0_15px_rgba(255,119,0,0.5)]'
                : 'text-white/60 border-white/20 bg-black/40 hover:bg-black/60 hover:text-white'
            }`}
            title={isCursorTrailEnabled ? 'Disable Rainbow Cursor Trail' : 'Enable Rainbow Cursor Trail'}
          >
            <Sparkles className={`w-3.5 h-3.5 ${isCursorTrailEnabled ? 'text-white drop-shadow' : ''}`} strokeWidth={1.75} />
          </button>

          {/* Light / Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="h-8 w-8 rounded-[8px] flex items-center justify-center border transition-colors text-white border-white/20 bg-black/40 hover:bg-black/60"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5 text-[#F2A93B]" strokeWidth={1.75} /> : <Moon className="w-3.5 h-3.5 text-[#F2A93B]" strokeWidth={1.75} />}
          </button>

          {/* Agent Panel Toggle */}
          <button
            onClick={toggleSidePanel}
            className="h-8 w-8 rounded-[8px] flex items-center justify-center"
            style={{
              backgroundColor: isSidePanelOpen
                ? '#F2A93B'
                : 'rgba(11, 14, 23, 0.55)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: isSidePanelOpen
                ? '#14161B'
                : '#FFFFFF',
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
