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

  const accentColor = isFailure ? '#FF6B5B' : isFix ? '#B58CFF' : '#6FCF6A';
  const glowClass = isFailure ? 'card-glow-coral' : isFix ? 'card-glow-orchid' : 'card-glow-green';
  const Icon = isFailure ? AlertTriangle : isFix ? Wrench : isAnswer ? Award : CheckCircle2;
  const typeLabel = isAnswer ? 'Synthesized Answer' : isFailure ? 'Intercepted Issue' : isFix ? 'Debugger Patch' : 'Verified Result';

  const handleWhatIfRun = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await runWhatIfSequence(node.id, sliderVal);
  };

  return (
    <div
      id={`card-${node.id}`}
      onClick={() => setSelectedNodeId(node.id)}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', node.id); }}
      className={`relative group rounded-lg p-3 transition-all duration-150 cursor-grab active:cursor-grabbing select-none card-enter ${glowClass}`}
      style={{
        backgroundColor: 'var(--surface-2)',
        borderLeft: `4px solid ${accentColor}`,
        border: isSelected ? '1.5px solid var(--amber)' : '1px solid var(--border)',
        borderLeftWidth: '4px',
        borderLeftColor: accentColor,
        boxShadow: isSelected ? '0 0 0 2px rgba(242,169,59,0.25)' : undefined,
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ backgroundColor: `${accentColor}20` }}
          >
            <Icon className="w-3.5 h-3.5" style={{ color: accentColor }} strokeWidth={1.75} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: accentColor }}>
            {typeLabel}
          </span>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
          className="p-1 rounded transition-colors hover:opacity-80"
          style={{ color: 'var(--text-faint)' }}
          title="Remove result"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Title */}
      <h4 className="font-semibold text-xs line-clamp-2 leading-snug mb-1" style={{ color: 'var(--text)' }}>
        {node.title}
      </h4>

      {/* Description */}
      <p className="text-[11px] line-clamp-3 leading-relaxed mb-2 font-normal" style={{ color: 'var(--text-muted)' }}>
        {node.summary}
      </p>

      {/* Failure Stack Trace */}
      {isFailure && node.experimentData?.errorLog && (
        <div
          className="p-2.5 rounded-lg text-[11px] font-mono mb-2"
          style={{
            backgroundColor: 'rgba(255,107,91,0.08)',
            border: '1px solid rgba(255,107,91,0.3)',
            color: '#FF6B5B',
          }}
        >
          <span className="font-bold block text-[10px] uppercase tracking-wider mb-0.5">Error Captured:</span>
          {node.experimentData.errorLog}
        </div>
      )}

      {/* Fix Patch */}
      {isFix && node.experimentData?.fixLog && (
        <div
          className="p-2.5 rounded-lg text-[11px] font-mono mb-2"
          style={{
            backgroundColor: 'rgba(181,140,255,0.08)',
            border: '1px solid rgba(181,140,255,0.3)',
            color: '#B58CFF',
          }}
        >
          <span className="font-bold block text-[10px] uppercase tracking-wider mb-0.5">Remediation:</span>
          {node.experimentData.fixLog}
        </div>
      )}

      {/* Big Number Metrics */}
      {node.metrics && (
        <div className="grid grid-cols-2 gap-2 my-2.5">
          {node.metrics.accuracy && (
            <div
              className="rounded-lg p-2.5 text-center"
              style={{
                backgroundColor: 'rgba(111,207,106,0.08)',
                border: '1px solid rgba(111,207,106,0.2)',
              }}
            >
              <span className="text-[10px] uppercase font-mono block mb-0.5" style={{ color: 'var(--text-faint)' }}>
                Accuracy
              </span>
              <span className="text-2xl font-bold font-mono tracking-tight" style={{ color: '#6FCF6A' }}>
                {node.metrics.accuracy}
              </span>
            </div>
          )}
          {node.metrics.latency && (
            <div
              className="rounded-lg p-2.5 text-center"
              style={{
                backgroundColor: 'rgba(90,169,255,0.08)',
                border: '1px solid rgba(90,169,255,0.2)',
              }}
            >
              <span className="text-[10px] uppercase font-mono block mb-0.5" style={{ color: 'var(--text-faint)' }}>
                Latency
              </span>
              <span className="text-2xl font-bold font-mono tracking-tight" style={{ color: '#5AA9FF' }}>
                {node.metrics.latency}
              </span>
            </div>
          )}
        </div>
      )}

      {/* What-If Controls */}
      {!isFailure && !isFix && !isAnswer && (
        <div className="mt-2 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
          {!showWhatIfControls ? (
            <button
              onClick={(e) => { e.stopPropagation(); setShowWhatIfControls(true); }}
              className="w-full h-8 flex items-center justify-center gap-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer"
              style={{
                backgroundColor: 'transparent',
                border: '1px solid var(--border-strong)',
                color: 'var(--text-muted)',
              }}
            >
              <Sliders className="w-3.5 h-3.5" style={{ color: '#F2A93B' }} strokeWidth={1.75} />
              <span>Sensitivity Analysis ("What-If" Test)</span>
            </button>
          ) : (
            <div
              className="rounded-lg p-3 space-y-2"
              style={{ backgroundColor: 'rgba(242,169,59,0.06)', border: '1px solid rgba(242,169,59,0.2)' }}
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span style={{ color: 'var(--text-muted)' }}>Vary Dimension:</span>
                <span className="font-mono font-bold" style={{ color: '#F2A93B' }}>{sliderVal}px</span>
              </div>
              <input
                type="range"
                min="32"
                max="256"
                step="32"
                value={sliderVal}
                onChange={(e) => setSliderVal(Number(e.target.value))}
                onClick={(e) => e.stopPropagation()}
                className="w-full cursor-pointer"
                style={{ accentColor: '#F2A93B' }}
              />
              <div className="flex justify-between text-[10px] font-mono" style={{ color: 'var(--text-faint)' }}>
                <span>32px (Speed)</span>
                <span>128px (Base)</span>
                <span>256px (AP)</span>
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                <button
                  onClick={handleWhatIfRun}
                  disabled={isWhatIfRunning}
                  className="flex-1 h-8 flex items-center justify-center gap-1 px-2 rounded-lg text-xs font-bold transition-all duration-150 disabled:opacity-50 cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: '#F2A93B', color: 'var(--bg)' }}
                >
                  <RotateCcw className="w-3 h-3" strokeWidth={1.75} />
                  <span>{isWhatIfRunning ? 'Evaluating...' : 'Re-run What-If'}</span>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setShowWhatIfControls(false); }}
                  className="h-8 px-2.5 text-xs rounded-lg transition-all duration-150"
                  style={{
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border-strong)',
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Answer Box */}
      {isAnswer && (
        <div
          className="p-3 rounded-lg text-xs font-normal my-2"
          style={{
            backgroundColor: 'rgba(111,207,106,0.08)',
            border: '1px solid rgba(111,207,106,0.25)',
          }}
        >
          <div className="flex items-center gap-1.5 font-bold mb-1" style={{ color: '#6FCF6A' }}>
            <Award className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Optimal Strategy Verified</span>
          </div>
          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Synthesized recommendation satisfies all researcher constraints with zero regressions.
          </p>
        </div>
      )}
    </div>
  );
};
