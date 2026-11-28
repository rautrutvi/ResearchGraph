import React, { useState } from 'react';
import { LucideIcon } from 'lucide-react';
import { LaneType, useWorkspaceStore } from '../../store/useWorkspaceStore';

interface LaneProps {
  laneType: LaneType;
  title: string;
  hint: string;
  icon: LucideIcon;
  count: number;
  colorScheme: 'blue' | 'purple' | 'orange' | 'green';
  children: React.ReactNode;
}

const colorTheme = {
  blue: {
    laneBg: '#17316F',
    cardBg: '#2A55B8',
    innerBg: '#5C8DE8',
    innerText: '#0B1B3F',
    mutedText: '#D3E0FF',
    dragOverBg: '#224699',
  },
  purple: {
    laneBg: '#371868',
    cardBg: '#5B2DA8',
    innerBg: '#A98BEA',
    innerText: '#1E0B44',
    mutedText: '#E4D9FF',
    dragOverBg: '#482088',
  },
  orange: {
    laneBg: '#5A2606',
    cardBg: '#9A4812',
    innerBg: '#F0A868',
    innerText: '#3A1700',
    mutedText: '#FFE3CC',
    dragOverBg: '#76340B',
  },
  green: {
    laneBg: '#093D2D',
    cardBg: '#12704F',
    innerBg: '#7FD9AE',
    innerText: '#052A1D',
    mutedText: '#D2F5E6',
    dragOverBg: '#0E543C',
  },
};

export const Lane: React.FC<LaneProps> = ({
  laneType,
  title,
  hint,
  icon: Icon,
  count,
  colorScheme,
  children
}) => {
  const { snapNodeToLane } = useWorkspaceStore();
  const [isDragOver, setIsDragOver] = useState(false);
  const theme = colorTheme[colorScheme];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const nodeId = e.dataTransfer.getData('text/plain');
    if (nodeId) {
      snapNodeToLane(nodeId, laneType);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="flex-1 min-w-[240px] max-w-[360px] flex flex-col rounded-[14px] overflow-hidden select-none"
      style={{
        backgroundColor: isDragOver ? theme.dragOverBg : theme.laneBg,
      }}
    >
      {/* Lane Header - Flat solid fill with no divider line */}
      <div className="px-4 py-3 shrink-0">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 shrink-0 text-white" strokeWidth={2} />
            <h3 className="text-[12px] font-bold uppercase tracking-wider text-white">
              {title}
            </h3>
          </div>

          <span
            className="px-2 py-0.5 rounded-[6px] text-xs font-mono font-bold"
            style={{
              backgroundColor: theme.innerBg,
              color: theme.innerText,
            }}
          >
            {count}
          </span>
        </div>

        <p
          className="text-[11px] font-normal pl-6"
          style={{ color: theme.mutedText }}
        >
          {hint}
        </p>
      </div>

      {/* Lane Content Container */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 relative precision-scrollbar">
        {children}
      </div>
    </div>
  );
};
