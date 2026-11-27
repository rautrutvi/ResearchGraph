import React, { useState } from 'react';
import {
  Play,
  Pause,
  Check,
  X,
  CornerDownRight,
  ChevronUp,
  ChevronDown,
  Terminal,
  Activity
} from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { ActionStatus } from '../../types';

export const AgentPanel: React.FC = () => {
  const {
    agentActions,
    agents,
    controllerFeed,
    updateAgentActionStatus,
    isAgentPanelOpen,
    setAgentPanelOpen,
  } = useWorkspaceStore();

  const [activeTab, setActiveTab] = useState<'actions' | 'roster' | 'controller'>('actions');
  const [redirectPromptId, setRedirectPromptId] = useState<string | null>(null);
  const [redirectReason, setRedirectReason] = useState('');

  const handleStatusChange = async (actionId: string, status: ActionStatus) => {
    await updateAgentActionStatus(actionId, status);
  };

  const handleRedirectSubmit = async (e: React.FormEvent, actionId: string) => {
    e.preventDefault();
    if (!redirectReason.trim()) return;
    await updateAgentActionStatus(actionId, 'paused', `Redirected by researcher: ${redirectReason}`);
    setRedirectPromptId(null);
    setRedirectReason('');
  };

  const getStatusBadge = (status: ActionStatus) => {
    switch (status) {
      case 'running':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
            Running
          </span>
        );
      case 'awaiting_approval':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-medium">
            Pending Approval
          </span>
        );
      case 'approved':
      case 'done':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
            Completed
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-medium">
            Paused
          </span>
        );
      case 'rejected':
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-medium">
            {status === 'rejected' ? 'Rejected' : 'Failed'}
          </span>
        );
      default:
        return null;
    }
  };

  const pendingCount = agentActions.filter((a) => a.status === 'awaiting_approval').length;

  // Minimized docked bar at bottom of canvas
  if (!isAgentPanelOpen) {
    return (
      <div className="h-9 border-t border-slate-200 bg-white px-4 flex items-center justify-between z-20 select-none text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-medium text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>AI Fleet Active</span>
            <span className="text-slate-400 font-mono text-[11px]">({agents.length} agents)</span>
          </div>

          <span className="text-slate-300">|</span>

          <span className="text-slate-500 font-mono text-[11px] truncate max-w-lg hidden sm:inline">
            {controllerFeed[0] || 'System ready.'}
          </span>
        </div>

        <button
          onClick={() => setAgentPanelOpen(true)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors text-xs font-medium"
        >
          {pendingCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold border border-amber-200">
              {pendingCount} pending
            </span>
          )}
          <span>Agent Log & Controls</span>
          <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>
    );
  }

  // Expanded Dock Drawer
  return (
    <div className="border-t border-slate-200 bg-white z-20 select-none shadow-lg flex flex-col">
      {/* Header */}
      <div className="h-9 px-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-slate-700" />
            <span className="text-xs font-semibold text-slate-900">Agent Coordination Console</span>
          </div>

          {/* Tab buttons */}
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded border border-slate-200/80">
            <button
              onClick={() => setActiveTab('actions')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                activeTab === 'actions'
                  ? 'bg-white text-slate-900 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Activity Log ({agentActions.length})
            </button>
            <button
              onClick={() => setActiveTab('roster')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                activeTab === 'roster'
                  ? 'bg-white text-slate-900 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Fleet Roster ({agents.length})
            </button>
            <button
              onClick={() => setActiveTab('controller')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                activeTab === 'controller'
                  ? 'bg-white text-slate-900 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              System Audit
            </button>
          </div>
        </div>

        <button
          onClick={() => setAgentPanelOpen(false)}
          className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          title="Minimize console"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="h-44 overflow-y-auto p-3 text-xs bg-white">
        {activeTab === 'actions' && (
          <div className="space-y-1.5">
            {agentActions.map((action) => (
              <div
                key={action.id}
                className="p-2.5 rounded border border-slate-200 bg-white hover:bg-slate-50/50 transition-colors flex items-start justify-between gap-3"
              >
                <div className="space-y-1 overflow-hidden flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-slate-900 text-xs">
                      {action.agent}
                    </span>
                    {getStatusBadge(action.status)}
                    <span className="text-[10px] font-mono text-slate-400">
                      Score: {action.score}%
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {action.timestamp}
                    </span>
                  </div>

                  <p className="font-medium text-slate-800 text-xs leading-snug">
                    {action.action}
                  </p>
                  <p className="text-[11px] text-slate-500 font-normal">
                    {action.reason}
                  </p>

                  {/* Redirect prompt if open */}
                  {redirectPromptId === action.id && (
                    <form
                      onSubmit={(e) => handleRedirectSubmit(e, action.id)}
                      className="mt-2 pt-2 border-t border-slate-100 flex gap-2"
                    >
                      <input
                        type="text"
                        value={redirectReason}
                        onChange={(e) => setRedirectReason(e.target.value)}
                        placeholder="Provide guidance (e.g. Focus on MobileNet backbone)..."
                        className="flex-1 bg-slate-50 border border-slate-200 rounded px-2.5 py-1 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600"
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="px-3 py-1 bg-slate-900 text-white rounded text-xs font-medium"
                      >
                        Submit
                      </button>
                    </form>
                  )}
                </div>

                {/* Formal control buttons */}
                <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                  {action.status === 'running' && (
                    <button
                      onClick={() => handleStatusChange(action.id, 'paused')}
                      className="px-2 py-1 rounded bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center gap-1 text-[11px] font-medium"
                    >
                      <Pause className="w-3 h-3 text-slate-500" />
                      <span>Pause</span>
                    </button>
                  )}

                  {action.status === 'paused' && (
                    <button
                      onClick={() => handleStatusChange(action.id, 'running')}
                      className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1 text-[11px] font-medium"
                    >
                      <Play className="w-3 h-3" />
                      <span>Resume</span>
                    </button>
                  )}

                  {(action.status === 'awaiting_approval' || action.status === 'running' || action.status === 'paused') && (
                    <>
                      <button
                        onClick={() => handleStatusChange(action.id, 'approved')}
                        className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1 text-[11px] font-medium"
                      >
                        <Check className="w-3 h-3" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => handleStatusChange(action.id, 'rejected')}
                        className="px-2 py-1 rounded bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 flex items-center gap-1 text-[11px] font-medium"
                      >
                        <X className="w-3 h-3" />
                        <span>Reject</span>
                      </button>
                    </>
                  )}

                  <button
                    onClick={() =>
                      setRedirectPromptId(redirectPromptId === action.id ? null : action.id)
                    }
                    className="px-2 py-1 rounded bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center gap-1 text-[11px] font-medium"
                  >
                    <CornerDownRight className="w-3 h-3" />
                    <span>Redirect</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'roster' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
            {agents.map((ag) => (
              <div
                key={ag.name}
                className="p-2.5 rounded border border-slate-200 bg-slate-50/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-slate-900 text-xs font-mono">{ag.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white border border-slate-200 text-slate-600">
                      {ag.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mb-1">{ag.role}</p>
                </div>
                <div className="text-[10px] font-mono text-slate-700">
                  Reliability: <span className="font-semibold">{ag.score}%</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'controller' && (
          <div className="bg-slate-50 border border-slate-200 rounded p-3 font-mono text-xs space-y-1 text-slate-700">
            <div className="flex items-center gap-1.5 text-slate-400 mb-2">
              <Terminal className="w-3.5 h-3.5" />
              <span>Controller Audit Stream</span>
            </div>
            {controllerFeed.map((entry, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs">
                <span className="text-slate-400 shrink-0">[{idx + 1}]</span>
                <span className="text-slate-800">{entry}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
