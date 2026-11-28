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
    <div className="flex flex-col h-screen w-screen overflow-hidden" style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}>
      <TopBar />

      <div className="flex-1 flex overflow-hidden relative">
        <main
          ref={pipelineContainerRef}
          className="flex-1 overflow-x-auto overflow-y-hidden p-5 relative select-none bg-canvas-dots"
        >
          <ConnectorOverlay containerRef={pipelineContainerRef} />

          <div className="flex items-stretch gap-5 h-full min-w-max relative z-10 pb-2">
            {/* LANE 1: INPUT */}
            <Lane
              laneType="input"
              title="1. Add Your Sources"
              hint="Upload papers, repos, links or notes"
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
                <div className="space-y-3">
                  {inputNodes.map((node) => (
                    <SourceCard key={node.id} node={node} />
                  ))}
                </div>
              )}
            </Lane>

            {/* LANE 2: SUMMARIES */}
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
                <div className="space-y-3">
                  {summaryNodes.map((node) => (
                    <SummaryCard key={node.id} node={node} />
                  ))}
                </div>
              )}
            </Lane>

            {/* LANE 3: GROUPS */}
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
                  className="w-full h-9 flex items-center justify-center gap-1.5 px-3 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: '#F2A93B', color: 'var(--bg)' }}
                >
                  <Link2 className="w-3.5 h-3.5" strokeWidth={1.75} />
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
                <div className="space-y-3">
                  {groupNodes.map((node) => (
                    <GroupCard key={node.id} node={node} />
                  ))}
                </div>
              )}
            </Lane>

            {/* LANE 4: RESULTS */}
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
                  className="rounded-lg p-3 space-y-2 select-none"
                  style={{
                    backgroundColor: 'rgba(111,207,106,0.08)',
                    border: '1.5px solid rgba(111,207,106,0.4)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest" style={{ color: '#6FCF6A' }}>
                      <Award className="w-4 h-4" strokeWidth={1.75} />
                      <span>Synthesized Answer</span>
                    </span>
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold"
                      style={{ backgroundColor: '#6FCF6A', color: 'var(--bg)' }}
                    >
                      optimal
                    </span>
                  </div>

                  <h4 className="font-semibold text-xs leading-snug" style={{ color: 'var(--text)' }}>
                    {answerCard.title}
                  </h4>

                  <p className="text-[11px] leading-relaxed font-normal" style={{ color: 'var(--text-muted)' }}>
                    {answerCard.summary}
                  </p>

                  <div
                    className="p-2.5 rounded-lg text-[11px]"
                    style={{
                      backgroundColor: 'rgba(111,207,106,0.06)',
                      border: '1px solid rgba(111,207,106,0.25)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <span className="font-bold" style={{ color: '#6FCF6A' }}>Recommendation: </span>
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
                <div className="space-y-3">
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
