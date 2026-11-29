import React, { useEffect } from 'react';
import { useWorkspaceStore } from './store/useWorkspaceStore';
import { WorkspacePage } from './pages/WorkspacePage';
import { LandingPage } from './pages/LandingPage';
import { ExperimentView } from './pages/ExperimentView';
import { ResearchMemoryPage } from './pages/ResearchMemoryPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { CursorTrail } from './components/common/CursorTrail';
import { ExportModal } from './pages/ExportModal';

export const App: React.FC = () => {
  const { activeScreen, showExportModal, setShowExportModal, isDarkMode } = useWorkspaceStore();

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      document.body.className = 'bg-[#0B0E17] text-[#F8FAFC] antialiased font-[\'IBM_Plex_Sans\',sans-serif] selection:bg-[#F2A93B]/20 selection:text-[#F2A93B]';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      document.body.className = 'bg-[#F8FAFC] text-[#0F172A] antialiased font-[\'IBM_Plex_Sans\',sans-serif] selection:bg-[#F2A93B]/20 selection:text-[#F2A93B]';
    }
  }, [isDarkMode]);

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
