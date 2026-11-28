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
    dot: '#5AA9FF',
    headerClass: 'lane-header-blue',
    titleColor: '#5AA9FF',
    countBg: 'rgba(90,169,255,0.15)',
    countBorder: 'rgba(90,169,255,0.3)',
    countText: '#5AA9FF',
    iconColor: '#5AA9FF',
    dropBorder: '#5AA9FF',
    dropBg: 'rgba(90,169,255,0.08)',
  },
  purple: {
    topBorder: 'border-t-2 border-t-accent-teal',
    dot: '#2EC4B6',
    headerClass: 'lane-header-purple',
    titleColor: '#2EC4B6',
    countBg: 'rgba(46,196,182,0.15)',
    countBorder: 'rgba(46,196,182,0.3)',
    countText: '#2EC4B6',
    iconColor: '#2EC4B6',
    dropBorder: '#2EC4B6',
    dropBg: 'rgba(46,196,182,0.08)',
  },
  orange: {
    topBorder: 'border-t-2 border-t-accent-amber',
    dot: '#F2A93B',
    headerClass: 'lane-header-orange',
    titleColor: '#F2A93B',
    countBg: 'rgba(242,169,59,0.15)',
    countBorder: 'rgba(242,169,59,0.3)',
    countText: '#F2A93B',
    iconColor: '#F2A93B',
    dropBorder: '#F2A93B',
    dropBg: 'rgba(242,169,59,0.08)',
  },
  green: {
    topBorder: 'border-t-2 border-t-accent-green',
    dot: '#6FCF6A',
    headerClass: 'lane-header-green',
    titleColor: '#6FCF6A',
    countBg: 'rgba(111,207,106,0.15)',
    countBorder: 'rgba(111,207,106,0.3)',
    countText: '#6FCF6A',
    iconColor: '#6FCF6A',
    dropBorder: '#6FCF6A',
    dropBg: 'rgba(111,207,106,0.08)',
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
      className={`flex-1 min-w-[310px] max-w-[360px] flex flex-col rounded-xl overflow-hidden transition-all duration-200 select-none`}
      style={{
        backgroundColor: 'var(--surface)',
        border: isDragOver ? `2px solid ${theme.dropBorder}` : '1px solid var(--border)',
        borderTop: `3px solid ${theme.dot}`,
        boxShadow: isDragOver ? `0 0 20px ${theme.dropBg}` : 'none',
      }}
    >
      {/* Lane Header - colorful! */}
      <div className={`p-4 ${theme.headerClass}`}>
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: theme.dot, boxShadow: `0 0 6px ${theme.dot}` }}
            />
            <Icon className="w-4 h-4" style={{ color: theme.iconColor }} strokeWidth={1.75} />
            <h3
              className="text-[11px] font-bold uppercase tracking-widest"
              style={{ color: theme.titleColor }}
            >
              {title}
            </h3>
          </div>

          <span
            className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold"
            style={{
              backgroundColor: theme.countBg,
              color: theme.countText,
              border: `1px solid ${theme.countBorder}`,
            }}
          >
            {count}
          </span>
        </div>

        <p className="text-[12px] font-normal pl-5" style={{ color: 'var(--text-faint)' }}>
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
