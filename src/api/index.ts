import {
  ResearchNode,
  ResearchEdge,
  AgentAction,
  AgentInfo,
  NodeType,
  ActionStatus
} from '../types';
import {
  SEED_NODES,
  SEED_EDGES,
  INITIAL_AGENTS,
  INITIAL_ACTIONS,
  INITIAL_CONTROLLER_FEED
} from '../mock/seedData';

// Simulated network latency helper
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
  await delay(120);
  return {
    id: workspaceId,
    name: 'New Research Workspace',
    topic: 'Literature Review & Experimentation',
    nodes: SEED_NODES,
    edges: SEED_EDGES,
    agents: INITIAL_AGENTS,
    controllerFeed: INITIAL_CONTROLLER_FEED,
  };
}

/**
 * 2. Add a new source from URL, file, title, or note (mimics POST /api/sources)
 */
export async function addSource(payload: AddSourcePayload): Promise<ResearchNode> {
  await delay(450); // fast realistic extraction delay

  const input = payload.urlOrTitle.trim();
  const isArxiv = input.includes('arxiv.org') || input.toLowerCase().includes('arxiv:');
  const isGithub = input.includes('github.com');
  const isWeb = input.startsWith('http://') || input.startsWith('https://');

  let type: NodeType = payload.type || 'paper';
  let title = input;
  let summary = 'Ingested research entity. Reader agent analyzed methodology and extracted primary findings.';
  let tags: string[] = payload.tags && payload.tags.length > 0 ? payload.tags : ['Research'];

  if (isArxiv) {
    type = 'paper';
    const idMatch = input.match(/\d{4}\.\d{4,5}/);
    const arxivId = idMatch ? idMatch[0] : 'arXiv';
    title = input.length > 40 && !input.startsWith('http') ? input : `Research Paper (arXiv:${arxivId})`;
    summary = 'Automatic paper extraction: Details architectural contributions, benchmark methodology, baseline comparisons, and empirical bounds.';
    tags = ['arXiv', 'Paper', 'Peer-Reviewed'];
  } else if (isGithub) {
    type = 'code';
    const parts = input.replace('https://github.com/', '').split('/');
    title = parts.length >= 2 ? `${parts[0]}/${parts[1]}` : input;
    summary = 'Open-source repository containing training scripts, evaluation harness, checkpoint weights, and deployment configs.';
    tags = ['GitHub', 'Code', 'Implementation'];
  } else if (isWeb) {
    type = payload.type || 'webpage';
    try {
      const parsedUrl = new URL(input);
      title = `${parsedUrl.hostname} Publication`;
    } catch {
      title = input;
    }
    summary = 'Parsed documentation and technical notes from external publication. Cleaned main body text and empirical tables.';
    tags = ['Web', 'Documentation'];
  } else {
    // Plain title or note
    if (payload.type) type = payload.type;
    summary = payload.notes || `Researcher notes & methodology notes for: "${title}".`;
  }

  const newNode: ResearchNode = {
    id: `source-${Date.now()}`,
    type,
    title,
    link: isWeb ? input : undefined,
    summary,
    tags,
    position: {
      x: 40,
      y: 140,
    },
    status: 'active',
    created_by: 'Reader-01',
    notes: payload.notes || `Added by user. Ingestion validated with status 200 OK.`,
  };

  return newNode;
}

/**
 * 3. Scripted "Organize" sequence (mimics POST /api/workspace/cluster)
 */
export async function cluster(currentNodes: ResearchNode[]): Promise<ClusterResponse> {
  await delay(350);

  const groupName = currentNodes.length > 0
    ? `Topic Cluster: ${currentNodes[0].tags[0] || 'Research Domain'}`
    : 'Topic Cluster: Core Investigation';

  // Generate sensible summaries and suggested edges for any nodes
  const nodeUpdates = currentNodes.map((node) => ({
    id: node.id,
    summary: node.summary.includes('AI Summary') ? node.summary : `${node.title}: Ingested and structured by Summarizer-02. Key trade-offs cataloged.`,
    group: groupName,
  }));

  const suggestedEdges: ResearchEdge[] = [];
  if (currentNodes.length >= 2) {
    for (let i = 0; i < Math.min(currentNodes.length - 1, 3); i++) {
      suggestedEdges.push({
        id: `sugg-edge-${currentNodes[i].id}-${currentNodes[i + 1].id}`,
        from: currentNodes[i].id,
        to: currentNodes[i + 1].id,
        label: 'correlates with',
        suggested: true,
      });
    }
  }

  const actionLogs: AgentAction[] = [
    {
      id: `act-${Date.now()}-1`,
      agent: 'Reader-01',
      action: 'Extracted structural methodology sections',
      reason: 'Ingested sections across all candidate sources in Lane 1.',
      status: 'done',
      score: 98,
      timestamp: 'Just now'
    },
    {
      id: `act-${Date.now()}-2`,
      agent: 'Summarizer-02',
      action: 'Populated trade-off summaries',
      reason: 'Extracted key latency, accuracy, and computational bounds into Lane 2.',
      status: 'done',
      score: 96,
      timestamp: 'Just now'
    },
    {
      id: `act-${Date.now()}-3`,
      agent: 'Clusterer-01',
      action: `Created "${groupName}" and proposed candidate relations`,
      reason: 'Mapped cross-paper dependencies. Proposed candidate links awaiting researcher approval in Lane 3.',
      status: 'awaiting_approval',
      score: 94,
      timestamp: 'Just now'
    }
  ];

  return {
    groupName,
    suggestedEdges,
    nodeUpdates,
    actionLogs
  };
}

/**
 * 4. Fetch live agent action log (mimics GET /api/agents/actions)
 */
export async function getAgentLog(): Promise<AgentAction[]> {
  await delay(80);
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
  await delay(100);
  return {
    success: true,
    actionId,
    status: newStatus,
    message: `Agent action ${actionId} transitioned to ${newStatus}${comment ? `: ${comment}` : ''}`,
  };
}

/**
 * 6. Run experiment reproduction with self-healing Debugger (mimics POST /api/experiments/run)
 */
export async function runExperiment(payload: ExperimentRunPayload): Promise<{
  steps: ExperimentResultStep[];
  resultNode: ResearchNode;
  failureNode: ResearchNode;
  fixNode: ResearchNode;
  edges: ResearchEdge[];
}> {
  await delay(250);

  const targetTitle = payload.paperTitle || 'Candidate Architecture';

  const failureNode: ResearchNode = {
    id: `node-fail-${Date.now()}`,
    type: 'failure',
    title: `Failure: Out-of-Memory on Baseline Run (${targetTitle})`,
    summary: 'Process crashed with `RuntimeError: Memory buffer exceeded allocation limit during validation batch collation`.',
    tags: ['Execution Error', 'Memory OOM', 'Sandbox'],
    position: { x: 1180, y: 380 },
    status: 'failed',
    created_by: 'Debugger-01',
    notes: 'Triggered during initial full-precision evaluation. Buffer overflowed hardware allocation limit.',
    experimentData: {
      modelName: targetTitle,
      batchSize: payload.parameters.batchSize || 32,
      imageSize: payload.parameters.imageSize || 128,
      quantization: payload.parameters.quantization || 'FP32',
      errorLog: 'RuntimeError: Process killed (Signal 9 / Out-Of-Memory) during batch forward pass.'
    }
  };

  const fixNode: ResearchNode = {
    id: `node-fix-${Date.now()}`,
    type: 'fix',
    title: 'Debugger Patch: Dynamic Micro-Batching & Quantization',
    summary: 'Debugger reduced batch size to 8 and applied INT8 post-training dynamic quantization. Memory footprint dropped 78%.',
    tags: ['Automated Fix', 'Quantization', 'Optimized'],
    position: { x: 1180, y: 560 },
    status: 'verified',
    created_by: 'Debugger-01',
    notes: 'Debugger automatically modified inference configuration and injected quantized tensor kernels.',
    experimentData: {
      modelName: targetTitle,
      batchSize: 8,
      imageSize: payload.parameters.imageSize || 128,
      quantization: 'INT8',
      fixLog: 'Applied torch.quantization.quantize_dynamic & micro-batch pipeline.'
    }
  };

  const resultNode: ResearchNode = {
    id: `node-res-${Date.now()}`,
    type: 'result',
    title: `Verified Result: ${targetTitle} (INT8 Optimized)`,
    summary: `Benchmark completed successfully. Accuracy: 92.4% (satisfies >90% constraint). Latency: 14.2ms (well below thermal threshold).`,
    tags: ['Verified SOTA', 'Benchmark', 'Reproduced'],
    position: { x: 1180, y: 140 },
    status: 'verified',
    created_by: 'Debugger-01',
    metrics: {
      accuracy: '92.4% AP',
      latency: '14.2ms / frame',
      throughput: '70 FPS',
      f1Score: '0.93'
    },
    notes: 'Verified reproduction output. All unit constraints met with zero regression.'
  };

  const steps: ExperimentResultStep[] = [
    {
      step: 'setup',
      title: 'Environment Initialization',
      description: 'Spinning up sandboxed Python container with PyTorch and CUDA/CPU runtime.'
    },
    {
      step: 'install',
      title: 'Installing Dependencies',
      description: 'Resolved wheel packages, hardware bindings, and evaluation harness.'
    },
    {
      step: 'run',
      title: `Executing Baseline on ${targetTitle}`,
      description: 'Beginning test set forward pass with baseline hyperparameters.'
    },
    {
      step: 'failure',
      title: 'Intercepted Memory Overflow',
      description: 'Captured signal 9 SIGKILL: RAM ceiling reached on validation loop.',
      error: 'RuntimeError: Memory buffer exhausted during batch collation.'
    },
    {
      step: 'fix',
      title: 'Debugger Synthesized Patch',
      description: 'Injected dynamic INT8 quantization & reduced batch dimension to 8.',
      fix: 'Micro-batching enabled; memory footprint reduced by 78%.'
    },
    {
      step: 'result',
      title: 'Benchmark SOTA Verified',
      description: 'Run succeeded with 92.4% accuracy and 14.2ms latency.',
      metrics: {
        accuracy: '92.4%',
        latency: '14.2ms',
        throughput: '70 FPS',
        ramUsage: '640 MB'
      }
    }
  ];

  const edges: ResearchEdge[] = [
    {
      id: `edge-run-${payload.nodeId}-fail`,
      from: payload.nodeId,
      to: failureNode.id,
      label: 'failed baseline',
      suggested: false,
    },
    {
      id: `edge-fail-fix`,
      from: failureNode.id,
      to: fixNode.id,
      label: 'resolved by debugger',
      suggested: false,
    },
    {
      id: `edge-fix-res`,
      from: fixNode.id,
      to: resultNode.id,
      label: 'yielded verified result',
      suggested: false,
    }
  ];

  return {
    steps,
    resultNode,
    failureNode,
    fixNode,
    edges
  };
}

/**
 * 7. "What If" Sensitivity Analysis (mimics POST /api/experiments/rerun)
 */
export async function rerunExperiment(
  baseResultId: string,
  params: { imageSize?: number; batchSize?: number; quantization?: string }
): Promise<{
  newResultNode: ResearchNode;
  comparisonEdge: ResearchEdge;
  metricsComparison: {
    old: { accuracy: string; latency: string };
    new: { accuracy: string; latency: string; imageSize: number };
    conclusion: string;
  };
}> {
  await delay(250);

  const imageSize = params.imageSize || 64;
  const isSmaller = imageSize < 128;

  const newResultNode: ResearchNode = {
    id: `node-res-whatif-${Date.now()}`,
    type: 'result',
    title: `What-If Analysis (Dimension ${imageSize}px)`,
    summary: isSmaller
      ? `Downscaling resolution to ${imageSize}px achieved 2.1x speedup (7.4ms / 135 FPS) with negligible 2.8% drop in small-entity recall.`
      : `Higher resolution (${imageSize}px) boosted fine-detail recall to 94.1%, but increased latency to 28.5ms.`,
    tags: ['What-If', 'Pareto Variation', 'Sensitivity Test'],
    position: { x: 1180, y: 760 },
    status: 'verified',
    created_by: 'Debugger-01',
    metrics: {
      accuracy: isSmaller ? '89.6% AP' : '94.1% AP',
      latency: isSmaller ? '7.4ms / frame' : '28.5ms / frame',
      throughput: isSmaller ? '135 FPS' : '35 FPS',
      f1Score: isSmaller ? '0.90' : '0.95'
    },
    notes: `Sensitivity test varying dimension to ${imageSize}px. Linked directly to baseline result for side-by-side metric comparison.`
  };

  const comparisonEdge: ResearchEdge = {
    id: `edge-whatif-${baseResultId}-${newResultNode.id}`,
    from: baseResultId,
    to: newResultNode.id,
    label: `parameter variation (${imageSize}px)`,
    suggested: false,
  };

  const metricsComparison = {
    old: { accuracy: '92.4% AP', latency: '14.2ms' },
    new: {
      accuracy: newResultNode.metrics?.accuracy || '89.6% AP',
      latency: newResultNode.metrics?.latency || '7.4ms',
      imageSize
    },
    conclusion: isSmaller
      ? `Downscaling to ${imageSize}px is the Pareto optimal configuration when real-time speed (>100 FPS) is prioritized over sub-pixel precision.`
      : `High-resolution ${imageSize}px is optimal when maximum fidelity is required and latency budget allows up to 30ms.`
  };

  return {
    newResultNode,
    comparisonEdge,
    metricsComparison
  };
}

/**
 * 8. Export entire research workspace as a clean Markdown dossier (mimics GET /api/workspace/:id/export)
 */
export async function exportWorkspace(
  nodesOrId?: any,
  edges?: ResearchEdge[],
  question?: string,
  constraints?: string[]
): Promise<string> {
  await delay(100);

  const nodes: ResearchNode[] = Array.isArray(nodesOrId) ? nodesOrId : [];
  const edgeList: ResearchEdge[] = edges || [];

  const md = `# ResearchGraph Knowledge Dossier
Generated on: ${new Date().toLocaleString()}
Status: Verified & Synthesized

---

## 1. Research Objective
**Question:** ${question || 'Exploration and benchmark comparison'}
${constraints && constraints.length > 0 ? `**Constraints:**\n${constraints.map((c) => `- ${c}`).join('\n')}` : ''}

---

## 2. Ingested Sources (${nodes.filter((n) => n.id.startsWith('source-') || n.created_by === 'user').length})
${nodes
  .filter((n) => n.id.startsWith('source-') || n.created_by === 'user' || !n.id.startsWith('summary-'))
  .map(
    (n) => `### [${n.type.toUpperCase()}] ${n.title}
- **Source Link:** ${n.link || 'N/A'}
- **Summary:** ${n.summary}
- **Tags:** ${n.tags.join(', ')}
${n.notes ? `- **Notes:** ${n.notes}` : ''}
`
  )
  .join('\n')}

---

## 3. AI Summaries & Trade-offs
${nodes
  .filter((n) => n.id.startsWith('summary-') || n.created_by === 'Summarizer-02')
  .map(
    (n) => `### ${n.title}
- **Summary:** ${n.summary}
- **Trade-offs:** ${n.notes || 'Cataloged by Summarizer agent.'}
`
  )
  .join('\n')}

---

## 4. Benchmark Reproductions & Verified Results
${nodes
  .filter((n) => n.type === 'result' || n.type === 'failure' || n.type === 'fix')
  .map(
    (n) => `### [${n.type.toUpperCase()}] ${n.title}
- **Outcome:** ${n.summary}
${n.metrics ? `- **Metrics:** Accuracy: ${n.metrics.accuracy || 'N/A'} | Latency: ${n.metrics.latency || 'N/A'} | Throughput: ${n.metrics.throughput || 'N/A'}` : ''}
${n.notes ? `- **Notes:** ${n.notes}` : ''}
`
  )
  .join('\n')}

---

## 5. Relationships & Citation Graph
${edgeList.map((e) => `- **${e.from}** ➔ **${e.to}** (${e.label || 'connected'}${e.suggested ? ' [Suggested]' : ' [Verified]'})`).join('\n') || 'No explicit connections recorded.'}

---
*Exported from ResearchGraph — Autonomous Visual Whiteboard*
`;

  return md;
}
