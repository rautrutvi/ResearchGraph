import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  Copy,
  Check
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import * as api from '../api';

interface ExportModalProps {
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ onClose }) => {
  const { nodes, edges, researchQuestion, constraints } = useWorkspaceStore();
  const [markdown, setMarkdown] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.exportWorkspace(nodes, edges, researchQuestion, constraints).then((md) => {
      setMarkdown(md);
    });
  }, [nodes, edges, researchQuestion, constraints]);

  const handleCopy = () => {
    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `researchgraph-workspace-${Date.now()}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 select-none">
      <div className="w-full max-w-3xl rounded-panel border border-border-strong bg-surface flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between bg-surface">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-card bg-surface-2 border border-border-strong text-accent-amber">
              <Download className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="font-medium text-sm text-text">Export research dossier</h3>
              <p className="text-[11px] text-text-muted">
                Markdown export containing knowledge nodes, relationships, summaries and telemetry
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-card text-text-muted hover:text-text hover:bg-surface-2 transition-colors duration-120"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Markdown Preview Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-surface-2 font-mono text-xs text-text leading-relaxed whitespace-pre-wrap precision-scrollbar border-y border-border">
          {markdown || 'Generating export document...'}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-border bg-surface flex items-center justify-between">
          <div className="text-[11px] text-text-faint font-mono">
            {nodes.length} entities • {edges.length} edges
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="h-8 flex items-center gap-1.5 px-3 rounded-card bg-transparent hover:bg-surface-3 text-text-muted hover:text-text border border-border-strong text-xs font-medium transition-colors duration-120"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-accent-green" strokeWidth={2} /> : <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />}
              <span>{copied ? 'Copied' : 'Copy markdown'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="h-8 flex items-center gap-1.5 px-3.5 rounded-card bg-accent-amber hover:bg-[#E59E30] text-bg text-xs font-medium transition-colors duration-120"
            >
              <Download className="w-3.5 h-3.5 text-bg" strokeWidth={1.75} />
              <span>Download .md</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
