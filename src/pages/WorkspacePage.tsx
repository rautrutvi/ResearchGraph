import React, { useRef } from 'react';
import { useWorkspaceStore, getNodeLane } from '../store/useWorkspaceStore';
import { TopBar } from '../components/layout/TopBar';
import { SidePanel } from '../components/layout/SidePanel';
import { Lane } from '../components/lanes/Lane';
import { SourceDropZone } from '../components/lanes/SourceDropZone';
import { SourceCard } from '../components/lanes/SourceCard';
import { SummaryCard } from '../components/lanes/SummaryCard';
import { GroupCard } from '../components/lanes/GroupCard';
import { ResultCard } from '../components/lanes/ResultCard';
import { EmptyState } from '../components/lanes/EmptyState';
import { ConnectorOverlay } from '../components/lanes/ConnectorOverlay';
import { ExportModal } from './ExportModal';
import { CursorShowcase } from '../components/common/CursorShowcase';
import {
  UploadCloud,
  Bot,
  Layers,
  Award,
  FlaskConical,
  Link2
} from 'lucide-react';

export const WorkspacePage: React.FC = () => {
  const {
    nodes,
    showExportModal,
    setShowExportModal,
    startOrganizeSequence,
    loadSampleProject,
    isOrganizing,
    isExperimentRunning,
    isWhatIfRunning,
    isDarkMode,
    answerCard
  } = useWorkspaceStore();

  const pipelineContainerRef = useRef<HTMLDivElement>(null);
  const [activeMobileLane, setActiveMobileLane] = React.useState<number>(1);

  const isBusy = isOrganizing || isExperimentRunning || isWhatIfRunning;

  const inputNodes = nodes.filter((n) => getNodeLane(n) === 'input');
  const summaryNodes = nodes.filter((n) => getNodeLane(n) === 'summaries');
  const groupNodes = nodes.filter((n) => getNodeLane(n) === 'groups');
  const resultNodes = nodes.filter((n) => getNodeLane(n) === 'results');

  const scrollToMobileLane = (laneIndex: number) => {
    setActiveMobileLane(laneIndex);
    if (pipelineContainerRef.current) {
      const lanes = pipelineContainerRef.current.querySelectorAll('[data-lane-type]');
      if (lanes[laneIndex - 1]) {
        lanes[laneIndex - 1].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  };

  return (
    <div
      data-running={isBusy ? 'true' : undefined}
      className={`flex flex-col h-[100dvh] w-full max-w-full overflow-hidden ${
        isDarkMode ? 'bg-[#0B0E17] text-[#F1F5F9]' : 'bg-[#F1F5F9] text-[#0F172A]'
      } ${isBusy ? 'is-running' : ''}`}
    >
      <TopBar />

      {/* Mobile Lane Selector (visible only on mobile screens < 640px) */}
      <div
        className="sm:hidden px-3 py-2 flex items-center justify-between gap-1.5 border-b shrink-0 z-10"
        style={{
          backgroundColor: isDarkMode ? 'rgba(11, 14, 23, 0.95)' : 'rgba(241, 245, 249, 0.95)',
          borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
        }}
      >
        {[
          { idx: 1, label: '1. Sources', count: inputNodes.length, color: '#2563EB' },
          { idx: 2, label: '2. Summaries', count: summaryNodes.length, color: '#7C3AED' },
          { idx: 3, label: '3. Groups', count: groupNodes.length, color: '#EA580C' },
          { idx: 4, label: '4. Results', count: resultNodes.length + (answerCard ? 1 : 0), color: '#059669' },
        ].map((tab) => (
          <button
            key={tab.idx}
            onClick={() => scrollToMobileLane(tab.idx)}
            className={`flex-1 py-1 px-1 rounded-md text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
              activeMobileLane === tab.idx
                ? 'text-white shadow-sm'
                : isDarkMode ? 'text-slate-400 bg-white/5' : 'text-slate-600 bg-slate-200/70'
            }`}
            style={{
              backgroundColor: activeMobileLane === tab.idx ? tab.color : undefined
            }}
          >
            <span className="truncate">{tab.label}</span>
            <span className="text-[9px] px-1 rounded bg-black/20 font-mono">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        <main
          ref={pipelineContainerRef}
          className={`flex-1 overflow-x-auto overflow-y-hidden p-2 sm:p-4 relative select-none ${
            isDarkMode ? 'bg-canvas-grid-dark' : 'bg-canvas-grid-light'
          }`}
        >
          <div className="hidden md:block">
            <ConnectorOverlay containerRef={pipelineContainerRef} />
          </div>

          {/* 4 Lanes Container - Cleanly fitting across viewport on desktop, smooth swipeable snap on mobile */}
          <div className="flex items-stretch gap-2.5 sm:gap-3.5 h-full w-full overflow-x-auto snap-x snap-mandatory sm:snap-none relative z-10 pb-1">
            {/* LANE 1: INPUT (BLUE) */}
            <Lane
              laneType="input"
              title="1. Add Your Sources"
              hint="Upload papers, repos or notes"
              icon={UploadCloud}
              count={inputNodes.length}
              colorScheme="blue"
            >
              <SourceDropZone />

              {inputNodes.length === 0 ? (
                <EmptyState
                  icon={UploadCloud}
                  title="No sources added yet"
                  description="Drop your first paper PDF, paste an arXiv/GitHub link, or load our sample project."
                  actionText="Load sample project"
                  onAction={loadSampleProject}
                  colorScheme="blue"
                />
              ) : (
                <div className="space-y-2.5">
                  {inputNodes.map((node) => (
                    <SourceCard key={node.id} node={node} />
                  ))}
                </div>
              )}
            </Lane>

            {/* LANE 2: SUMMARIES (PURPLE) */}
            <Lane
              laneType="summaries"
              title="2. AI Summaries"
              hint="Reader & Summarizer extractions"
              icon={Bot}
              count={summaryNodes.length}
              colorScheme="purple"
            >
              {summaryNodes.length === 0 ? (
                <EmptyState
                  icon={Bot}
                  title="Summaries appear here"
                  description="When you add a paper in Lane 1, Reader and Summarizer agents automatically extract trade-offs and contributions."
                  colorScheme="purple"
                />
              ) : (
                <div className="space-y-2.5">
                  {summaryNodes.map((node) => (
                    <SummaryCard key={node.id} node={node} />
                  ))}
                </div>
              )}
            </Lane>

            {/* LANE 3: GROUPS (ORANGE) */}
            <Lane
              laneType="groups"
              title="3. Groups and Links"
              hint="Clusterer themes & relationships"
              icon={Layers}
              count={groupNodes.length}
              colorScheme="orange"
            >
              {inputNodes.length > 0 && (
                <button
                  onClick={startOrganizeSequence}
                  disabled={isOrganizing}
                  className="w-full h-8 flex items-center justify-center gap-1.5 px-3 rounded-[8px] text-xs font-bold cursor-pointer disabled:opacity-50"
                  style={{
                    backgroundColor: '#F2A93B',
                    color: '#14161B',
                  }}
                >
                  <Link2 className="w-3.5 h-3.5 text-[#14161B]" strokeWidth={2} />
                  <span>{isOrganizing ? 'Clusterer mapping...' : 'Cluster and link'}</span>
                </button>
              )}

              {groupNodes.length === 0 ? (
                <EmptyState
                  icon={Layers}
                  title="No clusters formed yet"
                  description="The Clusterer agent will organize related architectures into thematic containers and propose suggested links."
                  actionText={inputNodes.length > 0 ? 'Cluster and link' : undefined}
                  onAction={inputNodes.length > 0 ? startOrganizeSequence : undefined}
                  colorScheme="orange"
                />
              ) : (
                <div className="space-y-2.5">
                  {groupNodes.map((node) => (
                    <GroupCard key={node.id} node={node} />
                  ))}
                </div>
              )}
            </Lane>

            {/* LANE 4: RESULTS (GREEN) */}
            <Lane
              laneType="results"
              title="4. Results and Answer"
              hint="Reproduced benchmarks & synthesis"
              icon={Award}
              count={resultNodes.length + (answerCard ? 1 : 0)}
              colorScheme="green"
            >
              {answerCard && (
                <div
                  className="relative z-10 rounded-[12px] p-3 space-y-2 select-none"
                  style={{
                    backgroundColor: '#D1FAE5',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                      <Award className="w-4 h-4 text-[#064E3B]" strokeWidth={2} />
                      <span>Synthesized Answer</span>
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold"
                      style={{ backgroundColor: '#22C55E', color: '#14161B' }}
                    >
                      OPTIMAL
                    </span>
                  </div>

                  <h4 className="font-bold text-xs text-[#064E3B] leading-snug">
                    {answerCard.title}
                  </h4>

                  <p className="text-[11px] leading-relaxed font-normal text-[#047857]">
                    {answerCard.summary}
                  </p>

                  <div
                    className="p-2.5 rounded-[10px] text-[11px] font-normal"
                    style={{
                      backgroundColor: '#ECFDF5',
                      color: '#064E3B',
                    }}
                  >
                    <span className="font-bold text-[#064E3B]">Recommendation: </span>
                    {answerCard.recommendation}
                  </div>
                </div>
              )}

              {resultNodes.length === 0 && !answerCard ? (
                <EmptyState
                  icon={FlaskConical}
                  title="No benchmarks executed"
                  description="Click 'Reproduce' on any paper or repository in Lane 1 to run automated benchmarks with self-healing Debugger agents."
                  colorScheme="green"
                />
              ) : (
                <div className="space-y-2.5">
                  {resultNodes.map((node) => (
                    <ResultCard key={node.id} node={node} />
                  ))}
                </div>
              )}
            </Lane>
          </div>
        </main>

        <SidePanel />
      </div>

      <CursorShowcase />

      {showExportModal && <ExportModal onClose={() => setShowExportModal(false)} />}
    </div>
  );
};
