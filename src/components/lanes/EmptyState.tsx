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
    bg: '#3B82F6',
    mutedText: '#E0E7FF',
  },
  purple: {
    bg: '#8B5CF6',
    mutedText: '#EDE9FE',
  },
  orange: {
    bg: '#F97316',
    mutedText: '#FFEDD5',
  },
  green: {
    bg: '#10B981',
    mutedText: '#D1FAE5',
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
      className="p-3.5 rounded-[12px] text-left space-y-2.5 select-none my-1"
      style={{
        backgroundColor: colors.bg,
      }}
    >
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 shrink-0 text-white" strokeWidth={2} />
        <h4 className="text-xs font-bold text-white">
          {title}
        </h4>
      </div>

      <p className="text-[11px] leading-relaxed font-normal" style={{ color: colors.mutedText }}>
        {description}
      </p>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-bold cursor-pointer"
          style={{
            backgroundColor: '#F2A93B',
            color: '#14161B',
          }}
        >
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
};
