import React, { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  Tag,
  FileEdit,
  Trash2,
  Layers,
  ArrowRight,
  FlaskConical
} from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

export const RightPanel: React.FC = () => {
  const {
    nodes,
    edges,
    selectedNodeId,
    setSelectedNodeId,
    updateNode,
    deleteNode,
    setActiveScreen,
    isRightPanelOpen,
    setRightPanelOpen
  } = useWorkspaceStore();

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  const [notesText, setNotesText] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState('');

  useEffect(() => {
    if (selectedNode) {
      setNotesText(selectedNode.notes || '');
      setTitleInput(selectedNode.title);
      setIsEditingTitle(false);
    }
  }, [selectedNode?.id]);

  if (!isRightPanelOpen || !selectedNode) {
    return null;
  }

  // Linked nodes
  const connectedEdges = edges.filter(
    (e) => e.from === selectedNode.id || e.to === selectedNode.id
  );

  const linkedNodes = connectedEdges.map((edge) => {
    const isOut = edge.from === selectedNode.id;
    const otherId = isOut ? edge.to : edge.from;
    const otherNode = nodes.find((n) => n.id === otherId);
    return {
      edge,
      otherNode,
      direction: isOut ? 'outgoing' : 'incoming',
    };
  });

  const handleNotesBlur = () => {
    if (selectedNode) {
      updateNode(selectedNode.id, { notes: notesText });
    }
  };

  const handleSaveTitle = () => {
    if (selectedNode && titleInput.trim()) {
      updateNode(selectedNode.id, { title: titleInput.trim() });
      setIsEditingTitle(false);
    }
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagInput.trim() || !selectedNode) return;
    const tag = newTagInput.trim().replace(/^#/, '');
    if (!selectedNode.tags.includes(tag)) {
      updateNode(selectedNode.id, { tags: [...selectedNode.tags, tag] });
    }
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!selectedNode) return;
    updateNode(selectedNode.id, {
      tags: selectedNode.tags.filter((t) => t !== tagToRemove),
    });
  };

  return (
    <aside className="w-80 border-l border-slate-200 bg-white flex flex-col h-full z-10 select-none shadow-sm">
      {/* Top Header */}
      <div className="h-12 px-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[10px] uppercase font-mono font-semibold tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
            {selectedNode.type}
          </span>
          <span className="text-[11px] text-slate-400 font-mono">By {selectedNode.created_by}</span>
        </div>

        <button
          onClick={() => {
            setSelectedNodeId(null);
            setRightPanelOpen(false);
          }}
          className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          title="Close details"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content scroll area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Title */}
        <div>
          {isEditingTitle ? (
            <div className="space-y-1.5">
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                className="w-full bg-slate-50 border border-blue-600 rounded-md p-2 text-xs font-semibold text-slate-900 focus:outline-none focus:bg-white"
                autoFocus
              />
              <div className="flex justify-end gap-1.5">
                <button
                  onClick={() => setIsEditingTitle(false)}
                  className="px-2.5 py-0.5 rounded text-xs text-slate-600 hover:bg-slate-100 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveTitle}
                  className="px-3 py-0.5 rounded text-xs bg-slate-900 text-white font-medium"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <div className="group flex items-start justify-between gap-2">
              <h3 className="font-semibold text-sm text-slate-900 leading-snug">
                {selectedNode.title}
              </h3>
              <button
                onClick={() => setIsEditingTitle(true)}
                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-slate-700 transition-opacity"
                title="Edit title"
              >
                <FileEdit className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {selectedNode.link && (
            <a
              href={selectedNode.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 mt-2 text-xs text-blue-600 hover:text-blue-800 font-medium hover:underline break-all"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>Open Publication</span>
            </a>
          )}
        </div>

        {/* Experiment Action if Paper */}
        {selectedNode.type === 'paper' && (
          <button
            onClick={() => setActiveScreen('experiment')}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors shadow-sm"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Reproduce in Lab</span>
          </button>
        )}

        {/* Summary */}
        <div className="space-y-1">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
            Abstract / Summary
          </span>
          <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-200/80 rounded-md p-3 font-normal">
            {selectedNode.summary}
          </p>
        </div>

        {/* Telemetry / Metrics */}
        {selectedNode.metrics && (
          <div className="space-y-1.5">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
              Benchmark Telemetry
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {Object.entries(selectedNode.metrics).map(([key, val]) => (
                <div key={key} className="bg-slate-50 border border-slate-200 rounded-md p-2">
                  <span className="text-[9px] uppercase font-mono text-slate-400 block font-medium">{key}</span>
                  <span className="font-mono font-semibold text-slate-900 text-xs">{val}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Researcher Notes */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
            Researcher Notes
          </label>
          <textarea
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            onBlur={handleNotesBlur}
            rows={3}
            placeholder="Add experimental notes..."
            className="w-full bg-slate-50 border border-slate-200 rounded-md p-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 leading-relaxed font-sans"
          />
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
            Tags
          </label>
          <div className="flex flex-wrap gap-1.5">
            {selectedNode.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium"
              >
                <span>#{tag}</span>
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="text-slate-400 hover:text-rose-600 text-xs font-bold"
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          <form onSubmit={handleAddTag} className="flex gap-1.5 mt-1.5">
            <input
              type="text"
              value={newTagInput}
              onChange={(e) => setNewTagInput(e.target.value)}
              placeholder="+ New tag"
              className="flex-1 bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600"
            />
            <button
              type="submit"
              disabled={!newTagInput.trim()}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-medium disabled:opacity-40"
            >
              Add
            </button>
          </form>
        </div>

        {/* Connected Entities */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
            Linked Entities ({linkedNodes.length})
          </label>

          {linkedNodes.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No connections yet.</p>
          ) : (
            <div className="space-y-1.5">
              {linkedNodes.map(({ edge, otherNode, direction }) => (
                <div
                  key={edge.id}
                  onClick={() => otherNode && setSelectedNodeId(otherNode.id)}
                  className="flex items-center justify-between p-2 rounded-md bg-slate-50 border border-slate-200 hover:border-slate-300 hover:bg-slate-100/60 cursor-pointer transition-colors text-xs"
                >
                  <div className="overflow-hidden">
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                      <span>{direction === 'outgoing' ? '➜' : '⬅'}</span>
                      <span>{edge.label || 'connected to'}</span>
                    </div>
                    <p className="font-semibold text-slate-900 truncate max-w-[190px]">
                      {otherNode ? otherNode.title : edge.to}
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between">
        <span className="text-[10px] text-slate-400 font-mono">Status: {selectedNode.status}</span>
        <button
          onClick={() => {
            deleteNode(selectedNode.id);
            setRightPanelOpen(false);
          }}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors font-medium"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete</span>
        </button>
      </div>
    </aside>
  );
};
