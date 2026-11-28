import React, { useState, useEffect } from 'react';
import {
  X,
  Bot,
  History,
  Info,
  Play,
  Pause,
  Check,
  CornerDownRight,
  ShieldAlert,
  ExternalLink,
  FileEdit,
  Trash2,
  Tag,
  Clock,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { ActionStatus } from '../../types';

export const SidePanel: React.FC = () => {
  const {
    isSidePanelOpen,
    setSidePanelOpen,
    activeSideTab,
    setActiveSideTab,
    agentActions,
    agents,
    controllerFeed,
    updateAgentActionStatus,
    selectedNodeId,
    setSelectedNodeId,
    nodes,
    edges,
    updateNode,
    deleteNode
  } = useWorkspaceStore();

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  // Details Tab state
  const [notesText, setNotesText] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState('');

  // Redirect input state
  const [redirectActionId, setRedirectActionId] = useState<string | null>(null);
  const [redirectPrompt, setRedirectPrompt] = useState('');

  useEffect(() => {
    if (selectedNode) {
      setNotesText(selectedNode.notes || '');
      setTitleInput(selectedNode.title);
      setIsEditingTitle(false);
    }
  }, [selectedNode?.id]);

  if (!isSidePanelOpen) return null;

  const handleStatusChange = async (actionId: string, status: ActionStatus) => {
    await updateAgentActionStatus(actionId, status);
  };

  const handleRedirectSubmit = async (e: React.FormEvent, actionId: string) => {
    e.preventDefault();
    if (!redirectPrompt.trim()) return;
    await updateAgentActionStatus(actionId, 'paused', `Redirected by researcher: ${redirectPrompt}`);
    setRedirectActionId(null);
    setRedirectPrompt('');
  };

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

  const connectedEdges = selectedNode
    ? edges.filter((e) => e.from === selectedNode.id || e.to === selectedNode.id)
    : [];

  const linkedNodes = connectedEdges.map((edge) => {
    const isOut = edge.from === selectedNode?.id;
    const otherId = isOut ? edge.to : edge.from;
    const otherNode = nodes.find((n) => n.id === otherId);
    return { edge, otherNode, direction: isOut ? 'outgoing' : 'incoming' };
  });

  const getStatusBadge = (status: ActionStatus) => {
    switch (status) {
      case 'running':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-300 animate-pulse font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping" />
            Running
          </span>
        );
      case 'awaiting_approval':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 font-bold">
            <ShieldAlert className="w-3 h-3 text-amber-700" />
            Awaiting Approval
          </span>
        );
      case 'approved':
      case 'done':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 font-medium">
            Done
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 font-medium">
            Paused
          </span>
        );
      case 'rejected':
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 font-bold">
            {status === 'rejected' ? 'Rejected' : 'Failed'}
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <aside className="w-88 border-l border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md flex flex-col h-full z-20 select-none shadow-xl animate-fade-in">
      {/* Top Header & Tabs */}
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 flex items-center justify-between">
        <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700 text-xs">
          <button
            onClick={() => setActiveSideTab('agents')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeSideTab === 'agents'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Agents</span>
          </button>

          <button
            onClick={() => setActiveSideTab('timeline')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeSideTab === 'timeline'
                ? 'bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Timeline</span>
          </button>

          <button
            onClick={() => setActiveSideTab('details')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeSideTab === 'details'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>Details</span>
          </button>
        </div>

        <button
          onClick={() => setSidePanelOpen(false)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
          title="Close panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tab 1: AGENTS */}
      {activeSideTab === 'agents' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Agent Fleet Roster */}
          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider block mb-2">
              Active Agent Team
            </span>
            <div className="grid grid-cols-2 gap-2">
              {agents.map((ag) => (
                <div
                  key={ag.name}
                  className="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100">{ag.name}</span>
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ag.avatarColor }} />
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1">{ag.role}</p>
                  <span className="text-[9px] font-mono text-blue-600 dark:text-blue-400 font-bold block">
                    Score: {ag.score}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Action Queue with Controls */}
          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider block mb-2">
              Live Action Log ({agentActions.length})
            </span>

            {agentActions.length === 0 ? (
              <div className="p-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
                No agent actions yet. Add a source paper in Lane 1 to activate the fleet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {agentActions.map((action) => (
                  <div
                    key={action.id}
                    className={`p-3 rounded-2xl border transition-all space-y-2 ${
                      action.status === 'awaiting_approval'
                        ? 'bg-amber-50/80 border-amber-300 dark:bg-amber-950/30 dark:border-amber-700'
                        : action.status === 'running'
                        ? 'bg-blue-50/80 border-blue-300 dark:bg-blue-950/30 dark:border-blue-700'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-slate-900 dark:text-slate-100">
                        {action.agent}
                      </span>
                      {getStatusBadge(action.status)}
                    </div>

                    <p className="font-semibold text-xs text-slate-800 dark:text-slate-200 leading-snug">
                      {action.action}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                      {action.reason}
                    </p>

                    {/* Controls: Pause / Approve / Reject / Redirect */}
                    <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-700/60">
                      {action.status === 'running' && (
                        <button
                          onClick={() => handleStatusChange(action.id, 'paused')}
                          className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Pause className="w-2.5 h-2.5 text-slate-500" />
                          <span>Pause</span>
                        </button>
                      )}

                      {action.status === 'paused' && (
                        <button
                          onClick={() => handleStatusChange(action.id, 'running')}
                          className="px-2 py-0.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-2.5 h-2.5" />
                          <span>Resume</span>
                        </button>
                      )}

                      {(action.status === 'awaiting_approval' || action.status === 'running' || action.status === 'paused') && (
                        <>
                          <button
                            onClick={() => handleStatusChange(action.id, 'approved')}
                            className="px-2.5 py-0.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-2.5 h-2.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleStatusChange(action.id, 'rejected')}
                            className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-700 hover:bg-rose-50 text-rose-600 border border-rose-200 dark:border-rose-800 text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => setRedirectActionId(redirectActionId === action.id ? null : action.id)}
                        className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-700 hover:bg-slate-100 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 text-[10px] font-semibold flex items-center gap-1 cursor-pointer ml-auto"
                      >
                        <CornerDownRight className="w-2.5 h-2.5" />
                        <span>Redirect</span>
                      </button>
                    </div>

                    {/* Redirect prompt input */}
                    {redirectActionId === action.id && (
                      <form onSubmit={(e) => handleRedirectSubmit(e, action.id)} className="flex gap-1.5 pt-1">
                        <input
                          type="text"
                          value={redirectPrompt}
                          onChange={(e) => setRedirectPrompt(e.target.value)}
                          placeholder="Provide new instructions..."
                          className="flex-1 bg-white dark:bg-slate-900 border border-blue-500 rounded-lg px-2 py-1 text-[11px] focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="px-2.5 py-1 bg-blue-600 text-white rounded-lg text-[10px] font-bold"
                        >
                          Send
                        </button>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: TIMELINE */}
      {activeSideTab === 'timeline' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider block mb-1">
            Immutable Audit History
          </span>

          <div className="relative border-l-2 border-slate-200 dark:border-slate-700 ml-3 pl-4 space-y-4">
            {controllerFeed.map((entry, idx) => (
              <div key={idx} className="relative text-xs space-y-0.5">
                <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white dark:ring-slate-900" />
                <span className="text-[10px] font-mono text-slate-400">Step {idx + 1}</span>
                <p className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">{entry}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: DETAILS */}
      {activeSideTab === 'details' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {!selectedNode ? (
            <div className="p-8 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 text-center text-xs text-slate-400">
              Select any card in the pipeline lanes to inspect and edit its details.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Type Chip */}
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase font-mono font-bold tracking-wider bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {selectedNode.type}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">By {selectedNode.created_by}</span>
              </div>

              {/* Title & Edit */}
              <div>
                {isEditingTitle ? (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-blue-500 rounded-xl p-2 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none"
                      autoFocus
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setIsEditingTitle(false)}
                        className="px-2.5 py-0.5 rounded text-[11px] text-slate-600"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveTitle}
                        className="px-3 py-0.5 rounded text-[11px] bg-blue-600 text-white font-bold"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="group flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 leading-snug">
                      {selectedNode.title}
                    </h3>
                    <button
                      onClick={() => setIsEditingTitle(true)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-slate-700"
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
                    className="inline-flex items-center gap-1 mt-1 text-xs text-blue-600 hover:underline break-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>Open link</span>
                  </a>
                )}
              </div>

              {/* Summary */}
              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 rounded-xl p-3 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Abstract / Summary
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                  {selectedNode.summary}
                </p>
              </div>

              {/* Metrics if present */}
              {selectedNode.metrics && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Benchmark Metrics
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(selectedNode.metrics).map(([k, v]) => (
                      <div key={k} className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <span className="text-[9px] uppercase font-mono text-slate-400 block">{k}</span>
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Researcher Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Researcher Notes
                </label>
                <textarea
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  onBlur={handleNotesBlur}
                  rows={3}
                  placeholder="Add experimental notes..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 leading-relaxed"
                />
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <span>#{tag}</span>
                      <button
                        onClick={() => handleRemoveTag(tag)}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <form onSubmit={handleAddTag} className="flex gap-1.5">
                  <input
                    type="text"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    placeholder="+ New tag"
                    className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!newTagInput.trim()}
                    className="px-2.5 py-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold"
                  >
                    Add
                  </button>
                </form>
              </div>

              {/* Linked Entities */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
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
                        className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 cursor-pointer text-xs"
                      >
                        <div className="overflow-hidden">
                          <span className="text-[10px] text-slate-400 font-mono">
                            {direction === 'outgoing' ? '➜' : '⬅'} {edge.label || 'connected to'}
                          </span>
                          <p className="font-bold text-slate-900 dark:text-slate-100 truncate max-w-[200px]">
                            {otherNode ? otherNode.title : edge.to}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Delete Node */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                <button
                  onClick={() => {
                    deleteNode(selectedNode.id);
                    setSelectedNodeId(null);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-800 transition-colors font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Card</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
