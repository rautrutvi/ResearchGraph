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

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionText,
  onAction,
}) => {
  return (
    <div className="p-4 rounded-card border border-dashed border-border-strong bg-surface text-left space-y-2 select-none my-1">
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-text-muted" strokeWidth={1.75} />
        <h4 className="text-xs font-medium text-text">{title}</h4>
      </div>

      <p className="text-[11px] text-text-faint leading-relaxed font-normal">
        {description}
      </p>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-card text-xs font-medium bg-accent-amber text-[#14161B] hover:bg-[#E59E30] transition-colors duration-120 cursor-pointer mt-1"
        >
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
};
