import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  colorScheme?: 'blue' | 'purple' | 'orange' | 'green';
}

const schemeColors = {
  blue: {
    accent: '#BFDBFE',
    bg: '#1D4ED8', // Solid Blue 700
    border: '2px solid #93C5FD',
    titleColor: '#FFFFFF',
    descColor: '#DBEAFE',
    btnBg: '#F59E0B',
    btnText: '#000000',
  },
  purple: {
    accent: '#E9D5FF',
    bg: '#6D28D9', // Solid Purple 700
    border: '2px solid #C084FC',
    titleColor: '#FFFFFF',
    descColor: '#F3E8FF',
    btnBg: '#F59E0B',
    btnText: '#000000',
  },
  orange: {
    accent: '#FEF3C7',
    bg: '#B45309', // Solid Amber 700
    border: '2px solid #FCD34D',
    titleColor: '#FFFFFF',
    descColor: '#FEF3C7',
    btnBg: '#10B981',
    btnText: '#000000',
  },
  green: {
    accent: '#D1FAE5',
    bg: '#047857', // Solid Green 700
    border: '2px solid #6EE7B7',
    titleColor: '#FFFFFF',
    descColor: '#D1FAE5',
    btnBg: '#F59E0B',
    btnText: '#000000',
  },
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionText,
  onAction,
  colorScheme = 'blue',
}) => {
  const colors = schemeColors[colorScheme];

  return (
    <div
      className="p-4 rounded-xl text-left space-y-2.5 select-none my-1 shadow-xl"
      style={{
        backgroundColor: colors.bg,
        border: colors.border,
        opacity: 1,
      }}
    >
      <div className="flex items-center gap-2">
        <Icon className="w-5 h-5 shrink-0" style={{ color: colors.accent }} strokeWidth={2.5} />
        <h4 className="text-xs font-black uppercase tracking-wider text-white">
          {title}
        </h4>
      </div>

      <p className="text-[11px] leading-relaxed font-bold" style={{ color: colors.descColor }}>
        {description}
      </p>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all duration-150 cursor-pointer shadow-lg hover:opacity-95 active:scale-95 mt-1"
          style={{ backgroundColor: colors.btnBg, color: colors.btnText }}
        >
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
};
