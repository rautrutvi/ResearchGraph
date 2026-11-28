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

  const screenTabs = [
    { key: 'workspace', label: 'Lanes' },
    { key: 'experiment', label: 'Reproduce' },
    { key: 'memory', label: 'Memory' },
    { key: 'comparison', label: 'Compare' },
  ];

  return (
    <header
      className="px-5 py-2.5 z-20 select-none shadow-sm"
      style={{
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
      }}
    >
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
        {/* Left: Logo & Project Name */}
        <div className="flex items-center gap-3 shrink-0 w-full lg:w-auto justify-between lg:justify-start">
          <div
            onClick={() => setActiveScreen('workspace')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div
              className="w-8 h-8 rounded-[8px] flex items-center justify-center shadow-xs"
              style={{ backgroundColor: '#F2A93B' }}
            >
              <Network className="w-4 h-4 text-[#14161B]" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight flex items-center gap-2 text-[#0F172A]">
                <span>ResearchGraph</span>
                <span
                  className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-[4px] font-bold"
                  style={{
                    backgroundColor: '#F1F5F9',
                    color: '#475569',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  Pipeline
                </span>
              </h1>
            </div>
          </div>

          {/* Screen Switcher */}
          <nav
            className="hidden sm:flex items-center p-0.5 rounded-[8px] text-xs"
            style={{ backgroundColor: '#F1F5F9', border: '1px solid #E2E8F0' }}
          >
            {screenTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveScreen(tab.key as any)}
                className="px-3 py-1 rounded-[6px] text-xs font-bold transition-colors cursor-pointer"
                style={{
                  backgroundColor: activeScreen === tab.key ? '#FFFFFF' : 'transparent',
                  color: activeScreen === tab.key ? '#0F172A' : '#64748B',
                  boxShadow: activeScreen === tab.key ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                }}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Mobile Side Panel button */}
          <button
            onClick={toggleSidePanel}
            className="lg:hidden p-1.5 rounded-[8px] text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            <Bot className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Center: Research Question Input Box */}
        <div className="flex-1 max-w-2xl w-full flex flex-col items-center gap-1.5">
          <div className="relative w-full">
            <input
              type="text"
              value={researchQuestion}
              onChange={(e) => setResearchQuestion(e.target.value)}
              placeholder="What do you want to find out? (e.g. Which vision model is fastest on mobile?)"
              className="w-full rounded-[8px] px-3.5 py-1.5 text-xs font-medium focus:outline-none transition-all text-center"
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #CBD5E1',
                color: '#0F172A',
              }}
              onFocus={(e) => { e.target.style.border = '2px solid #F2A93B'; }}
              onBlur={(e) => { e.target.style.border = '1px solid #CBD5E1'; }}
            />
          </div>

          {/* Constraint Chips */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {constraints.map((c, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium"
                style={{
                  backgroundColor: '#F1F5F9',
                  color: '#334155',
                  border: '1px solid #CBD5E1',
                }}
              >
                <span>{c}</span>
                <button
                  type="button"
                  onClick={() => removeConstraint(idx)}
                  className="text-[#94A3B8] hover:text-[#EF4444]"
                >
                  <X className="w-2.5 h-2.5" strokeWidth={2} />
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
                  className="rounded-[6px] px-2 py-0.5 text-[10px] font-mono text-[#0F172A] focus:outline-none"
                  style={{
                    backgroundColor: '#FFFFFF',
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
                  className="p-0.5 text-[#94A3B8] hover:text-[#0F172A]"
                >
                  <X className="w-3 h-3" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowConstraintInput(true)}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono transition-all cursor-pointer text-[#64748B] hover:text-[#0F172A]"
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px dashed #CBD5E1',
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
            className="h-8 flex items-center gap-1.5 px-3 rounded-[8px] text-xs font-medium cursor-pointer hover:bg-[#F8FAFC]"
            style={{
              backgroundColor: '#FFFFFF',
              color: '#334155',
              border: '1px solid #CBD5E1',
            }}
            title="Auto-align cards"
          >
            <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Tidy up</span>
          </button>

          {/* Pause All */}
          <button
            onClick={handleTogglePauseAll}
            className="h-8 flex items-center gap-1.5 px-3 rounded-[8px] text-xs font-medium cursor-pointer"
            style={{
              backgroundColor: allPaused ? '#FEF3C7' : '#FFFFFF',
              color: allPaused ? '#B45309' : '#334155',
              border: allPaused ? '1px solid #F2A93B' : '1px solid #CBD5E1',
            }}
            title="Pause or resume all agents"
          >
            {allPaused
              ? <Play className="w-3.5 h-3.5 text-[#B45309]" strokeWidth={1.75} />
              : <Pause className="w-3.5 h-3.5" strokeWidth={1.75} />
            }
            <span className="hidden sm:inline">{allPaused ? 'Resume All' : 'Pause All'}</span>
          </button>

          {/* Export Dossier - Primary Action Amber */}
          <button
            onClick={() => setShowExportModal(true)}
            className="h-8 flex items-center gap-1.5 px-3.5 rounded-[8px] text-xs font-bold cursor-pointer hover:brightness-105"
            style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
            title="Export research dossier"
          >
            <Download className="w-3.5 h-3.5 text-[#14161B]" strokeWidth={2} />
            <span>Export dossier</span>
          </button>

          {/* Load Sample Project */}
          <button
            onClick={loadSampleProject}
            className="h-8 flex items-center gap-1.5 px-3 rounded-[8px] text-xs font-medium cursor-pointer hover:bg-[#F8FAFC]"
            style={{
              backgroundColor: '#FFFFFF',
              color: '#334155',
              border: '1px solid #CBD5E1',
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
              className="h-8 w-8 rounded-[8px] flex items-center justify-center hover:bg-[#F8FAFC]"
              style={{ backgroundColor: '#FFFFFF', color: '#64748B', border: '1px solid #CBD5E1' }}
              title="Clear workspace"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          )}

          {/* Light / Dark */}
          <button
            onClick={toggleDarkMode}
            className="h-8 w-8 rounded-[8px] flex items-center justify-center text-[#64748B] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC]"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5 text-[#F2A93B]" strokeWidth={1.75} /> : <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />}
          </button>

          {/* Agent Panel Toggle */}
          <button
            onClick={toggleSidePanel}
            className="h-8 w-8 rounded-[8px] flex items-center justify-center"
            style={{
              backgroundColor: isSidePanelOpen ? '#FEF3C7' : '#FFFFFF',
              border: isSidePanelOpen ? '1px solid #F2A93B' : '1px solid #CBD5E1',
              color: isSidePanelOpen ? '#B45309' : '#334155',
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
