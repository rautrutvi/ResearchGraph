import { memo } from 'react';
import { NodeProps } from '@xyflow/react';
import { Layers } from 'lucide-react';

export const GroupNode = memo(({ data }: NodeProps<{ label: string; count?: number }>) => {
  return (
    <div className="w-full h-full rounded-2xl border border-dashed border-slate-300 bg-slate-100/50 p-4 pointer-events-none transition-all">
      <div className="flex items-center gap-2 text-slate-700 font-semibold text-xs tracking-wide uppercase mb-1">
        <Layers className="w-3.5 h-3.5 text-slate-500" />
        <span>{data.label || 'Topic Cluster'}</span>
        {data.count !== undefined && (
          <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 text-[10px] font-mono">
            {data.count} entities
          </span>
        )}
      </div>
    </div>
  );
});

GroupNode.displayName = 'GroupNode';
