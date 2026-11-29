import React from 'react';
import { useWorkspaceStore } from './store/useWorkspaceStore';
import { WorkspacePage } from './pages/WorkspacePage';
import { LandingPage } from './pages/LandingPage';
import { ExperimentView } from './pages/ExperimentView';
import { ResearchMemoryPage } from './pages/ResearchMemoryPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { CursorTrail } from './components/common/CursorTrail';
import { ExportModal } from './pages/ExportModal';

export const App: React.FC = () => {
  const { activeScreen, showExportModal, setShowExportModal } = useWorkspaceStore();

  const renderScreen = () => {
    switch (activeScreen) {
      case 'landing':
        return <LandingPage />;
      case 'experiment':
        return <ExperimentView />;
      case 'memory':
        return <ResearchMemoryPage />;
      case 'comparison':
        return <ComparisonPage />;
      case 'workspace':
      default:
        return <WorkspacePage />;
    }
  };

  return (
    <>
      <CursorTrail />
      {renderScreen()}
      {showExportModal && (
        <ExportModal onClose={() => setShowExportModal(false)} />
      )}
    </>
  );
};
