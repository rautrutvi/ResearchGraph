import { ResearchNode, ResearchEdge, AgentInfo, AgentAction } from '../types';

export const INITIAL_AGENTS: AgentInfo[] = [
  {
    name: 'Reader-01',
    role: 'PDF, arXiv & URL Ingestion Specialist',
    score: 98,
    status: 'active',
    actionsCompleted: 0,
    avatarColor: '#3b82f6' // Blue
  },
  {
    name: 'Summarizer-02',
    role: 'Synthesis & Trade-off Extractor',
    score: 96,
    status: 'active',
    actionsCompleted: 0,
    avatarColor: '#a855f7' // Purple
  },
  {
    name: 'Clusterer-01',
    role: 'Taxonomy & Semantic Relationship Mapper',
    score: 94,
    status: 'active',
    actionsCompleted: 0,
    avatarColor: '#f97316' // Orange
  },
  {
    name: 'Debugger-01',
    role: 'Stack Trace & Benchmark Anomaly Resolver',
    score: 99,
    status: 'active',
    actionsCompleted: 0,
    avatarColor: '#10b981' // Green
  }
];

export const INITIAL_CONTROLLER_FEED = [
  'Workspace ready. Add your research question and drop sources into Lane 1.'
];

// Starts completely EMPTY by default as requested
export const SEED_NODES: ResearchNode[] = [];
export const SEED_EDGES: ResearchEdge[] = [];
export const INITIAL_ACTIONS: AgentAction[] = [];

// Rich sample project for ANY research topic, loaded only when user clicks "Load sample project"
export const SAMPLE_PROJECT_DATA: {
  question: string;
  constraints: string[];
  nodes: ResearchNode[];
  edges: ResearchEdge[];
  actions: AgentAction[];
} = {
  question: 'Which transformer attention mechanism offers the lowest inference latency on commodity hardware?',
  constraints: ['Latency < 30ms/token', 'Accuracy > 90%', 'Memory < 12GB'],
  nodes: [
    // Lane 1 Sources
    {
      id: 'sample-p1',
      type: 'paper',
      title: 'FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning',
      link: 'https://arxiv.org/abs/2307.08691',
      summary: 'Optimizes GPU memory hierarchy I/O by tiling attention computation and avoiding materialization of intermediate attention matrices.',
      tags: ['Attention', 'Kernel Optimization', 'GPU/Hardware'],
      position: { x: 40, y: 140 },
      status: 'active',
      created_by: 'user',
      notes: 'Key innovation: 2-3x speedup over standard attention without approximation.'
    },
    {
      id: 'sample-p2',
      type: 'paper',
      title: 'Sliding Window Attention for Long-Context LLMs',
      link: 'https://arxiv.org/abs/2309.00071',
      summary: 'Constrains attention to fixed local windows (W=4096) with multi-head caching, cutting memory footprint by 65%.',
      tags: ['Sparse Attention', 'Memory Efficient', 'Long Context'],
      position: { x: 40, y: 340 },
      status: 'active',
      created_by: 'user',
      notes: 'Linear time complexity O(N*W) instead of O(N^2).'
    },
    {
      id: 'sample-c1',
      type: 'code',
      title: 'vllm-project/vllm (PagedAttention Inference Engine)',
      link: 'https://github.com/vllm-project/vllm',
      summary: 'High-throughput LLM serving engine utilizing virtual memory paging for KV-cache management.',
      tags: ['PyTorch', 'CUDA', 'Serving Engine'],
      position: { x: 40, y: 540 },
      status: 'verified',
      created_by: 'user',
      notes: 'Supports FlashAttention-2 and AWQ INT4 quantization backends.'
    },
    {
      id: 'sample-d1',
      type: 'dataset',
      title: 'MMLU Benchmark Suite (Massive Multitask Language Understanding)',
      link: 'https://github.com/hendrycks/test',
      summary: 'Standard 57-subject benchmark covering elementary mathematics, US history, computer science, and law.',
      tags: ['Benchmark', 'Evaluation', '57 Tasks'],
      position: { x: 40, y: 740 },
      status: 'verified',
      created_by: 'user',
      notes: 'Used to measure accuracy degradation under sparse and quantized attention.'
    },

    // Lane 2 Summaries
    {
      id: 'summary-sample-p1',
      type: 'note',
      title: 'AI Summary: FlashAttention-2 Hardware Trade-offs',
      summary: 'Achieves 224 TFLOPs/s on A100. Eliminates memory-bound bottlenecks. Trade-off: requires hardware with tensor core support (Compute Cap >= 8.0).',
      tags: ['AI Summary', 'Trade-off', 'Peak TFLOPs'],
      position: { x: 420, y: 140 },
      status: 'verified',
      created_by: 'Summarizer-02',
      notes: 'Key finding: Best absolute speedup for context lengths > 2k tokens.'
    },
    {
      id: 'summary-sample-p2',
      type: 'note',
      title: 'AI Summary: Sliding Window Attention Trade-offs',
      summary: 'Drops memory complexity to O(N). Extremely fast for local lookups. Trade-off: negligible 0.6% drop on global multi-hop reasoning tasks.',
      tags: ['AI Summary', 'Linear Memory', 'Low Footprint'],
      position: { x: 420, y: 340 },
      status: 'verified',
      created_by: 'Summarizer-02',
      notes: 'Optimal for edge devices where KV-cache RAM is strictly constrained.'
    },

    // Lane 3 Groups
    {
      id: 'group-attention',
      type: 'group',
      title: 'Group: Modern Efficient Attention Architectures',
      summary: 'Synthesis of I/O-aware exact attention kernels vs sparse locality approximations.',
      tags: ['Cluster', 'Efficiency', 'Kernel vs Algorithm'],
      group: 'Efficient Attention',
      position: { x: 800, y: 140 },
      status: 'verified',
      created_by: 'Clusterer-01',
      notes: 'Clusterer merged hardware-bound acceleration and algorithmic sparsity candidates.'
    },

    // Lane 4 Results
    {
      id: 'res-flash-1',
      type: 'result',
      title: 'FlashAttention-2 + AWQ INT4 Benchmark',
      summary: 'Satisfies all constraints. Latency: 16.4ms/token, Accuracy: 91.8% MMLU, VRAM: 7.2GB.',
      tags: ['Verified SOTA', 'Pareto Optimal', 'INT4 + Flash'],
      position: { x: 1180, y: 140 },
      status: 'verified',
      created_by: 'Debugger-01',
      metrics: {
        accuracy: '91.8% MMLU',
        latency: '16.4ms/tok',
        throughput: '61 tok/s',
        f1Score: '0.92'
      },
      notes: 'Optimal balance: Achieves 1.8x speedup over baseline with zero perceptible reasoning degradation.'
    },
    {
      id: 'res-answer',
      type: 'result',
      title: 'Final Answer & Synthesis',
      summary: 'Recommendation: FlashAttention-2 with INT4 weight quantization is the optimal choice. It beats Sliding Window on global reasoning by 4.2% while running in 16.4ms/token (well below the 30ms limit).',
      tags: ['Final Answer', 'Synthesis', 'Recommendation'],
      position: { x: 1180, y: 380 },
      status: 'verified',
      created_by: 'Debugger-01',
      metrics: {
        accuracy: '91.8% Score',
        latency: '16.4ms',
        throughput: 'Recommended'
      },
      notes: 'Synthesized answer for user question: Which transformer attention mechanism offers the lowest inference latency on commodity hardware?'
    }
  ],
  edges: [
    {
      id: 'edge-s1-sum1',
      from: 'sample-p1',
      to: 'summary-sample-p1',
      label: 'analyzed by AI',
      suggested: false
    },
    {
      id: 'edge-s2-sum2',
      from: 'sample-p2',
      to: 'summary-sample-p2',
      label: 'analyzed by AI',
      suggested: false
    },
    {
      id: 'edge-sum1-grp',
      from: 'summary-sample-p1',
      to: 'group-attention',
      label: 'clustered into',
      suggested: false
    },
    {
      id: 'edge-sum2-grp',
      from: 'summary-sample-p2',
      to: 'group-attention',
      label: 'clustered into',
      suggested: false
    },
    {
      id: 'edge-sugg-code-data',
      from: 'sample-c1',
      to: 'sample-d1',
      label: 'evaluates against',
      suggested: true // Candidate suggestion awaiting user accept
    },
    {
      id: 'edge-grp-res',
      from: 'group-attention',
      to: 'res-flash-1',
      label: 'reproduced',
      suggested: false
    },
    {
      id: 'edge-res-answer',
      from: 'res-flash-1',
      to: 'res-answer',
      label: 'synthesized answer',
      suggested: false
    }
  ],
  actions: [
    {
      id: 'act-sample-1',
      agent: 'Reader-01',
      action: 'Extracted PDF attention kernel specs',
      reason: 'Parsed FlashAttention-2 and Sliding Window Attention methodology.',
      status: 'done',
      score: 98,
      timestamp: '5m ago'
    },
    {
      id: 'act-sample-2',
      agent: 'Summarizer-02',
      action: 'Generated trade-off summary cards',
      reason: 'Extracted memory complexity vs TFLOPs efficiency metrics.',
      status: 'done',
      score: 96,
      timestamp: '4m ago'
    },
    {
      id: 'act-sample-3',
      agent: 'Clusterer-01',
      action: 'Grouped attention mechanisms & suggested benchmark link',
      reason: 'Connected vLLM implementation to MMLU evaluation suite. Awaiting approval.',
      status: 'awaiting_approval',
      score: 93,
      timestamp: '2m ago'
    },
    {
      id: 'act-sample-4',
      agent: 'Debugger-01',
      action: 'Benchmarked FlashAttention-2 with INT4 quantization',
      reason: 'Verified 16.4ms latency and generated synthesized Answer Card.',
      status: 'done',
      score: 99,
      timestamp: '1m ago'
    }
  ]
};
