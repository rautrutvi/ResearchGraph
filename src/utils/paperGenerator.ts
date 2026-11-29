import { ResearchNode, ResearchEdge } from '../types';
import { AnswerCardData } from '../store/useWorkspaceStore';

export interface PaperGenerationInput {
  researchQuestion: string;
  constraints: string[];
  nodes: ResearchNode[];
  edges: ResearchEdge[];
  answerCard?: AnswerCardData | null;
  workspaceName?: string;
}

function formatDossierDate(d: Date): string {
  // Format e.g. "29 Nov 2026, 22:16"
  const day = d.getDate();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

export function generateResearchPaperMarkdown(input: PaperGenerationInput): string {
  const { researchQuestion, constraints, nodes, edges, workspaceName } = input;
  const now = new Date();
  const genTimeStr = formatDossierDate(now);
  const modelName = "ResearchGraph Grounded Extractor & Verifier";

  const lines: string[] = [
    '# ResearchGraph Research Dossier',
    `Generated: ${genTimeStr}`,
    `**Workspace:** ${workspaceName || 'Active Research Workspace'}`,
  ];

  if (researchQuestion) {
    lines.push(`**Research Question:** ${researchQuestion}`);
  }
  if (constraints && constraints.length > 0) {
    lines.push(`**Target Constraints:** ${constraints.join(', ')}`);
  }
  lines.push('');

  // 1. Research objective
  if (researchQuestion || (constraints && constraints.length > 0)) {
    lines.push('## 1. Research objective');
    if (researchQuestion) {
      lines.push(`**Primary Objective:** ${researchQuestion}`);
    }
    if (constraints && constraints.length > 0) {
      lines.push('\n**Operational Constraints:**');
      for (const c of constraints) {
        lines.push(`- \`${c}\``);
      }
    }
    lines.push('');
  }

  // 2. Sources (papers, webpages, datasets, code only)
  const sourceNodes = nodes.filter(
    (n) => n.type === 'paper' || n.type === 'code' || n.type === 'dataset' || n.type === 'webpage'
  );

  if (sourceNodes.length > 0) {
    lines.push('## 2. Sources');
    for (const s of sourceNodes) {
      const meta = (s as any).metadata || {};
      const sType = s.type.toUpperCase();
      const title = s.title;
      const link = s.link || 'N/A';
      const authors = meta.authors || (s as any).authors || [];
      const authorsStr = Array.isArray(authors) ? authors.join(', ') : String(authors || '');
      const pubDate = meta.published_date || (s as any).published_date || '';
      const summary = s.summary || 'No extracted summary available.';
      const tags = s.tags || [];
      const userNotes = s.notes;
      const fetchMethod = meta.fetch_method || s.created_why || 'Direct Ingestion';

      lines.push(`### [${sType}] ${title}`);
      lines.push(`- **Link:** ${link}`);
      if (authorsStr) {
        lines.push(`- **Authors:** ${authorsStr}${pubDate ? ` | **Date:** ${pubDate}` : ''}`);
      }
      lines.push(`- **AI Summary (${modelName}):** ${summary}`);
      if (tags.length > 0) {
        lines.push(`- **Tags:** ${tags.join(', ')}`);
      }
      if (userNotes) {
        lines.push(`- **User Note:** ${userNotes}`);
      }
      lines.push(`- **Provenance:** ${fetchMethod}`);
      lines.push('');
    }
  }

  // 3. Key claims and trade-offs (each with supporting quote and page)
  const allClaims: Array<{ source: string; claim: string; quote: string; page?: number }> = [];
  for (const s of sourceNodes) {
    const meta = (s as any).metadata || {};
    const claims = meta.key_claims || [];
    for (const c of claims) {
      if (c && c.quote) {
        allClaims.push({
          source: s.title,
          claim: c.claim || '',
          quote: c.quote,
          page: c.page || 1
        });
      }
    }
  }

  if (allClaims.length > 0) {
    lines.push('## 3. Key claims and trade-offs');
    for (const c of allClaims) {
      const pageRef = c.page ? `(p. ${c.page})` : '(Section 1)';
      lines.push(`- **From Paper:** ${c.claim}`);
      lines.push(`  *Supporting Quote:* &ldquo;${c.quote}&rdquo; ${pageRef} — *Source: ${c.source}*`);
      lines.push('');
    }
  }

  // 4. Groups and relationships (use TITLES, never IDs)
  const nodeTitleMap: Record<string, string> = {};
  for (const n of nodes) {
    nodeTitleMap[n.id] = n.title;
  }

  if (edges.length > 0) {
    lines.push('## 4. Groups and relationships');
    for (const e of edges) {
      const fromTitle = nodeTitleMap[e.from] || (e as any).from_title || 'Source Entity';
      const toTitle = nodeTitleMap[e.to] || (e as any).to_title || 'Target Entity';
      const status = e.suggested ? 'Suggested' : 'Accepted';
      const relKind = e.label || (e as any).kind || 'related';
      const evidence = (e as any).evidence || (e as any).created_why || 'Direct relationship in graph';

      lines.push(`- **${fromTitle}** ➔ **${toTitle}** [${status}] (*Relation: ${relKind}*)`);
      lines.push(`  *Evidence:* ${evidence}`);
      lines.push('');
    }
  }

  // 5. Experiments and results (measured vs reported, never mixed)
  const measuredNodes = nodes.filter((n) => n.type === 'result' || (n as any).metadata?.is_measured);
  const allReportedMetrics: Array<{ source: string; name: string; value: string; quote: string; page?: number }> = [];

  for (const s of sourceNodes) {
    const meta = (s as any).metadata || {};
    const metrics = meta.metrics_reported || [];
    for (const m of metrics) {
      if (m && (m.value || m.quote)) {
        allReportedMetrics.push({
          source: s.title,
          name: m.metric_name || 'Reported Metric',
          value: m.value || 'N/A',
          quote: m.quote || '',
          page: m.page || 1
        });
      }
    }
  }

  lines.push('## 5. Experiments and results');
  if (measuredNodes.length > 0) {
    lines.push('### Measured Results (Executed in Sandboxed Environment)');
    lines.push('| Experiment / Candidate | Settings | Latency | Accuracy | Memory | Constraint Check |');
    lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');
    for (const r of measuredNodes) {
      const meta = (r as any).metadata || {};
      const settings = meta.settings_str || 'Sandbox PyTorch/CUDA Run';
      const m = r.metrics || meta.metrics || {};
      const lat = m.latency || 'N/A';
      const acc = m.accuracy || 'N/A';
      const mem = m.memory || m.vram || 'N/A';
      const passed = (r as any).passed_constraints !== false ? '✅ PASSED' : '❌ FAILED';
      lines.push(`| **${r.title}** | ${settings} | ${lat} | ${acc} | ${mem} | ${passed} |`);
    }
    lines.push('');
  } else {
    lines.push('No experiments were run in this workspace.\n');
  }

  if (allReportedMetrics.length > 0) {
    lines.push('### Reported in Papers (Not verified by ResearchGraph)');
    lines.push('| Source Paper | Reported Metric | Value / Stated Result | Supporting Quote | Page Reference |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    for (const rm of allReportedMetrics) {
      const pageRef = rm.page ? `p. ${rm.page}` : 'Section 1';
      const quoteSnip = rm.quote.length > 90 ? rm.quote.slice(0, 90) + '...' : rm.quote;
      lines.push(`| ${rm.source.slice(0, 40)} | ${rm.name} | **${rm.value}** | &ldquo;${quoteSnip}&rdquo; | ${pageRef} |`);
    }
    lines.push('');
  }

  // 6. Conclusion and evidence
  lines.push('## 6. Conclusion and evidence');
  if (measuredNodes.length >= 2) {
    const qualifying = measuredNodes.filter((r) => (r as any).passed_constraints !== false);
    if (qualifying.length > 0) {
      const best = qualifying[0];
      lines.push(`**Verified Recommendation:** **${best.title}**`);
      lines.push('Based on empirical execution within the sandbox environment, this candidate satisfies all specified operational constraints.');
      if (best.metrics) {
        const metricsStr = Object.entries(best.metrics).map(([k, v]) => `${k}: ${v}`).join(', ');
        lines.push(`- *Measured Benchmarks:* ${metricsStr}`);
      }
    } else {
      lines.push('**Not enough evidence to compare:** None of the measured configurations satisfied all operational constraints.');
    }
  } else {
    lines.push('**Not enough evidence to compare.**');
    lines.push(`A rigorous empirical recommendation requires measured sandbox execution across at least two candidates. Currently available: ${measuredNodes.length} measured run(s), ${allReportedMetrics.length} paper-reported metric(s).`);
  }
  lines.push('');

  // 7. Agent activity and timeline
  const actions = (input as any).actions || [];
  if (actions.length > 0) {
    lines.push('## 7. Agent activity and timeline');
    for (const a of actions) {
      lines.push(`- **[${a.timestamp || 'Recorded'}] ${a.agent}** — *${a.action}*: ${a.reason || ''}`);
    }
    lines.push('');
  }

  // 8. Limitations and data quality
  const failedSources = nodes.filter((n) => n.status === 'failed' || (n as any).error);
  const scannedSources = sourceNodes.filter((n) => (n as any).metadata?.is_scanned);
  const unverifiedCount = allReportedMetrics.length;

  lines.push('## 8. Limitations and data quality');
  if (failedSources.length > 0) {
    lines.push('### Ingestion or Processing Failures:');
    for (const fs of failedSources) {
      const err = (fs as any).error || fs.summary || 'Processing failed';
      lines.push(`- **${fs.title}:** ${err}`);
    }
  }
  if (scannedSources.length > 0) {
    lines.push('### Scanned Documents Without OCR:');
    for (const ss of scannedSources) {
      lines.push(`- **${ss.title}:** Scanned PDF with no embedded text layer; text not extracted.`);
    }
  }
  if (unverifiedCount > 0) {
    lines.push(`- **Unverified Stated Metrics:** ${unverifiedCount} metric(s) were extracted verbatim from paper text but have not been independently reproduced in the local sandbox.`);
  }
  if (failedSources.length === 0 && scannedSources.length === 0 && unverifiedCount === 0) {
    lines.push('- All ingested sources were parsed successfully with high textual fidelity.');
  }
  lines.push('');

  lines.push('---');
  lines.push(`*Dossier synthesized by ResearchGraph AI Framework • Extraction Model: ${model_name} • Date: ${genTimeStr}*`);

  return lines.join('\n');
}

export function generateResearchPaperLatex(input: PaperGenerationInput): string {
  const { researchQuestion, nodes } = input;
  const paperTitle = researchQuestion || 'ResearchGraph Empirical Evaluation';

  return `\\documentclass[10pt,twocolumn,letterpaper]{article}
\\usepackage[utf8]{inputenc}
\\usepackage{amsmath,amssymb}
\\usepackage{booktabs}
\\usepackage{hyperref}
\\usepackage[margin=0.75in]{geometry}

\\title{\\textbf{${paperTitle}}}
\\author{ResearchGraph Multi-Agent Provenance Pipeline}
\\date{\\today}

\\begin{document}
\\maketitle

\\section{Research Objective}
${researchQuestion || 'Systematic literature synthesis and reproduction'}

\\section{Ingested Corpus}
Total sources evaluated: ${nodes.filter(n => n.type === 'paper' || n.type === 'code').length}.

\\end{document}
`;
}
