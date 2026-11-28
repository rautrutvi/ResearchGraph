import React, { useState } from 'react';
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
  ArrowRight
} from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { ActionStatus } from '../../types';

const AGENT_BADGE_CONFIG: Record<string, { initial: string; bg: string; color: string; border: string }> = {
  Reader: { initial: 'R', bg: '#1E3A8A', color: '#93C5FD', border: '#3B82F6' },
  Summarizer: { initial: 'S', bg: '#4C1D95', color: '#D8B4FE', border: '#8B5CF6' },
  Clusterer: { initial: 'C', bg: '#78350F', color: '#FDE68A', border: '#F59E0B' },
  Debugger: { initial: 'D', bg: '#064E3B', color: '#A7F3D0', border: '#10B981' },
};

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

  const [notesText, setNotesText] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  const [redirectActionId, setRedirectActionId] = useState<string | null>(null);
  const [redirectPrompt, setRedirectPrompt] = useState('');

  React.useEffect(() => {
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
    if (selectedNode) updateNode(selectedNode.id, { notes: notesText });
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
    updateNode(selectedNode.id, { tags: selectedNode.tags.filter((t) => t !== tagToRemove) });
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

  const getStatusChip = (status: ActionStatus) => {
    const configs: Record<string, { label: string; bg: string; text: string; border: string }> = {
      running: { label: 'running', bg: '#1E3A8A', text: '#93C5FD', border: '#3B82F6' },
      awaiting_approval: { label: 'awaiting approval', bg: '#78350F', text: '#FEF3C7', border: '#F59E0B' },
      approved: { label: 'done', bg: '#064E3B', text: '#A7F3D0', border: '#10B981' },
      done: { label: 'done', bg: '#064E3B', text: '#A7F3D0', border: '#10B981' },
      paused: { label: 'paused', bg: '#1E293B', text: '#94A3B8', border: '#475569' },
      rejected: { label: 'rejected', bg: '#7F1D1D', text: '#FCA5A5', border: '#DC2626' },
      failed: { label: 'failed', bg: '#7F1D1D', text: '#FCA5A5', border: '#DC2626' },
    };
    const cfg = configs[status];
    if (!cfg) return null;
    return (
      <span
        className="inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold shadow-sm"
        style={{
          backgroundColor: cfg.bg,
          color: cfg.text,
          border: `1.5px solid ${cfg.border}`,
        }}
      >
        {status === 'awaiting_approval' && <ShieldAlert className="w-2.5 h-2.5" />}
        {cfg.label}
      </span>
    );
  };

  const tabConfig = [
    { key: 'agents', label: 'Agents', icon: Bot, color: '#60A5FA', activeBg: '#1E3A8A' },
    { key: 'timeline', label: 'Timeline', icon: History, color: '#FBBF24', activeBg: '#78350F' },
    { key: 'details', label: 'Details', icon: Info, color: '#34D399', activeBg: '#064E3B' },
  ];

  return (
    <aside
      className="w-88 flex flex-col h-full z-20 select-none shadow-2xl"
      style={{ backgroundColor: '#10141E', borderLeft: '2px solid #28334E' }}
    >
      {/* Header & Tabs */}
      <div
        className="p-3 flex items-center justify-between"
        style={{ backgroundColor: '#161D2B', borderBottom: '2px solid #28334E' }}
      >
        <div
          className="flex items-center gap-1 p-1 rounded-xl text-xs"
          style={{ backgroundColor: '#0D111A', border: '1.5px solid #28334E' }}
        >
          {tabConfig.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeSideTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveSideTab(tab.key as any)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer"
                style={{
                  backgroundColor: isActive ? tab.activeBg : 'transparent',
                  color: isActive ? '#FFFFFF' : '#94A3B8',
                  border: isActive ? `1.5px solid ${tab.color}` : '1.5px solid transparent',
                  boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.3)' : 'none',
                }}
              >
                <TabIcon className="w-3.5 h-3.5" strokeWidth={2} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setSidePanelOpen(false)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-white transition-colors"
          title="Close panel"
        >
          <X className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>

      {/* AGENTS TAB */}
      {activeSideTab === 'agents' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 precision-scrollbar">
          {/* Agent Roster */}
          <div>
            <span className="text-[11px] uppercase font-bold tracking-wider block mb-2.5 text-blue-300">
              Active Agent Team
            </span>
            <div className="grid grid-cols-2 gap-2">
              {agents.map((ag) => {
                const badge = AGENT_BADGE_CONFIG[ag.name] || { initial: ag.name[0], bg: '#1E293B', color: '#94A3B8', border: '#475569' };
                return (
                  <div
                    key={ag.name}
                    className="p-3 rounded-xl space-y-1.5 shadow-md"
                    style={{
                      backgroundColor: '#161D2B',
                      border: `1.5px solid ${badge.border}`,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-md flex items-center justify-center font-mono font-black text-[11px] shadow"
                        style={{ backgroundColor: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}
                      >
                        {badge.initial}
                      </span>
                      <span className="font-bold text-xs text-white">{ag.name}</span>
                    </div>
                    <p className="text-[11px] line-clamp-1 text-gray-300">{ag.role}</p>
                    <span className="text-[10px] font-mono font-bold block" style={{ color: badge.color }}>
                      Score: {ag.score}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Log */}
          <div>
            <span className="text-[11px] uppercase font-bold tracking-wider block mb-2.5 text-amber-300">
              Live Action Log ({agentActions.length})
            </span>

            {agentActions.length === 0 ? (
              <div
                className="p-6 rounded-xl text-center text-xs font-medium"
                style={{
                  backgroundColor: '#161D2B',
                  border: '2px dashed #334155',
                  color: '#94A3B8',
                }}
              >
                No agent actions yet. Add a source paper in Lane 1 to activate the fleet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {agentActions.map((action) => {
                  const badge = AGENT_BADGE_CONFIG[action.agent] || { initial: action.agent[0], bg: '#1E293B', color: '#94A3B8', border: '#475569' };
                  return (
                    <div
                      key={action.id}
                      className="p-3 rounded-xl space-y-2 shadow-md transition-all duration-150"
                      style={{
                        backgroundColor: '#161D2B',
                        border: '1.5px solid #28334E',
                        borderLeft: `4px solid ${badge.border}`,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-6 h-6 rounded-md flex items-center justify-center font-mono font-black text-xs shadow"
                            style={{ backgroundColor: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}
                          >
                            {badge.initial}
                          </span>
                          <span className="font-mono text-xs font-bold text-white">
                            {action.agent}
                          </span>
                        </div>
                        {getStatusChip(action.status)}
                      </div>

                      <p className="font-bold text-xs leading-snug text-white">
                        {action.action}
                      </p>
                      <p className="text-[11px] leading-relaxed font-normal text-gray-300">
                        {action.reason}
                      </p>

                      {/* Controls */}
                      <div className="flex items-center gap-1.5 pt-2" style={{ borderTop: '1px solid #28334E' }}>
                        {action.status === 'running' && (
                          <button
                            onClick={() => handleStatusChange(action.id, 'paused')}
                            className="h-6 px-2.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer text-amber-300 bg-amber-950 border border-amber-600 hover:opacity-90"
                          >
                            <Pause className="w-3 h-3" strokeWidth={2} />
                            <span>Pause</span>
                          </button>
                        )}

                        {action.status === 'paused' && (
                          <button
                            onClick={() => handleStatusChange(action.id, 'running')}
                            className="h-6 px-2.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer text-white bg-blue-600 hover:opacity-90 shadow"
                          >
                            <Play className="w-3 h-3" strokeWidth={2} />
                            <span>Resume</span>
                          </button>
                        )}

                        {(action.status === 'awaiting_approval' || action.status === 'running' || action.status === 'paused') && (
                          <>
                            <button
                              onClick={() => handleStatusChange(action.id, 'approved')}
                              className="h-6 px-2.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer text-black bg-emerald-400 hover:opacity-90 shadow"
                            >
                              <Check className="w-3 h-3" strokeWidth={2.5} />
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => handleStatusChange(action.id, 'rejected')}
                              className="h-6 px-2.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer text-red-300 bg-red-950 border border-red-600 hover:opacity-90"
                            >
                              <X className="w-3 h-3" strokeWidth={2.5} />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => setRedirectActionId(redirectActionId === action.id ? null : action.id)}
                          className="h-6 px-2.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ml-auto text-blue-300 bg-blue-950 border border-blue-600 hover:opacity-90"
                        >
                          <CornerDownRight className="w-3 h-3" strokeWidth={2} />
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
                            className="flex-1 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                            style={{
                              backgroundColor: '#0F1420',
                              border: '1.5px solid #F59E0B',
                            }}
                            autoFocus
                          />
                          <button
                            type="submit"
                            className="px-3 py-1 rounded-lg text-xs font-bold text-black"
                            style={{ backgroundColor: '#F59E0B' }}
                          >
                            Send
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TIMELINE TAB */}
      {activeSideTab === 'timeline' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 precision-scrollbar">
          <span className="text-[11px] uppercase font-bold tracking-wider block mb-2 text-amber-300">
            Immutable Audit History
          </span>

          <div className="relative ml-3 pl-4 space-y-4" style={{ borderLeft: '2.5px solid #F59E0B' }}>
            {controllerFeed.map((entry, idx) => (
              <div key={idx} className="relative text-xs space-y-0.5">
                <div
                  className="absolute -left-[21px] top-1 w-3.5 h-3.5 rounded-full shadow"
                  style={{ backgroundColor: '#F59E0B', boxShadow: '0 0 8px #F59E0B' }}
                />
                <span className="text-[10px] font-mono font-bold text-amber-400">Step {idx + 1}</span>
                <p className="font-medium leading-relaxed text-gray-200">{entry}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DETAILS TAB */}
      {activeSideTab === 'details' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 precision-scrollbar">
          {!selectedNode ? (
            <div
              className="p-8 rounded-xl text-center text-xs font-medium"
              style={{
                backgroundColor: '#161D2B',
                border: '2px dashed #334155',
                color: '#94A3B8',
              }}
            >
              Select any card in the pipeline lanes to inspect and edit its details.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Type Chip */}
              <div className="flex items-center justify-between">
                <span
                  className="px-3 py-1 rounded-md text-[11px] uppercase font-mono font-bold tracking-wider shadow"
                  style={{
                    backgroundColor: '#1E3A8A',
                    color: '#93C5FD',
                    border: '1.5px solid #3B82F6',
                  }}
                >
                  {selectedNode.type}
                </span>
                <span className="text-[11px] font-mono text-gray-400">By {selectedNode.created_by}</span>
              </div>

              {/* Title & Edit */}
              <div>
                {isEditingTitle ? (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      className="w-full rounded-lg p-2.5 text-xs font-bold text-white focus:outline-none"
                      style={{
                        backgroundColor: '#161D2B',
                        border: '2px solid #F59E0B',
                      }}
                      autoFocus
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setIsEditingTitle(false)}
                        className="h-7 px-2.5 rounded-lg text-xs font-semibold text-gray-300"
                        style={{ border: '1px solid #475569' }}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveTitle}
                        className="h-7 px-3 rounded-lg text-xs font-bold text-black"
                        style={{ backgroundColor: '#F59E0B' }}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="group flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-sm leading-snug text-white">
                      {selectedNode.title}
                    </h3>
                    <button
                      onClick={() => setIsEditingTitle(true)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-white"
                      title="Edit title"
                    >
                      <FileEdit className="w-4 h-4" strokeWidth={2} />
                    </button>
                  </div>
                )}

                {selectedNode.link && (
                  <a
                    href={selectedNode.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 mt-1 text-xs font-semibold text-blue-400 hover:underline break-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    <span>Open link</span>
                  </a>
                )}
              </div>

              {/* Summary Box - Solid */}
              <div
                className="rounded-xl p-3.5 space-y-1.5 shadow-md"
                style={{ backgroundColor: '#161D2B', border: '1.5px solid #28334E' }}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider block text-teal-300">
                  Summary
                </span>
                <p className="text-xs leading-relaxed font-normal text-gray-200">
                  {selectedNode.summary}
                </p>
              </div>

              {/* Metrics */}
              {selectedNode.metrics && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider block text-emerald-300">
                    Benchmark Metrics
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(selectedNode.metrics).map(([k, v]) => (
                      <div
                        key={k}
                        className="p-3 rounded-xl shadow-inner text-center"
                        style={{ backgroundColor: '#091A10', border: '1.5px solid #10B981' }}
                      >
                        <span className="text-[10px] uppercase font-mono block text-emerald-300">{k}</span>
                        <span className="font-mono text-base font-extrabold text-emerald-400">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider block text-purple-300">
                  Researcher Notes
                </label>
                <textarea
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  onBlur={handleNotesBlur}
                  rows={3}
                  placeholder="Add experimental notes..."
                  className="w-full rounded-xl p-2.5 text-xs text-white placeholder-gray-500 leading-relaxed focus:outline-none"
                  style={{
                    backgroundColor: '#161D2B',
                    border: '1.5px solid #28334E',
                  }}
                />
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider block text-amber-300">
                  Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-mono font-bold"
                      style={{
                        backgroundColor: '#78350F',
                        color: '#FEF3C7',
                        border: '1px solid #F59E0B',
                      }}
                    >
                      <span>#{tag}</span>
                      <button
                        onClick={() => handleRemoveTag(tag)}
                        className="text-amber-200 hover:text-red-400 font-bold"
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
                    className="flex-1 rounded-lg px-2.5 py-1 text-xs text-white placeholder-gray-500 focus:outline-none"
                    style={{
                      backgroundColor: '#161D2B',
                      border: '1.5px solid #28334E',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!newTagInput.trim()}
                    className="h-7 px-3 rounded-lg text-xs font-bold text-black"
                    style={{ backgroundColor: '#F59E0B' }}
                  >
                    Add
                  </button>
                </form>
              </div>

              {/* Linked Entities */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider block text-blue-300">
                  Linked Entities ({linkedNodes.length})
                </label>
                {linkedNodes.length === 0 ? (
                  <p className="text-xs italic text-gray-400">No connections yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {linkedNodes.map(({ edge, otherNode, direction }) => (
                      <div
                        key={edge.id}
                        onClick={() => otherNode && setSelectedNodeId(otherNode.id)}
                        className="flex items-center justify-between p-2.5 rounded-xl cursor-pointer text-xs transition-all duration-150 shadow"
                        style={{
                          backgroundColor: '#161D2B',
                          border: '1.5px solid #28334E',
                        }}
                      >
                        <div className="overflow-hidden">
                          <span className="text-[10px] font-mono text-gray-400">
                            {direction === 'outgoing' ? '➜' : '⬅'} {edge.label || 'connected to'}
                          </span>
                          <p className="font-bold truncate max-w-[200px] text-white">
                            {otherNode ? otherNode.title : edge.to}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-blue-400" strokeWidth={2} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Delete */}
              <div className="pt-3 flex justify-end" style={{ borderTop: '1px solid #28334E' }}>
                <button
                  onClick={() => { deleteNode(selectedNode.id); setSelectedNodeId(null); }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-red-200 bg-red-950 border border-red-600 transition-all duration-150 hover:bg-red-900"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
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
