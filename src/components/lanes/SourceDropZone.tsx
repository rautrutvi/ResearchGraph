import React, { useState } from 'react';
import {
  UploadCloud,
  Plus,
  Link2,
  StickyNote,
  FileText,
  Code2,
  Database,
  Globe,
  Loader2,
  X
} from 'lucide-react';
import { NodeType } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

export const SourceDropZone: React.FC = () => {
  const { addNewSource } = useWorkspaceStore();
  const [isDragging, setIsDragging] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [selectedType, setSelectedType] = useState<NodeType>('paper');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    // If files dropped
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const fileName = file.name.replace(/\.[^/.]+$/, '');
      setIsSubmitting(true);
      try {
        await addNewSource(fileName, 'paper', ['PDF Upload', 'Local File'], `Uploaded file: ${file.name} (${Math.round(file.size / 1024)} KB)`);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // If text/URL dropped
    const text = e.dataTransfer.getData('text/plain');
    if (text) {
      setIsSubmitting(true);
      try {
        await addNewSource(text.trim());
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkInput.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addNewSource(linkInput.trim(), selectedType);
      setLinkInput('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;

    setIsSubmitting(true);
    try {
      await addNewSource(noteTitle.trim(), 'note', ['Researcher Note'], noteContent.trim());
      setNoteTitle('');
      setNoteContent('');
      setShowNoteModal(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Big Drag and Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-4 text-center transition-all cursor-pointer select-none group ${
          isDragging
            ? 'border-blue-500 bg-blue-100/60 dark:bg-blue-900/30 scale-[1.01]'
            : 'border-blue-200 dark:border-blue-800/60 bg-blue-50/50 dark:bg-blue-950/20 hover:border-blue-400 hover:bg-blue-50/80'
        }`}
        onClick={() => {
          const input = document.getElementById('source-file-upload') as HTMLInputElement;
          input?.click();
        }}
      >
        <input
          id="source-file-upload"
          type="file"
          className="hidden"
          accept=".pdf,.txt,.md,.json,.csv"
          onChange={async (e) => {
            if (e.target.files && e.target.files.length > 0) {
              const file = e.target.files[0];
              setIsSubmitting(true);
              try {
                await addNewSource(file.name.replace(/\.[^/.]+$/, ''), 'paper', ['Uploaded File'], `Uploaded: ${file.name}`);
              } finally {
                setIsSubmitting(false);
              }
            }
          }}
        />

        <div className="flex flex-col items-center justify-center space-y-1.5">
          <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-blue-100 dark:border-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform">
            <UploadCloud className="w-5 h-5" />
          </div>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Drag papers here or click to upload
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
            PDF, arXiv links, GitHub URLs, Datasets or Notes
          </span>
        </div>
      </div>

      {/* Quick Paste & Add Form */}
      <form onSubmit={handleLinkSubmit} className="space-y-2 bg-white dark:bg-slate-800/90 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700 shadow-sm">
        <div className="relative">
          <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={linkInput}
            onChange={(e) => setLinkInput(e.target.value)}
            placeholder="Paste URL, arXiv link or title..."
            disabled={isSubmitting}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {/* Type Selector */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[10px]">
            <button
              type="button"
              onClick={() => setSelectedType('paper')}
              className={`px-2 py-0.5 rounded font-medium transition-colors ${
                selectedType === 'paper' ? 'bg-white dark:bg-slate-800 text-blue-600 font-semibold shadow-xs' : 'text-slate-500'
              }`}
              title="Paper"
            >
              Paper
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('code')}
              className={`px-2 py-0.5 rounded font-medium transition-colors ${
                selectedType === 'code' ? 'bg-white dark:bg-slate-800 text-indigo-600 font-semibold shadow-xs' : 'text-slate-500'
              }`}
              title="Code Repository"
            >
              Code
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('dataset')}
              className={`px-2 py-0.5 rounded font-medium transition-colors ${
                selectedType === 'dataset' ? 'bg-white dark:bg-slate-800 text-amber-600 font-semibold shadow-xs' : 'text-slate-500'
              }`}
              title="Dataset"
            >
              Data
            </button>
          </div>

          <button
            type="submit"
            disabled={!linkInput.trim() || isSubmitting}
            className="flex-1 flex items-center justify-center gap-1 py-1 px-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Add Source</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowNoteModal(true)}
            className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-400 transition-colors"
            title="Write a note"
          >
            <StickyNote className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

      {/* Write Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl w-full max-w-md p-5 shadow-xl space-y-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-2">
              <div className="flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Write Research Note</h3>
              </div>
              <button
                onClick={() => setShowNoteModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleNoteSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider block mb-1">
                  Note Title / Hypothesis
                </label>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g. Constraint: Latency must stay under 25ms"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider block mb-1">
                  Observations / Details
                </label>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Add experimental criteria, target hardware specifications, or literature notes..."
                  rows={4}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNoteModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!noteTitle.trim() || isSubmitting}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white shadow-xs"
                >
                  Save to Lane 1
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
