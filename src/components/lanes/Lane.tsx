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
    laneBg: '#2563EB',
    cardBg: '#3B82F6',
    innerBg: '#BFDBFE',
    innerText: '#0B1B3F',
    mutedText: '#E0E7FF',
    dragOverBg: '#1D4ED8',
  },
  purple: {
    laneBg: '#7C3AED',
    cardBg: '#8B5CF6',
    innerBg: '#E9D5FF',
    innerText: '#2E1065',
    mutedText: '#EDE9FE',
    dragOverBg: '#6D28D9',
  },
  orange: {
    laneBg: '#EA580C',
    cardBg: '#F97316',
    innerBg: '#FED7AA',
    innerText: '#7C2D12',
    mutedText: '#FFEDD5',
    dragOverBg: '#C2410C',
  },
  green: {
    laneBg: '#059669',
    cardBg: '#10B981',
    innerBg: '#A7F3D0',
    innerText: '#064E3B',
    mutedText: '#D1FAE5',
    dragOverBg: '#047857',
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
