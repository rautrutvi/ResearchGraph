import React, { useState } from 'react';
import {
  UploadCloud,
  Plus,
  Link2,
  StickyNote,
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
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border border-dashed rounded-card p-4 text-center transition-colors duration-120 cursor-pointer select-none ${
          isDragging
            ? 'border-accent-sky bg-surface-2'
            : 'border-border-strong bg-surface hover:border-accent-amber hover:bg-surface-2'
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

        <div className="flex flex-col items-center justify-center space-y-1">
          <UploadCloud className="w-5 h-5 text-text-muted" strokeWidth={1.75} />
          <span className="text-xs font-medium text-text">
            Drag papers here or click to upload
          </span>
          <span className="text-[11px] text-text-faint font-mono">
            PDF, arXiv links, GitHub URLs, datasets or notes
          </span>
        </div>
      </div>

      {/* Quick Paste & Add Form */}
      <form onSubmit={handleLinkSubmit} className="space-y-2 bg-surface-2 p-2.5 rounded-card border border-border">
        <div className="relative">
          <Link2 className="w-3.5 h-3.5 text-text-faint absolute left-2.5 top-1/2 -translate-y-1/2" strokeWidth={1.75} />
          <input
            type="text"
            value={linkInput}
            onChange={(e) => setLinkInput(e.target.value)}
            placeholder="Paste URL, arXiv link or title..."
            disabled={isSubmitting}
            className="w-full bg-surface border border-border rounded-card pl-8 pr-3 py-1.5 text-xs text-text placeholder-text-faint focus:outline-none focus:border-accent-amber focus:ring-2 focus:ring-accent-amber/25 transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {/* Type Selector */}
          <div className="flex items-center bg-surface p-0.5 rounded-card border border-border text-[11px]">
            <button
              type="button"
              onClick={() => setSelectedType('paper')}
              className={`px-2 py-0.5 rounded-card font-medium transition-colors ${
                selectedType === 'paper' ? 'bg-surface-3 text-accent-sky font-semibold' : 'text-text-muted hover:text-text'
              }`}
              title="Paper"
            >
              Paper
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('code')}
              className={`px-2 py-0.5 rounded-card font-medium transition-colors ${
                selectedType === 'code' ? 'bg-surface-3 text-[#8EA0C0] font-semibold' : 'text-text-muted hover:text-text'
              }`}
              title="Code Repository"
            >
              Code
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('dataset')}
              className={`px-2 py-0.5 rounded-card font-medium transition-colors ${
                selectedType === 'dataset' ? 'bg-surface-3 text-accent-amber font-semibold' : 'text-text-muted hover:text-text'
              }`}
              title="Dataset"
            >
              Data
            </button>
          </div>

          <button
            type="submit"
            disabled={!linkInput.trim() || isSubmitting}
            className="flex-1 h-8 flex items-center justify-center gap-1 px-3 bg-accent-amber hover:bg-[#E59E30] disabled:opacity-40 text-bg rounded-card text-xs font-medium transition-colors duration-120 cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Add Source</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowNoteModal(true)}
            className="h-8 px-2.5 rounded-card bg-transparent hover:bg-surface-3 text-text-muted hover:text-text border border-border-strong transition-colors duration-120 flex items-center justify-center"
            title="Write a note"
          >
            <StickyNote className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </form>

      {/* Write Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-surface border border-border-strong rounded-panel w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <div className="flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-accent-amber" strokeWidth={1.75} />
                <h3 className="text-sm font-medium text-text">Write Research Note</h3>
              </div>
              <button
                onClick={() => setShowNoteModal(false)}
                className="text-text-muted hover:text-text"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handleNoteSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-text-muted uppercase tracking-wider block mb-1">
                  Note Title / Hypothesis
                </label>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g. Constraint: Latency must stay under 25ms"
                  className="w-full bg-surface-2 border border-border rounded-card p-2 text-xs text-text placeholder-text-faint focus:outline-none focus:border-accent-amber focus:ring-2 focus:ring-accent-amber/25"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-text-muted uppercase tracking-wider block mb-1">
                  Observations / Details
                </label>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Add experimental criteria, target hardware specifications, or literature notes..."
                  rows={4}
                  className="w-full bg-surface-2 border border-border rounded-card p-2 text-xs text-text placeholder-text-faint focus:outline-none focus:border-accent-amber focus:ring-2 focus:ring-accent-amber/25"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNoteModal(false)}
                  className="h-8 px-3 rounded-card text-xs font-medium text-text-muted hover:text-text border border-border-strong hover:bg-surface-3 transition-colors duration-120"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!noteTitle.trim() || isSubmitting}
                  className="h-8 px-4 rounded-card text-xs font-medium bg-accent-amber hover:bg-[#E59E30] text-bg transition-colors duration-120"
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
