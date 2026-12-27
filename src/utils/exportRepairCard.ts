import type { DiagnosticBranch, DiagnosticSession } from '../types';
import { getTransferMcq } from '../data/transferMcq';

export interface RepairCardData {
  subject: string;
  title: string;
  brokenPrerequisite: string;
  oneSentenceRule: string;
  transferQuestion: string;
  transferContext: string;
  studentRule: string;
  repairedAtLabel: string;
  confidenceScore: number;
}

export function buildRepairCardData(
  session: DiagnosticSession,
  branch: DiagnosticBranch,
): RepairCardData {
  const rootNode = branch.nodes.find((n) => n.role === 'root') ?? branch.nodes[0];
  const mcq = getTransferMcq(session.subject, rootNode.title, session.problem);
  const transferQuestion = session.transferProblem?.question ?? mcq.question;
  const transferContext = session.transferProblem?.title ?? mcq.title;
  const oneSentenceRule =
    mcq.oneSentenceRule || rootNode.summary || `Apply "${rootNode.title}" carefully before computing the final answer.`;

  const repairedDate = session.repairedAt ? new Date(session.repairedAt) : new Date();
  const repairedAtLabel = repairedDate.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return {
    subject: session.subject,
    title: rootNode.title,
    brokenPrerequisite: branch.diagnosisSummary,
    oneSentenceRule,
    transferQuestion,
    transferContext,
    studentRule: session.lastFeynmanText?.trim() || '',
    repairedAtLabel,
    confidenceScore: branch.confidenceScore,
  };
}

export function formatRepairCardMarkdown(card: RepairCardData): string {
  const lines = [
    `# RootCause Edu Study Repair Card — ${card.title}`,
    `**Subject:** ${card.subject} · **Diagnostic Confidence:** ${card.confidenceScore}% · **Verified:** ${card.repairedAtLabel}`,
    '',
    `## The Broken Prerequisite`,
    card.brokenPrerequisite,
    '',
    `## The 1-Sentence Rule`,
    card.oneSentenceRule,
  ];

  if (card.studentRule) {
    lines.push('', `## My Own-Words Explanation`, `> ${card.studentRule}`);
  }

  lines.push(
    '',
    `## The Transfer Question (${card.transferContext})`,
    card.transferQuestion,
    '',
    `---`,
    `_Generated locally by RootCause Edu · ConstructEd 2026 (Zero-Spoiler Prerequisite Repair)_`,
  );

  return lines.join('\n');
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatRepairCardFilename(title: string): string {
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'concept';
  return `rootcause-edu-repair-card-${slug}.html`;
}

export function formatRepairCardHtml(card: RepairCardData): string {
  const studentBlock = card.studentRule
    ? `<section class="block">
        <h2>My Own-Words Explanation</h2>
        <p class="quote">&ldquo;${escapeHtml(card.studentRule)}&rdquo;</p>
      </section>`
    : '';

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>RootCause Edu Repair Card — ${escapeHtml(card.title)}</title>
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        padding: 32px 16px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: #f8fafc;
        color: #0f172a;
      }
      .card {
        max-width: 720px;
        margin: 0 auto;
        background: #ffffff;
        border: 2px solid #312e81;
        border-radius: 16px;
        padding: 32px;
      }
      .eyebrow {
        margin: 0;
        font-size: 12px;
        font-weight: 700;
        color: #4338ca;
        letter-spacing: 0.02em;
      }
      h1 {
        margin: 6px 0 0;
        font-size: 26px;
        line-height: 1.25;
        color: #0f172a;
      }
      .meta {
        margin: 6px 0 0;
        font-size: 12px;
        color: #64748b;
      }
      header {
        border-bottom: 1px solid #cbd5e1;
        padding-bottom: 16px;
        margin-bottom: 20px;
      }
      .block {
        margin-bottom: 18px;
      }
      h2 {
        margin: 0 0 6px;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: #334155;
      }
      .danger { color: #991b1b; }
      .rule-box {
        padding: 14px 16px;
        background: #ecfdf5;
        border: 1px solid #a7f3d0;
        border-radius: 10px;
      }
      .rule-box h2 { color: #065f46; }
      .rule-box p {
        margin: 0;
        font-size: 15px;
        font-weight: 600;
        line-height: 1.5;
        color: #064e3b;
      }
      .transfer-box {
        padding: 14px 16px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
      }
      .transfer-box h2 { color: #312e81; }
      p {
        margin: 0;
        font-size: 14px;
        line-height: 1.55;
      }
      .quote { font-style: italic; color: #1e293b; }
      .actions {
        max-width: 720px;
        margin: 16px auto 0;
        text-align: center;
      }
      button {
        padding: 10px 20px;
        font-size: 13px;
        font-weight: 600;
        color: #ffffff;
        background: #3730a3;
        border: none;
        border-radius: 8px;
        cursor: pointer;
      }
      button:hover { background: #312e81; }
      footer {
        margin-top: 20px;
        padding-top: 12px;
        border-top: 1px solid #e2e8f0;
        font-size: 11px;
        color: #64748b;
        display: flex;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      @media print {
        body { background: #ffffff; padding: 0; }
        .actions { display: none; }
        .card { border-width: 1.5px; }
      }
    </style>
  </head>
  <body>
    <article class="card">
      <header>
        <p class="eyebrow">RootCause Edu Study Repair Card &middot; ConstructEd 2026 &middot; ${escapeHtml(card.subject)}</p>
        <h1>${escapeHtml(card.title)}</h1>
        <p class="meta">Diagnostic Confidence: ${card.confidenceScore}% &middot; Verified: ${escapeHtml(card.repairedAtLabel)}</p>
      </header>
      <section class="block">
        <h2 class="danger">The Broken Prerequisite</h2>
        <p>${escapeHtml(card.brokenPrerequisite)}</p>
      </section>
      <section class="block rule-box">
        <h2>The 1-Sentence Rule</h2>
        <p>${escapeHtml(card.oneSentenceRule)}</p>
      </section>
      ${studentBlock}
      <section class="block transfer-box">
        <h2>Transfer Question (${escapeHtml(card.transferContext)})</h2>
        <p>${escapeHtml(card.transferQuestion)}</p>
      </section>
      <footer>
        <span>RootCause Edu &middot; Zero-Spoiler Prerequisite Repair</span>
        <span>ConstructEd 2026</span>
      </footer>
    </article>
    <div class="actions">
      <button type="button" onclick="window.print()">Print / Save as PDF</button>
    </div>
  </body>
</html>`;
}

