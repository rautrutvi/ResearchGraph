import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Wrench,
  Sliders,
  Award,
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
    isWhatIfRunning
  } = useWorkspaceStore();

  const [sliderVal, setSliderVal] = useState<number>(64);
  const [showWhatIfControls, setShowWhatIfControls] = useState<boolean>(false);

  const isSelected = selectedNodeId === node.id;
  const isFailure = node.type === 'failure';
  const isFix = node.type === 'fix';
  const isAnswer = node.title.toLowerCase().includes('answer') || node.tags.includes('Final Answer');

  const borderAccent = isFailure
    ? 'border-l-accent-coral'
    : isFix
    ? 'border-l-accent-orchid'
    : 'border-l-accent-green';

  const Icon = isFailure
    ? AlertTriangle
    : isFix
    ? Wrench
    : isAnswer
    ? Award
    : CheckCircle2;

  const iconColor = isFailure
    ? 'text-accent-coral'
    : isFix
    ? 'text-accent-orchid'
    : 'text-accent-green';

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
      className={`relative group bg-surface-2 rounded-card border-l-[3px] ${borderAccent} border border-border p-3 transition-colors duration-120 hover:bg-surface-3 hover:border-border-strong cursor-grab active:cursor-grabbing select-none animate-card-enter ${
        isSelected ? 'border-accent-amber ring-1 ring-accent-amber' : ''
      }`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <Icon className={`w-3.5 h-3.5 ${iconColor}`} strokeWidth={1.75} />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
            {isAnswer ? 'Synthesized Answer' : isFailure ? 'Intercepted Issue' : isFix ? 'Debugger Patch' : 'Verified Result'}
          </span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteNode(node.id);
          }}
          className="p-1 rounded text-text-faint hover:text-accent-coral transition-colors"
          title="Remove result"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Title */}
      <h4 className="font-medium text-xs text-text line-clamp-2 leading-snug mb-1">
        {node.title}
      </h4>

      {/* Description */}
      <p className="text-[11px] text-text-muted line-clamp-3 leading-relaxed mb-2 font-normal">
        {node.summary}
      </p>

      {/* Failure Stack Trace */}
      {isFailure && node.experimentData?.errorLog && (
        <div className="p-2 rounded-card bg-surface border border-accent-coral/40 text-[11px] font-mono text-accent-coral mb-2">
          <span className="font-semibold block text-[10px] uppercase tracking-wider mb-0.5">Error Captured:</span>
          {node.experimentData.errorLog}
        </div>
      )}

      {/* Fix Patch Description */}
      {isFix && node.experimentData?.fixLog && (
        <div className="p-2 rounded-card bg-surface border border-accent-orchid/40 text-[11px] font-mono text-accent-orchid mb-2">
          <span className="font-semibold block text-[10px] uppercase tracking-wider mb-0.5">Remediation:</span>
          {node.experimentData.fixLog}
        </div>
      )}

      {/* Big Number Metrics Grid */}
      {node.metrics && (
        <div className="grid grid-cols-2 gap-2 my-2.5">
          {node.metrics.accuracy && (
            <div className="bg-surface border border-border rounded-card p-2 text-center">
              <span className="text-[10px] uppercase font-mono text-text-faint block mb-0.5">
                Accuracy
              </span>
              <span className="text-2xl font-semibold text-text font-mono tracking-tight">
                {node.metrics.accuracy}
              </span>
            </div>
          )}

          {node.metrics.latency && (
            <div className="bg-surface border border-border rounded-card p-2 text-center">
              <span className="text-[10px] uppercase font-mono text-text-faint block mb-0.5">
                Latency / Speed
              </span>
              <span className="text-2xl font-semibold text-text font-mono tracking-tight">
                {node.metrics.latency}
              </span>
            </div>
          )}
        </div>
      )}

      {/* What-If Sensitivity Testing Control */}
      {!isFailure && !isFix && !isAnswer && (
        <div className="mt-2 pt-2 border-t border-border">
          {!showWhatIfControls ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowWhatIfControls(true);
              }}
              className="w-full h-8 flex items-center justify-center gap-1.5 px-2.5 rounded-card bg-transparent hover:bg-surface-3 text-text-muted hover:text-text border border-border-strong text-xs font-medium transition-colors duration-120 cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-accent-amber" strokeWidth={1.75} />
              <span>Sensitivity Analysis ("What-If" Test)</span>
            </button>
          ) : (
            <div className="bg-surface border border-border rounded-card p-2.5 space-y-2">
              <div className="flex items-center justify-between text-xs text-text-muted font-medium">
                <span>Vary Dimension:</span>
                <span className="font-mono text-accent-amber font-semibold">{sliderVal}px</span>
              </div>
              <input
                type="range"
                min="32"
                max="256"
                step="32"
                value={sliderVal}
                onChange={(e) => setSliderVal(Number(e.target.value))}
                onClick={(e) => e.stopPropagation()}
                className="w-full accent-[#F2A93B] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-text-faint font-mono">
                <span>32px (Speed)</span>
                <span>128px (Base)</span>
                <span>256px (AP)</span>
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                <button
                  onClick={handleWhatIfRun}
                  disabled={isWhatIfRunning}
                  className="flex-1 h-8 flex items-center justify-center gap-1 px-2 bg-accent-amber hover:bg-[#E59E30] text-bg rounded-card text-xs font-medium transition-colors duration-120 disabled:opacity-50 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3 text-bg" strokeWidth={1.75} />
                  <span>{isWhatIfRunning ? 'Evaluating...' : 'Re-run What-If'}</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowWhatIfControls(false);
                  }}
                  className="h-8 px-2.5 text-xs text-text-muted hover:text-text border border-border-strong rounded-card hover:bg-surface-3 transition-colors duration-120"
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
        <div className="p-2.5 rounded-card bg-surface border border-accent-green/40 text-xs text-text font-normal my-2">
          <div className="flex items-center gap-1 text-accent-green font-medium mb-1">
            <Award className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Optimal Strategy Verified</span>
          </div>
          <p className="text-[11px] leading-relaxed text-text-muted">
            Synthesized recommendation satisfies all researcher constraints with zero regressions.
          </p>
        </div>
      )}
    </div>
  );
};
