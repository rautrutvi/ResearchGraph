import { ResearchNode, ResearchEdge, AgentInfo, AgentAction } from '../types';

export const INITIAL_AGENTS: AgentInfo[] = [
  {
    name: 'Reader-01',
    role: 'PDF & arXiv ingestion specialist',
    score: 96,
    status: 'active',
    actionsCompleted: 14,
    avatarColor: '#38bdf8'
  },
  {
    name: 'Summarizer-02',
    role: 'Synthesis & core contribution extractor',
    score: 94,
    status: 'active',
    actionsCompleted: 12,
    avatarColor: '#a855f7'
  },
  {
    name: 'Clusterer-01',
    role: 'Taxonomy & semantic graph relations',
    score: 91,
    status: 'active',
    actionsCompleted: 9,
    avatarColor: '#34d399'
  },
  {
    name: 'Debugger-01',
    role: 'Stack trace & CUDA/CPU anomaly resolver',
    score: 98,
    status: 'active',
    actionsCompleted: 7,
    avatarColor: '#fbbf24'
  },
  {
    name: 'Agent-3 (Legacy)',
    role: 'Keyword tagger (uncalibrated)',
    score: 64,
    status: 'retired',
    actionsCompleted: 5,
    avatarColor: '#94a3b8'
  }
];

export const INITIAL_CONTROLLER_FEED = [
  'Controller initialized agent pool (4 active, 1 retired).',
  'Controller retired Agent-3 (low confidence score 64%), spawned Debugger-01.',
  'Auto-memory checkpoint saved: 7 entities loaded into graph cache.'
];

export const SEED_NODES: ResearchNode[] = [
  {
    id: 'node-q1',
    type: 'question',
    title: 'Research Question: Which approach is fastest on a laptop CPU?',
    link: '',
    summary: 'Evaluating real-time face detection architectures for battery/thermal-constrained x86/ARM laptop CPUs without discrete GPUs.',
    tags: ['Core Objective', 'Benchmark', 'Latency', 'CPU'],
    position: { x: 450, y: 40 },
    status: 'active',
    created_by: 'user',
    notes: 'Primary benchmark criteria: < 25ms per frame latency (>= 40 FPS) on an Intel i7 / Apple Silicon CPU with at least 88% AP on WiderFace hard subset.'
  },
  {
    id: 'node-p1',
    type: 'paper',
    title: 'YOLO-Face: Real-Time Face Detection in Complex Scenes',
    link: 'https://arxiv.org/abs/2005.08638',
    summary: 'Pending extraction. Waiting for Reader and Summarizer agents...',
    tags: ['YOLO', 'Anchor-Based', 'Real-time'],
    position: { x: 100, y: 190 },
    status: 'active',
    created_by: 'user',
    notes: 'Uses modified anchor boxes and darknet backbone tailored for face aspect ratios. Good accuracy but potentially heavy on mobile CPU.'
  },
  {
    id: 'node-p2',
    type: 'paper',
    title: 'BlazeFace: Sub-millisecond Neural Face Detection on Mobile GPUs',
    link: 'https://arxiv.org/abs/1907.05047',
    summary: 'Pending extraction. Waiting for Reader and Summarizer agents...',
    tags: ['Lightweight', 'MobileNet', 'Sub-millisecond'],
    position: { x: 480, y: 190 },
    status: 'active',
    created_by: 'user',
    notes: 'Google Research architecture designed for mobile camera pipelines. Replaces 3x3 depthwise convs with 5x5 for larger receptive field.'
  },
  {
    id: 'node-p3',
    type: 'paper',
    title: 'RetinaFace: Single-shot Multi-level Face Localisation',
    link: 'https://arxiv.org/abs/1905.00641',
    summary: 'Pending extraction. Waiting for Reader and Summarizer agents...',
    tags: ['ResNet', 'Feature-Pyramid', 'Keypoints', 'SOTA'],
    position: { x: 860, y: 190 },
    status: 'active',
    created_by: 'user',
    notes: 'State-of-the-art multi-task loss (face classification, box regression, 5 facial landmarks). High AP but computationally expensive.'
  },
  {
    id: 'node-d1',
    type: 'dataset',
    title: 'WIDER FACE Benchmark (32,203 images, 393,703 faces)',
    link: 'http://shuoyang1213.me/WIDERFACE/',
    summary: 'Standard gold-standard dataset for face detection with wide variations in scale, pose, occlusion, and lighting.',
    tags: ['Benchmark', 'Validation', 'Hard Subset'],
    position: { x: 100, y: 440 },
    status: 'verified',
    created_by: 'user',
    notes: 'Split into Easy (92% target), Medium (89%), Hard (81%). Memory footprint of raw set is 3.5GB.'
  },
  {
    id: 'node-c1',
    type: 'code',
    title: 'yolo-face-v2-pytorch (PyTorch Implementation & Weights)',
    link: 'https://github.com/derronqi/yolov7-face',
    summary: 'Pretrained ONNX and PyTorch checkpoints, includes evaluation script on WiderFace with post-processing NMS.',
    tags: ['PyTorch', 'ONNX', 'Inference Code'],
    position: { x: 480, y: 440 },
    status: 'verified',
    created_by: 'user',
    notes: 'Includes benchmark runner script `test_widerface.py`. Supports FP32, FP16 and INT8 runtime through OpenVINO/ONNXRuntime.'
  },
  {
    id: 'node-n1',
    type: 'note',
    title: 'Constraint: Laptop CPU inference latency must be < 25ms',
    link: '',
    summary: 'Target client hardware: 8-core CPU, memory limit 4GB, thermal envelope 28W. Quantization and pruning preferred.',
    tags: ['Latency Spec', 'Edge AI', 'Optimization'],
    position: { x: 860, y: 440 },
    status: 'active',
    created_by: 'user',
    notes: 'Any solution requiring GPU CUDA kernels must provide fallback ONNX / OpenVINO INT8 CPU execution graph.'
  }
];

export const SEED_EDGES: ResearchEdge[] = [
  {
    id: 'edge-q-p1',
    from: 'node-q1',
    to: 'node-p1',
    label: 'candidate architecture',
    suggested: false
  },
  {
    id: 'edge-q-p2',
    from: 'node-q1',
    to: 'node-p2',
    label: 'candidate architecture',
    suggested: false
  },
  {
    id: 'edge-q-p3',
    from: 'node-q1',
    to: 'node-p3',
    label: 'candidate architecture',
    suggested: false
  },
  {
    id: 'edge-c1-d1',
    from: 'node-c1',
    to: 'node-d1',
    label: 'evaluates on',
    suggested: false
  },
  {
    id: 'edge-sugg-p2-d1',
    from: 'node-p2',
    to: 'node-d1',
    label: 'AI Proposal: candidate benchmark',
    suggested: true
  }
];

export const INITIAL_ACTIONS: AgentAction[] = [
  {
    id: 'act-001',
    agent: 'Controller',
    action: 'Workspace scan initialized',
    reason: 'Detected 7 unclustered source nodes regarding face detection.',
    status: 'done',
    score: 95,
    timestamp: '2 mins ago'
  },
  {
    id: 'act-002',
    agent: 'Reader-01',
    action: 'Parsed WIDER FACE benchmark specifications',
    reason: 'Verified validation protocol and bounding box evaluation metric (mAP @ IoU 0.5:0.95).',
    status: 'done',
    score: 98,
    timestamp: '1 min ago',
    targetNodeId: 'node-d1'
  }
];
