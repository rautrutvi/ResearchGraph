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

export const WorkspacePage: React.FC = () => {
  const {
    viewMode,
    showExportModal,
    setShowExportModal,
    isLeftSidebarOpen,
  } = useWorkspaceStore();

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

          {/* Docked Bottom Agent Panel */}
          <AgentPanel />
        </main>

        {/* Right Details Panel (Opens when an entity is selected) */}
        <RightPanel />
      </div>

      {/* Export Modal */}
      {showExportModal && <ExportModal onClose={() => setShowExportModal(false)} />}
    </div>
  );
};
