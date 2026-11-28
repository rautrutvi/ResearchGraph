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
  blue: { accent: '#5AA9FF', bg: 'rgba(90,169,255,0.08)', border: 'rgba(90,169,255,0.25)' },
  purple: { accent: '#2EC4B6', bg: 'rgba(46,196,182,0.08)', border: 'rgba(46,196,182,0.25)' },
  orange: { accent: '#F2A93B', bg: 'rgba(242,169,59,0.08)', border: 'rgba(242,169,59,0.25)' },
  green: { accent: '#6FCF6A', bg: 'rgba(111,207,106,0.08)', border: 'rgba(111,207,106,0.25)' },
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
      className="p-5 rounded-xl text-left space-y-2.5 select-none my-1"
      style={{
        backgroundColor: colors.bg,
        border: `1.5px dashed ${colors.border}`,
      }}
    >
      <div className="flex items-center gap-2.5">
        <Icon className="w-5 h-5" style={{ color: colors.accent }} strokeWidth={1.75} />
        <h4 className="text-xs font-bold" style={{ color: 'var(--text)' }}>{title}</h4>
      </div>

      <p className="text-[11px] leading-relaxed font-normal" style={{ color: 'var(--text-faint)' }}>
        {description}
      </p>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold hover:opacity-90 transition-all duration-150 cursor-pointer mt-1"
          style={{ backgroundColor: 'var(--amber)', color: 'var(--bg)' }}
        >
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
};
