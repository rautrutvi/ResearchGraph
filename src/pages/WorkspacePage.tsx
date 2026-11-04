import React from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { TopBar } from '../components/layout/TopBar';
import { LeftSidebar } from '../components/layout/LeftSidebar';
import { RightPanel } from '../components/layout/RightPanel';
import { AgentPanel } from '../components/layout/AgentPanel';
import { FlowCanvasInner } from '../components/canvas/FlowCanvas';
import { TopicFocusView } from '../components/views/TopicFocusView';
import { ListView } from '../components/views/ListView';
import { GridView } from '../components/views/GridView';
import { ExportModal } from './ExportModal';
import { Sparkles, CheckCircle2, FlaskConical } from 'lucide-react';

export const WorkspacePage: React.FC = () => {
  const {
    viewMode,
    showExportModal,
    setShowExportModal,
    isLeftSidebarOpen,
    edges,
    nodes,
    startOrganizeSequence,
    setActiveScreen
  } = useWorkspaceStore();

  const suggestedEdges = edges.filter((e) => e.suggested);
  const resultNodes = nodes.filter((n) => n.type === 'result');
  const hasFaceCluster = nodes.some((n) => n.group === 'Face Detection');

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <TopBar />

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar (collapsible) */}
        {isLeftSidebarOpen && <LeftSidebar />}

        {/* Center Canvas / Views */}
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {/* Subtle Guided Helper Banner */}
          {viewMode === 'graph' && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none select-none">
              {!hasFaceCluster ? (
                <div className="pointer-events-auto flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 border border-sky-300 shadow-md backdrop-blur-md text-xs text-slate-800 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-sky-600 animate-spin" />
                  <span>Tip: Click</span>
                  <button
                    onClick={startOrganizeSequence}
                    className="px-2.5 py-0.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold transition-colors shadow-sm"
                  >
                    "Organize with AI"
                  </button>
                  <span>to read & connect papers</span>
                </div>
              ) : suggestedEdges.length > 0 ? (
                <div className="pointer-events-auto flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 border border-amber-300 shadow-md backdrop-blur-md text-xs text-slate-800 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
                  <span>Candidate edges proposed: Click</span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-bold border border-emerald-300">
                    "Accept"
                  </span>
                  <span>on the dotted lines</span>
                </div>
              ) : resultNodes.length === 0 ? (
                <div className="pointer-events-auto flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 border border-emerald-300 shadow-md backdrop-blur-md text-xs text-slate-800 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Edges approved! Next step:</span>
                  <button
                    onClick={() => setActiveScreen('experiment')}
                    className="px-3 py-0.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors flex items-center gap-1 shadow-sm"
                  >
                    <FlaskConical className="w-3 h-3" />
                    <span>Run Reproduction</span>
                  </button>
                </div>
              ) : null}
            </div>
          )}

          <div className="flex-1 relative overflow-hidden">
            {viewMode === 'graph' && (
              <ReactFlowProvider>
                <FlowCanvasInner />
              </ReactFlowProvider>
            )}
            {viewMode === 'topic' && <TopicFocusView />}
            {viewMode === 'list' && <ListView />}
            {viewMode === 'grid' && <GridView />}
          </div>

          {/* Bottom Agent Panel (Collapsible floating dock) */}
          <AgentPanel />
        </main>

        {/* Right Details Panel (Opens only when node is clicked) */}
        <RightPanel />
      </div>

      {/* Export Modal */}
      {showExportModal && <ExportModal onClose={() => setShowExportModal(false)} />}
    </div>
  );
};
