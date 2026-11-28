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
    topBorder: 'border-t-2 border-t-accent-sky',
    dot: 'bg-accent-sky',
    badge: 'bg-surface-2 text-text-muted border-border',
    dropActive: 'border-accent-sky bg-surface-2',
  },
  purple: {
    topBorder: 'border-t-2 border-t-accent-teal',
    dot: 'bg-accent-teal',
    badge: 'bg-surface-2 text-text-muted border-border',
    dropActive: 'border-accent-teal bg-surface-2',
  },
  orange: {
    topBorder: 'border-t-2 border-t-accent-amber',
    dot: 'bg-accent-amber',
    badge: 'bg-surface-2 text-text-muted border-border',
    dropActive: 'border-accent-amber bg-surface-2',
  },
  green: {
    topBorder: 'border-t-2 border-t-accent-green',
    dot: 'bg-accent-green',
    badge: 'bg-surface-2 text-text-muted border-border',
    dropActive: 'border-accent-green bg-surface-2',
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
      className={`flex-1 min-w-[310px] max-w-[360px] flex flex-col bg-surface border border-border ${theme.topBorder} ${
        isDragOver ? theme.dropActive : ''
      } rounded-panel overflow-hidden transition-colors duration-120 select-none shadow-none`}
    >
      {/* Lane Header */}
      <div className="p-4 border-b border-border bg-surface">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${theme.dot}`} />
            <Icon className="w-4 h-4 text-text-muted" strokeWidth={1.75} />
            <h3 className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">
              {title}
            </h3>
          </div>

          <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono text-text-muted border ${theme.badge}`}>
            {count}
          </span>
        </div>

        <p className="text-[12px] text-text-faint font-normal pl-4">
          {hint}
        </p>
      </div>

      {/* Lane Content Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 relative precision-scrollbar">
        {children}
      </div>
    </div>
  );
};
