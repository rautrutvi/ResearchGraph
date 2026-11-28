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
    answerCard
  } = useWorkspaceStore();

  const pipelineContainerRef = useRef<HTMLDivElement>(null);

  const inputNodes = nodes.filter((n) => getNodeLane(n) === 'input');
  const summaryNodes = nodes.filter((n) => getNodeLane(n) === 'summaries');
  const groupNodes = nodes.filter((n) => getNodeLane(n) === 'groups');
  const resultNodes = nodes.filter((n) => getNodeLane(n) === 'results');

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden" style={{ backgroundColor: '#0B0F19', color: '#FFFFFF' }}>
      <TopBar />

      <div className="flex-1 flex overflow-hidden relative">
        <main
          ref={pipelineContainerRef}
          className="flex-1 overflow-x-auto overflow-y-hidden p-4 relative select-none"
          style={{ backgroundColor: '#0D111D' }}
        >
          <ConnectorOverlay containerRef={pipelineContainerRef} />

          {/* 4 Lanes Container - Fits across screen! */}
          <div className="flex items-stretch gap-3.5 h-full w-full justify-between relative z-10 pb-1">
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
                  className="w-full h-9 flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-black transition-all duration-150 cursor-pointer shadow-lg hover:opacity-90 active:scale-95 disabled:opacity-50"
                  style={{ backgroundColor: '#F59E0B', color: '#000000' }}
                >
                  <Link2 className="w-4 h-4" strokeWidth={2.5} />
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
                  className="rounded-xl p-3 space-y-2 select-none shadow-xl"
                  style={{
                    backgroundColor: '#064E3B',
                    border: '2px solid #10B981',
                    borderLeft: '6px solid #34D399',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-200">
                      <Award className="w-4 h-4 text-emerald-300" strokeWidth={2.5} />
                      <span>Synthesized Answer</span>
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-mono font-black shadow"
                      style={{ backgroundColor: '#10B981', color: '#000000' }}
                    >
                      OPTIMAL
                    </span>
                  </div>

                  <h4 className="font-extrabold text-xs text-white leading-snug">
                    {answerCard.title}
                  </h4>

                  <p className="text-[11px] leading-relaxed font-normal text-emerald-100">
                    {answerCard.summary}
                  </p>

                  <div
                    className="p-2 rounded-lg text-[11px] font-medium shadow-inner"
                    style={{
                      backgroundColor: '#022C22',
                      border: '1.5px solid #059669',
                      color: '#D1FAE5',
                    }}
                  >
                    <span className="font-bold text-emerald-300">Recommendation: </span>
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

      {showExportModal && <ExportModal onClose={() => setShowExportModal(false)} />}
    </div>
  );
};
