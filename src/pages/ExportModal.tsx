import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  Copy,
  Check,
  FileText
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import * as api from '../api';

interface ExportModalProps {
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ onClose }) => {
  const { nodes, edges, researchQuestion, constraints, isDarkMode } = useWorkspaceStore();
  const [markdown, setMarkdown] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Generate dossier markdown from api or fallback local synthesis
    api.exportWorkspace(nodes, edges, researchQuestion, constraints)
      .then((md) => {
        if (md && md.trim().length > 0) {
          setMarkdown(md);
        } else {
          setMarkdown(buildFallbackDossier());
        }
      })
      .catch(() => {
        setMarkdown(buildFallbackDossier());
      });
  }, [nodes, edges, researchQuestion, constraints]);

  const buildFallbackDossier = (): string => {
    const lines = [
      `# Research Dossier: ${researchQuestion || 'ResearchGraph Investigation'}`,
      `Date: ${new Date().toLocaleDateString()} | Pipeline Entities: ${nodes.length}`,
      '',
      '## Constraints & Research Scope',
      constraints.length > 0 ? constraints.map((c) => `- ${c}`).join('\n') : '- None specified',
      '',
      '## Pipeline Entities by Lane',
      '',
      '### 1. Input Sources & Codebases',
      ...nodes
        .filter((n) => (n as any).lane === 'input' || n.type === 'paper' || n.type === 'code')
        .map((n) => `- **${n.title}** (${n.type})\n  ${n.content || ''}`),
      '',
      '### 2. Method Summaries',
      ...nodes
        .filter((n) => (n as any).lane === 'summaries' || n.id.startsWith('summary-'))
        .map((n) => `- **${n.title}**\n  ${n.content || ''}`),
      '',
      '### 3. Clustered Groups & Relationships',
      ...edges.map((e) => `- **${e.source}** ➔ **${e.target}** (*${e.relation}*)`),
      '',
      '### 4. Verified Results & Benchmarks',
      ...nodes
        .filter((n) => (n as any).lane === 'results' || n.type === 'result' || n.type === 'fix')
        .map((n) => `- **${n.title}** [Confidence: ${((n.confidence || 0.9) * 100).toFixed(0)}%]\n  ${n.content || ''}`),
    ];
    return lines.join('\n');
  };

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
    link.setAttribute('download', `researchgraph-dossier-${Date.now()}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm select-none">
      <div className={`w-full max-w-3xl rounded-2xl border shadow-2xl flex flex-col max-h-[85vh] overflow-hidden ${
        isDarkMode
          ? 'bg-[#0E1528] border-white/20 text-[#F8FAFC]'
          : 'bg-white border-slate-300 text-[#0F172A]'
      }`}>
        {/* Header */}
        <div className={`p-4 border-b flex items-center justify-between ${
          isDarkMode ? 'border-white/10 bg-[#0B0E17]' : 'border-slate-200 bg-slate-50'
        }`}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#F2A93B] text-[#14161B] shadow">
              <Download className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <div>
              <h3 className="font-bold text-sm">Export Research Dossier</h3>
              <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Structured Markdown document containing hypotheses, nodes, relationships, and telemetry
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isDarkMode ? 'hover:bg-white/10 text-white/70 hover:text-white' : 'hover:bg-slate-200 text-slate-500 hover:text-slate-800'
            }`}
          >
            <X className="w-5 h-5" strokeWidth={2} />
          </button>
        </div>

        {/* Markdown Preview Area */}
        <div className={`flex-1 overflow-y-auto p-5 font-mono text-xs leading-relaxed whitespace-pre-wrap select-text border-y ${
          isDarkMode
            ? 'bg-[#06080F] border-white/10 text-slate-200'
            : 'bg-slate-50 border-slate-200 text-slate-800'
        }`}>
          {markdown || 'Generating research dossier...'}
        </div>

        {/* Footer */}
        <div className={`p-4 border-t flex flex-wrap items-center justify-between gap-3 ${
          isDarkMode ? 'border-white/10 bg-[#0B0E17]' : 'border-slate-200 bg-white'
        }`}>
          <div className="text-xs font-mono font-semibold flex items-center gap-1.5 text-[#F2A93B]">
            <FileText className="w-4 h-4" />
            <span>{nodes.length} entities • {edges.length} relationships</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleCopy}
              className={`h-9 flex items-center gap-2 px-4 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                isDarkMode
                  ? 'border-white/20 bg-white/5 hover:bg-white/10 text-white'
                  : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-700'
              }`}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" strokeWidth={2.5} /> : <Copy className="w-4 h-4" strokeWidth={2} />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Markdown'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="h-9 flex items-center gap-2 px-5 rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer hover:brightness-110"
              style={{ backgroundColor: '#F2A93B', color: '#14161B' }}
            >
              <Download className="w-4 h-4 text-[#14161B]" strokeWidth={2.5} />
              <span>Download .md Dossier</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};