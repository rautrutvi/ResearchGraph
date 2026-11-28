import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Wrench,
  Sliders,
  TrendingUp,
  Award,
  Sparkles,
  Play,
  RotateCcw,
  Trash2
} from 'lucide-react';
import { ResearchNode } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

interface ResultCardProps {
  node: ResearchNode;
}

export const ResultCard: React.FC<ResultCardProps> = ({ node }) => {
  const {
    selectedNodeId,
    setSelectedNodeId,
    deleteNode,
    runWhatIfSequence,
    isWhatIfRunning,
    whatIfComparison
  } = useWorkspaceStore();

  const [sliderVal, setSliderVal] = useState<number>(64);
  const [showWhatIfControls, setShowWhatIfControls] = useState<boolean>(false);

  const isSelected = selectedNodeId === node.id;
  const isFailure = node.type === 'failure';
  const isFix = node.type === 'fix';
  const isAnswer = node.title.toLowerCase().includes('answer') || node.tags.includes('Final Answer');

  const borderAccent = isFailure
    ? 'border-l-rose-500'
    : isFix
    ? 'border-l-purple-500'
    : isAnswer
    ? 'border-l-emerald-600 ring-2 ring-emerald-500/60'
    : 'border-l-emerald-500';

  const badgeColor = isFailure
    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800'
    : isFix
    ? 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200 dark:border-purple-800'
    : isAnswer
    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 font-bold'
    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';

  const Icon = isFailure
    ? AlertTriangle
    : isFix
    ? Wrench
    : isAnswer
    ? Award
    : CheckCircle2;

  const handleWhatIfRun = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await runWhatIfSequence(node.id, sliderVal);
  };

  return (
    <div
      id={`card-${node.id}`}
      onClick={() => setSelectedNodeId(node.id)}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', node.id);
      }}
      className={`relative group bg-white dark:bg-slate-800 rounded-2xl border-l-[5px] ${borderAccent} border border-slate-200/80 dark:border-slate-700/80 p-3.5 shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-grab active:cursor-grabbing select-none animate-fade-in ${
        isSelected ? 'ring-2 ring-emerald-500/80 shadow-md border-emerald-300 dark:border-emerald-600' : ''
      }`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <div className={`p-1 rounded-md ${
            isFailure
              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60'
              : isFix
              ? 'bg-purple-50 text-purple-600 dark:bg-purple-950/60'
              : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60'
          }`}>
            <Icon className="w-3.5 h-3.5" />
          </div>
          <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${badgeColor}`}>
            {isAnswer ? 'Synthesized Answer' : isFailure ? 'Intercepted Issue' : isFix ? 'Debugger Patch' : 'Verified Result'}
          </span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteNode(node.id);
          }}
          className="p-1 rounded-md text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
          title="Remove result"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Title */}
      <h4 className="font-semibold text-xs text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug mb-1">
        {node.title}
      </h4>

      {/* Description */}
      <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed mb-2 font-normal">
        {node.summary}
      </p>

      {/* Failure Stack Trace */}
      {isFailure && node.experimentData?.errorLog && (
        <div className="p-2 rounded-lg bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900 text-[10px] font-mono text-rose-800 dark:text-rose-300 mb-2">
          <b>Error Captured:</b> {node.experimentData.errorLog}
        </div>
      )}

      {/* Fix Patch Description */}
      {isFix && node.experimentData?.fixLog && (
        <div className="p-2 rounded-lg bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200/60 dark:border-purple-900 text-[10px] font-mono text-purple-800 dark:text-purple-300 mb-2">
          <b>Remediation:</b> {node.experimentData.fixLog}
        </div>
      )}

      {/* Big Number Metrics Grid */}
      {node.metrics && (
        <div className="grid grid-cols-2 gap-2 my-2.5">
          {node.metrics.accuracy && (
            <div className="bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/60 rounded-xl p-2 text-center">
              <span className="text-[9px] uppercase font-mono text-slate-500 dark:text-slate-400 font-semibold block">
                Accuracy
              </span>
              <span className="text-base font-extrabold text-emerald-700 dark:text-emerald-400 font-mono tracking-tight">
                {node.metrics.accuracy}
              </span>
            </div>
          )}

          {node.metrics.latency && (
            <div className="bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-800/60 rounded-xl p-2 text-center">
              <span className="text-[9px] uppercase font-mono text-slate-500 dark:text-slate-400 font-semibold block">
                Latency / Speed
              </span>
              <span className="text-base font-extrabold text-blue-700 dark:text-blue-400 font-mono tracking-tight">
                {node.metrics.latency}
              </span>
            </div>
          )}
        </div>
      )}

      {/* What-If Sensitivity Testing Control */}
      {!isFailure && !isFix && !isAnswer && (
        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700/60">
          {!showWhatIfControls ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowWhatIfControls(true);
              }}
              className="w-full flex items-center justify-center gap-1.5 py-1 px-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              <Sliders className="w-3 h-3 text-purple-600" />
              <span>Sensitivity Analysis ("What-If" Test)</span>
            </button>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                <span>Vary Dimension:</span>
                <span className="font-mono text-purple-600 font-bold">{sliderVal}px</span>
              </div>
              <input
                type="range"
                min="32"
                max="256"
                step="32"
                value={sliderVal}
                onChange={(e) => setSliderVal(Number(e.target.value))}
                onClick={(e) => e.stopPropagation()}
                className="w-full accent-purple-600 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                <span>32px (Speed)</span>
                <span>128px (Base)</span>
                <span>256px (AP)</span>
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                <button
                  onClick={handleWhatIfRun}
                  disabled={isWhatIfRunning}
                  className="flex-1 flex items-center justify-center gap-1 py-1 px-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[10px] font-semibold shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{isWhatIfRunning ? 'Evaluating...' : 'Re-run What-If'}</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowWhatIfControls(false);
                  }}
                  className="px-2 py-1 text-[10px] text-slate-500 hover:text-slate-700 dark:text-slate-400"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Answer Recommendation Box */}
      {isAnswer && (
        <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-900 dark:text-emerald-200 font-medium my-2">
          <span className="font-bold flex items-center gap-1 mb-0.5">
            <Award className="w-3.5 h-3.5 text-emerald-600" />
            <span>Optimal Strategy Verified</span>
          </span>
          <p className="text-[10px] leading-relaxed text-emerald-800 dark:text-emerald-300">
            Synthesized recommendation satisfies all researcher constraints with zero regressions.
          </p>
        </div>
      )}
    </div>
  );
};
