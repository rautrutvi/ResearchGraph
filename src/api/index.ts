import {
  ResearchNode,
  ResearchEdge,
  AgentAction,
  AgentInfo,
  NodeType
} from '../types';
import {
  SEED_NODES,
  SEED_EDGES,
  INITIAL_AGENTS,
  INITIAL_ACTIONS,
  INITIAL_CONTROLLER_FEED
} from '../mock/seedData';

// Simulated latency helper
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface WorkspaceResponse {
  id: string;
  name: string;
  topic: string;
  nodes: ResearchNode[];
  edges: ResearchEdge[];
  agents: AgentInfo[];
  controllerFeed: string[];
}

export interface AddSourcePayload {
  urlOrTitle: string;
  type?: NodeType;
  tags?: string[];
  notes?: string;
}

export interface ClusterResponse {
  groupName: string;
  suggestedEdges: ResearchEdge[];
  nodeUpdates: Array<{ id: string; summary: string; group?: string }>;
  actionLogs: AgentAction[];
}

export interface ExperimentRunPayload {
  nodeId: string;
  paperTitle: string;
  parameters: {
    batchSize: number;
    imageSize: number;
    quantization: 'FP32' | 'FP16' | 'INT8';
    device: 'CPU' | 'GPU';
  };
}

export interface ExperimentResultStep {
  step: 'setup' | 'install' | 'run' | 'failure' | 'fix' | 'result';
  title: string;
  description: string;
  error?: string;
  fix?: string;
  metrics?: {
    accuracy: string;
    latency: string;
    throughput?: string;
    ramUsage?: string;
  };
  nodeCreated?: ResearchNode;
  edgeCreated?: ResearchEdge;
}

/**
 * 1. Fetch current workspace details (mimics GET /api/workspace/:id)
 */
export async function getWorkspace(workspaceId: string = 'default'): Promise<WorkspaceResponse> {
  await delay(150);
  return {
    id: workspaceId,
    name: 'Face Detection Architecture & CPU Benchmark',
    topic: 'Face Detection on Constrained Edge Hardware',
    nodes: SEED_NODES,
    edges: SEED_EDGES,
    agents: INITIAL_AGENTS,
    controllerFeed: INITIAL_CONTROLLER_FEED,
  };
}

/**
 * 2. Add a new source from URL or arXiv link (mimics POST /api/sources)
 */
export async function addSource(payload: AddSourcePayload): Promise<ResearchNode> {
  await delay(650); // fake parsing & extraction delay

  const input = payload.urlOrTitle.trim();
  const isArxiv = input.includes('arxiv.org') || input.toLowerCase().includes('arxiv:');
  const isGithub = input.includes('github.com');
  const isWeb = input.startsWith('http://') || input.startsWith('https://');

  let type: NodeType = payload.type || 'webpage';
  let title = input;
  let summary = 'Imported research resource. Reader agent ready to ingest content.';
  let tags: string[] = payload.tags || ['Raw Import'];

  if (isArxiv) {
    type = 'paper';
    title = input.includes('/') ? `Paper: ${input.split('/').pop()?.toUpperCase() || 'ArXiv Entry'}` : input;
    if (input.includes('2308.')) {
      title = 'FastFace-V3: Ultra-low Power Face Landmark Estimation';
    } else if (input.includes('2104.')) {
      title = 'MobileFaceNet-V2: High-speed Face Recognition on Mobile CPU';
    }
    summary = 'Automatic abstract extraction: Proposes depthwise separable bottleneck modules with low parameter count designed for edge inference.';
    tags = ['ArXiv', 'Deep Learning', 'Edge AI'];
  } else if (isGithub) {
    type = 'code';
    title = input.includes('/') ? input.split('/').slice(-2).join('/') : input;
    summary = 'Official open-source repository containing training pipeline, model checkpoints, and C++ inference wrapper.';
    tags = ['GitHub', 'Implementation', 'Inference'];
  } else if (isWeb) {
    type = 'webpage';
    title = `Web Article: ${new URL(input).hostname}`;
    summary = `Parsed documentation from ${new URL(input).hostname}. Cleaned main article body and code snippets.`;
    tags = ['Web', 'Documentation'];
  }

  const newNode: ResearchNode = {
    id: `node-${Date.now()}`,
    type,
    title,
    link: isWeb ? input : undefined,
    summary,
    tags,
    position: {
      x: 350 + Math.floor(Math.random() * 200 - 100),
      y: 280 + Math.floor(Math.random() * 150 - 75),
    },
    status: 'active',
    created_by: 'Reader-01',
    notes: payload.notes || 'Imported via URL bar. Verified URL reachable with 200 OK.',
  };

  return newNode;
}

/**
 * 3. Scripted "Organize" sequence (mimics POST /api/workspace/cluster)
 */
export async function cluster(currentNodes: ResearchNode[]): Promise<ClusterResponse> {
  await delay(400);

  // Updates summaries for the 3 papers
  const nodeUpdates = [
    {
      id: 'node-p1',
      summary: 'YOLO-Face leverages darknet backbone with anchor boxes tuned for extreme scale variations. High recall on crowded faces; FP32 latency ~32ms on CPU.',
      group: 'group-face-detection'
    },
    {
      id: 'node-p2',
      summary: 'BlazeFace uses lightweight 5x5 depthwise convolutions for sub-millisecond mobile inference. Optimized for single/few front-facing cameras; CPU latency ~11ms.',
      group: 'group-face-detection'
    },
    {
      id: 'node-p3',
      summary: 'RetinaFace employs multi-task learning with feature pyramid network and facial landmarks. Extremely robust against occlusions; CPU latency ~48ms.',
      group: 'group-face-detection'
    },
    {
      id: 'node-d1',
      summary: 'WIDER FACE Benchmark: Standard dataset across easy/medium/hard splits. Used by all 3 target architectures for validation.',
      group: 'group-face-detection'
    },
    {
      id: 'node-c1',
      summary: 'yolo-face-v2-pytorch: PyTorch inference engine with export scripts to ONNX and OpenVINO.',
      group: 'group-face-detection'
    }
  ];

  // 3 Suggested edges connecting papers & dataset awaiting user approval
  const suggestedEdges: ResearchEdge[] = [
    {
      id: 'edge-sugg-p1-d1',
      from: 'node-p1',
      to: 'node-d1',
      label: 'evaluates accuracy on',
      suggested: true,
    },
    {
      id: 'edge-sugg-p2-d1',
      from: 'node-p2',
      to: 'node-d1',
      label: 'evaluates accuracy on',
      suggested: true,
    },
    {
      id: 'edge-sugg-p3-d1',
      from: 'node-p3',
      to: 'node-d1',
      label: 'evaluates accuracy on',
      suggested: true,
    }
  ];

  const actionLogs: AgentAction[] = [
    {
      id: `act-${Date.now()}-1`,
      agent: 'Reader-01',
      action: 'Extracted full-text methodology sections',
      reason: 'Synthesized architectural details and receptive field maps for YOLO-Face, BlazeFace, and RetinaFace.',
      status: 'done',
      score: 97,
      timestamp: 'Just now'
    },
    {
      id: `act-${Date.now()}-2`,
      agent: 'Summarizer-02',
      action: 'Populated structural summaries',
      reason: 'Generated dense trade-off bullet points for inference latencies and model parameter counts.',
      status: 'done',
      score: 96,
      timestamp: 'Just now'
    },
    {
      id: `act-${Date.now()}-3`,
      agent: 'Clusterer-01',
      action: 'Generated Face Detection topic cluster & 3 candidate edges',
      reason: 'Identified shared benchmark dependency (WIDER FACE) across 3 candidate papers. Awaiting researcher confirmation.',
      status: 'awaiting_approval',
      score: 94,
      timestamp: 'Just now'
    }
  ];

  return {
    groupName: 'Face Detection & Edge Inference',
    suggestedEdges,
    nodeUpdates,
    actionLogs
  };
}

/**
 * 4. Fetch live agent action log (mimics GET /api/agents/actions)
 */
export async function getAgentLog(): Promise<AgentAction[]> {
  await delay(100);
  return INITIAL_ACTIONS;
}

/**
 * 5. Control agent status (Pause, Approve, Reject, Redirect) (mimics POST /api/agents/:id/control)
 */
export async function controlAgent(
  actionId: string,
  newStatus: AgentAction['status'],
  comment?: string
): Promise<{ success: boolean; actionId: string; status: AgentAction['status']; message: string }> {
  await delay(150);
  return {
    success: true,
    actionId,
    status: newStatus,
    message: `Agent action ${actionId} successfully transitioned to ${newStatus}${comment ? `: ${comment}` : ''}`,
  };
}

/**
 * 6. Run scripted experiment with Debugger failure & fix (mimics POST /api/experiments/run)
 */
export async function runExperiment(payload: ExperimentRunPayload): Promise<{
  steps: ExperimentResultStep[];
  resultNode: ResearchNode;
  failureNode: ResearchNode;
  fixNode: ResearchNode;
  edges: ResearchEdge[];
}> {
  await delay(300);

  const failureNode: ResearchNode = {
    id: `node-fail-${Date.now()}`,
    type: 'failure',
    title: 'Failure: CPU Memory OOM (Batch Size 32)',
    summary: 'Process crashed with `RuntimeError: [CPU allocator] out of memory allocating 3.8GB memory buffer on WiderFace validation loop`.',
    tags: ['Error', 'OOM', 'CPU Allocator'],
    position: { x: 450, y: 640 },
    status: 'failed',
    created_by: 'Debugger-01',
    notes: 'Triggered during WiderFace validation batch evaluation. 32 image tensor cache saturated 4GB RAM threshold.',
    experimentData: {
      modelName: 'YOLO-Face-V2',
      batchSize: 32,
      imageSize: 128,
      quantization: 'FP32',
      errorLog: 'RuntimeError: DataLoader worker (pid 14022) caught signal 9 (SIGKILL / OOM killer)'
    }
  };

  const fixNode: ResearchNode = {
    id: `node-fix-${Date.now()}`,
    type: 'fix',
    title: 'Fix: Micro-batching (batch=8) + INT8 Dynamic Quantization',
    summary: 'Debugger applied patch: Reduced batch size to 8, enabled torch.ao.quantization and OpenVINO INT8 CPU execution engine.',
    tags: ['Patch', 'Quantization', 'Memory Fix'],
    position: { x: 740, y: 640 },
    status: 'verified',
    created_by: 'Debugger-01',
    notes: 'Memory allocated reduced from 3.8GB to 640MB. Cache hits improved by 3.2x.',
    experimentData: {
      batchSize: 8,
      imageSize: 128,
      quantization: 'INT8',
      fixLog: 'Applied: model = torch.quantization.quantize_dynamic(model, {torch.nn.Linear, torch.nn.Conv2d}, dtype=torch.qint8)'
    }
  };

  const resultNode: ResearchNode = {
    id: `node-res-1`,
    type: 'result',
    title: 'Result: YOLO-Face INT8 (Accuracy 91%, Latency 18ms)',
    summary: 'Empirical CPU Benchmark: 91.2% mAP on WiderFace Hard. Latency: 18.4ms per frame (~54 FPS) on standard laptop CPU. Satisfies < 25ms constraint!',
    tags: ['Verified SOTA', '91% AP', '18ms Latency', 'Goal Met'],
    position: { x: 590, y: 810 },
    status: 'verified',
    created_by: 'Debugger-01',
    metrics: {
      accuracy: '91.2% AP',
      latency: '18.4 ms / frame',
      parameters: '7.1 M (quantized)',
      f1Score: '0.89'
    },
    experimentData: {
      modelName: 'YOLO-Face-V2 (Quantized)',
      batchSize: 8,
      imageSize: 128,
      quantization: 'INT8'
    },
    notes: 'Reproduced successfully! High recall on edge frames with very smooth 54 FPS throughput.'
  };

  const edges: ResearchEdge[] = [
    {
      id: `edge-c1-fail`,
      from: 'node-c1',
      to: failureNode.id,
      label: 'initial execution crashed',
      suggested: false
    },
    {
      id: `edge-fail-fix`,
      from: failureNode.id,
      to: fixNode.id,
      label: 'resolved by debugger',
      suggested: false
    },
    {
      id: `edge-fix-res`,
      from: fixNode.id,
      to: resultNode.id,
      label: 'yielded benchmark result',
      suggested: false
    }
  ];

  const steps: ExperimentResultStep[] = [
    {
      step: 'setup',
      title: 'Environment Setup',
      description: 'Cloned PyTorch repo derronqi/yolov7-face and prepared conda environment with Python 3.10.'
    },
    {
      step: 'install',
      title: 'Dependency Resolution',
      description: 'Installed OpenVINO 2024.1, torch 2.3.0, and torchvision.'
    },
    {
      step: 'run',
      title: 'WiderFace Benchmark Execution',
      description: 'Running test_widerface.py with image_size=128, batch_size=32 on 8 CPU cores.'
    },
    {
      step: 'failure',
      title: 'Process Killed: CPU Memory OOM',
      description: 'Memory exceeded 4GB cap during validation loop batch collation.',
      error: 'RuntimeError: [CPU allocator] out of memory allocating 3.8GB memory buffer',
      nodeCreated: failureNode
    },
    {
      step: 'fix',
      title: 'Debugger Auto-Patch Applied',
      description: 'Auto-reduced batch size to 8 and applied INT8 post-training dynamic quantization.',
      fix: 'Reduced batch size to 8 & enabled PyTorch INT8 dynamic quantization.',
      nodeCreated: fixNode
    },
    {
      step: 'result',
      title: 'Benchmark Verification Success',
      description: 'Evaluation passed: 91.2% AP at 18.4ms latency per frame.',
      metrics: {
        accuracy: '91.2% AP',
        latency: '18.4ms',
        throughput: '54 FPS',
        ramUsage: '640 MB'
      },
      nodeCreated: resultNode
    }
  ];

  return { steps, resultNode, failureNode, fixNode, edges };
}

/**
 * 7. "What-if" parameter variation re-run (mimics POST /api/experiments/what-if)
 */
export async function rerunExperiment(
  baseResultNodeId: string,
  newParams: { imageSize: number; batchSize?: number; quantization?: string }
): Promise<{
  newResultNode: ResearchNode;
  comparisonEdge: ResearchEdge;
  metricsComparison: {
    old: { accuracy: string; latency: string; imageSize: number };
    new: { accuracy: string; latency: string; imageSize: number };
    conclusion: string;
  };
}> {
  await delay(450);

  const isSmaller = (newParams.imageSize || 64) < 128;
  const accuracy = isSmaller ? '88.4% AP' : '93.1% AP';
  const latency = isSmaller ? '9.2 ms / frame' : '31.5 ms / frame';

  const newResultNode: ResearchNode = {
    id: `node-res-whatif-${Date.now()}`,
    type: 'result',
    title: `What-If Result: Image Size ${newParams.imageSize}px (Accuracy ${accuracy.split(' ')[0]}, Latency ${latency.split(' ')[0]}ms)`,
    summary: `Parameter sensitivity test: Resized input resolution to ${newParams.imageSize}x${newParams.imageSize}. Latency dropped to ${latency} (108 FPS!) with minor AP trade-off (-2.8%).`,
    tags: ['What-If Run', accuracy.split(' ')[0], `${latency.split(' ')[0]}ms`, 'Ultra-Fast'],
    position: { x: 920, y: 810 },
    status: 'verified',
    created_by: 'Debugger-01',
    metrics: {
      accuracy,
      latency,
      parameters: '7.1 M',
      f1Score: isSmaller ? '0.86' : '0.91'
    },
    experimentData: {
      modelName: 'YOLO-Face-V2 (What-If Variation)',
      batchSize: newParams.batchSize || 8,
      imageSize: newParams.imageSize,
      quantization: (newParams.quantization as any) || 'INT8'
    },
    notes: `Comparison to base run: Downscaling to ${newParams.imageSize}px cuts inference latency by 50% with only a 2.8% drop in detection accuracy on small faces.`
  };

  const comparisonEdge: ResearchEdge = {
    id: `edge-whatif-diff-${Date.now()}`,
    from: baseResultNodeId,
    to: newResultNode.id,
    label: `What-If: size ${newParams.imageSize}px (2x speedup)`,
    suggested: false
  };

  return {
    newResultNode,
    comparisonEdge,
    metricsComparison: {
      old: { accuracy: '91.2% AP', latency: '18.4ms', imageSize: 128 },
      new: { accuracy, latency, imageSize: newParams.imageSize },
      conclusion: isSmaller
        ? 'Halving the input resolution delivers a massive 2x FPS speedup (9.2ms) while keeping accuracy well above the acceptable 88% threshold.'
        : 'Upscaling input resolution boosts AP slightly to 93% but pushes latency past our 25ms threshold.'
    }
  };
}

/**
 * 8. Export workspace as Markdown (mimics GET /api/workspace/:id/export)
 */
export async function exportWorkspace(nodes: ResearchNode[], edges: ResearchEdge[]): Promise<string> {
  const timestamp = new Date().toISOString();
  let markdown = `# ResearchGraph Workspace Export\n`;
  markdown += `*Exported on ${timestamp}*\n\n`;
  markdown += `## Overview\n`;
  markdown += `- **Total Knowledge Entities:** ${nodes.length}\n`;
  markdown += `- **Total Relationship Edges:** ${edges.length}\n\n`;

  markdown += `## Knowledge Nodes\n\n`;
  nodes.forEach((n, idx) => {
    markdown += `### ${idx + 1}. [${n.type.toUpperCase()}] ${n.title}\n`;
    if (n.link) markdown += `- **Link / DOI:** ${n.link}\n`;
    markdown += `- **Created By:** \`${n.created_by}\` | **Status:** \`${n.status}\`\n`;
    markdown += `- **Tags:** ${n.tags.map(t => `\`#${t}\``).join(' ')}\n`;
    markdown += `- **Summary:** ${n.summary}\n`;
    if (n.notes) markdown += `- **Researcher Notes:** ${n.notes}\n`;
    if (n.metrics) {
      markdown += `- **Metrics:** Accuracy: ${n.metrics.accuracy || 'N/A'}, Latency: ${n.metrics.latency || 'N/A'}\n`;
    }
    markdown += `\n`;
  });

  markdown += `## Semantic Graph Edges\n\n`;
  edges.forEach((e) => {
    const fromNode = nodes.find(n => n.id === e.from)?.title || e.from;
    const toNode = nodes.find(n => n.id === e.to)?.title || e.to;
    markdown += `- **${fromNode}** ──[${e.label || 'connected to'}${e.suggested ? ' (Pending AI Suggestion)' : ''}]──> **${toNode}**\n`;
  });

  markdown += `\n---\n*Generated by ResearchGraph — The Visual AI Research Whiteboard*\n`;
  return markdown;
}
