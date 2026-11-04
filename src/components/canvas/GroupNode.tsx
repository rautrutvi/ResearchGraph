import { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { Sparkles } from 'lucide-react';

export const GroupNode = memo(({ data }: NodeProps<{ label: string; count?: number }>) => {
  return (
    <div className="w-full h-full rounded-3xl border-2 border-dashed border-sky-300 bg-sky-50/50 p-5 pointer-events-none transition-all shadow-inner">
      <div className="flex items-center gap-2 text-sky-800 font-bold text-xs tracking-wider uppercase mb-1">
        <Sparkles className="w-4 h-4 text-sky-600 animate-pulse" />
        <span>{data.label || 'Topic Cluster'}</span>
        {data.count !== undefined && (
          <span className="px-2 py-0.5 rounded-full bg-sky-200 text-sky-800 text-[10px] font-mono font-bold">
            {data.count} nodes
          </span>
        )}
      </div>
    </div>
  );
});

GroupNode.displayName = 'GroupNode';
