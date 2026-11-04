export type NodeType =
  | 'paper'
  | 'webpage'
  | 'dataset'
  | 'code'
  | 'note'
  | 'result'
  | 'failure'
  | 'fix'
  | 'question'
  | 'group';

export type NodeStatus = 'active' | 'archived' | 'pending' | 'verified' | 'failed';

export interface ResearchNode {
  id: string;
  type: NodeType;
  title: string;
  link?: string;
  summary: string;
  tags: string[];
  group?: string; // Group / cluster ID if assigned
  position: { x: number; y: number };
  status: NodeStatus;
  created_by: 'user' | string; // 'user' or agent name like 'Reader', 'Summarizer', 'Debugger'
  // Extended fields for rich visualization
  notes?: string;
  metrics?: {
    accuracy?: string;
    latency?: string;
    parameters?: string;
    f1Score?: string;
    [key: string]: string | undefined;
  };
  experimentData?: {
    modelName?: string;
    batchSize?: number;
    imageSize?: number;
    quantization?: string;
    errorLog?: string;
    fixLog?: string;
  };
}

export interface ResearchEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  suggested: boolean; // AI proposal awaiting Accept/Reject (draw dotted)
}

export type ActionStatus =
  | 'running'
  | 'paused'
  | 'awaiting_approval'
  | 'approved'
  | 'rejected'
  | 'done'
  | 'failed';

export interface AgentAction {
  id: string;
  agent: string;
  action: string;
  reason: string;
  status: ActionStatus;
  score: number;
  timestamp: string;
  targetNodeId?: string;
  payload?: any;
}

export interface AgentInfo {
  name: string;
  role: string;
  score: number;
  status: 'active' | 'retired' | 'standby' | 'paused';
  actionsCompleted: number;
  avatarColor: string;
}

export type ViewMode = 'graph' | 'topic' | 'list' | 'grid';
export type ActiveScreen = 'workspace' | 'landing' | 'experiment' | 'memory' | 'comparison';
