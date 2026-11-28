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
    headerBg: 'bg-gradient-to-r from-blue-500/10 via-blue-500/5 to-transparent dark:from-blue-900/30 dark:via-blue-900/10 dark:to-transparent',
    border: 'border-blue-200/80 dark:border-blue-800/50',
    iconBg: 'bg-blue-600 text-white',
    badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    dropActive: 'border-blue-500 ring-2 ring-blue-300/60 bg-blue-50/40',
  },
  purple: {
    headerBg: 'bg-gradient-to-r from-purple-500/10 via-purple-500/5 to-transparent dark:from-purple-900/30 dark:via-purple-900/10 dark:to-transparent',
    border: 'border-purple-200/80 dark:border-purple-800/50',
    iconBg: 'bg-purple-600 text-white',
    badge: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    dropActive: 'border-purple-500 ring-2 ring-purple-300/60 bg-purple-50/40',
  },
  orange: {
    headerBg: 'bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent dark:from-amber-900/30 dark:via-orange-900/10 dark:to-transparent',
    border: 'border-amber-200/80 dark:border-amber-800/50',
    iconBg: 'bg-amber-600 text-white',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    dropActive: 'border-amber-500 ring-2 ring-amber-300/60 bg-amber-50/40',
  },
  green: {
    headerBg: 'bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent dark:from-emerald-900/30 dark:via-emerald-900/10 dark:to-transparent',
    border: 'border-emerald-200/80 dark:border-emerald-800/50',
    iconBg: 'bg-emerald-600 text-white',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    dropActive: 'border-emerald-500 ring-2 ring-emerald-300/60 bg-emerald-50/40',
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
      className={`flex-1 min-w-[310px] max-w-[360px] flex flex-col bg-slate-50/90 dark:bg-slate-900/70 border ${
        isDragOver ? theme.dropActive : theme.border
      } rounded-3xl shadow-sm overflow-hidden transition-all duration-200 select-none backdrop-blur-xs`}
    >
      {/* Lane Header */}
      <div className={`p-4 border-b border-slate-200/70 dark:border-slate-800 ${theme.headerBg}`}>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <div className={`w-6 h-6 rounded-lg ${theme.iconBg} flex items-center justify-center shadow-xs`}>
              <Icon className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
              {title}
            </h3>
          </div>

          <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${theme.badge}`}>
            {count}
          </span>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal pl-8">
          {hint}
        </p>
      </div>

      {/* Lane Content Container */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 relative">
        {children}
      </div>
    </div>
  );
};
