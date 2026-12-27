import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ClipboardCheck, Copy, Download, FileCode2, Printer, X } from 'lucide-react';
import type { AdaptiveTone, DiagnosticBranch, DiagnosticSession } from '../types';
import {
  buildRepairCardData,
  formatRepairCardFilename,
  formatRepairCardHtml,
  formatRepairCardMarkdown,
} from '../utils/exportRepairCard';
import {
  buildDiagnosticReportPayload,
  formatDiagnosticReportFilename,
} from '../utils/heatmap';

interface StudyRepairCardProps {
  session: DiagnosticSession;
  branch: DiagnosticBranch;
  tone: AdaptiveTone;
  onNotify?: (message: string) => void;
}

function triggerBlobDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function StudyRepairCard({ session, branch, tone, onNotify }: StudyRepairCardProps) {
  const [copied, setCopied] = useState(false);
  const [downloadedJson, setDownloadedJson] = useState(false);
  const [downloadedHtml, setDownloadedHtml] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const card = buildRepairCardData(session, branch);
  const markdown = formatRepairCardMarkdown(card);

  useEffect(() => {
    if (!showPrintModal) return;
    document.body.classList.add('has-print-card');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowPrintModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('has-print-card');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showPrintModal]);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(markdown);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = markdown;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore fallback failure
      }
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onNotify?.('Copied revision note!');
    setTimeout(() => setCopied(false), 2200);
  };

  const handleOpenPrintPreview = () => {
    setShowPrintModal(true);
  };

  const handleNativePrint = () => {
    try {
      window.print();
    } catch {
      onNotify?.('Browser blocked print dialog — use "Save Printable Card (.html)" instead.');
    }
  };

  const handleDownloadPrintableHtml = () => {
    const filename = formatRepairCardFilename(card.title);
    triggerBlobDownload(
      formatRepairCardHtml(card),
      filename,
      'text/html;charset=utf-8',
    );
    setDownloadedHtml(true);
    onNotify?.(`Saved printable card (${filename})!`);
    setTimeout(() => setDownloadedHtml(false), 2200);
  };

  const handleDownloadJson = () => {
    const payload = buildDiagnosticReportPayload(session, branch, tone);
    const filename = formatDiagnosticReportFilename(payload.subject, payload.ruleId);
    triggerBlobDownload(
      JSON.stringify(payload, null, 2),
      filename,
      'application/json',
    );

    setDownloadedJson(true);
    onNotify?.(`Downloaded ${filename}!`);
    setTimeout(() => setDownloadedJson(false), 2200);
  };

  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/45 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-indigo-950">
            Study Repair Card
          </p>
          <p className="text-[11px] text-slate-600">
            Save your broken prerequisite, 1-sentence rule, and transfer question.
          </p>
        </div>
      </div>

      <div className="mt-3 space-y-2 rounded-lg border border-white/80 bg-white p-3 text-xs leading-relaxed text-slate-800">
        <p>
          <strong className="font-semibold text-slate-950">Rule:</strong>{' '}
          {card.oneSentenceRule}
        </p>
        <p className="text-slate-600">
          <strong className="font-semibold text-slate-800">Transfer ({card.transferContext}):</strong>{' '}
          {card.transferQuestion}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-900 focus-visible:outline-2 focus-visible:outline-indigo-700"
        >
          {copied ? (
            <>
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy Revision Note
            </>
          )}
        </button>
        <button
          type="button"
          onClick={handleOpenPrintPreview}
          className="inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-900 focus-visible:outline-2 focus-visible:outline-indigo-700"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Print / Save Repair Card
        </button>
        <button
          type="button"
          onClick={handleDownloadJson}
          className={`inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-indigo-700 ${
            downloadedJson
              ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
              : 'border-indigo-300 bg-white text-indigo-900 hover:bg-indigo-50'
          }`}
        >
          {downloadedJson ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              Downloaded!
            </>
          ) : (
            <>
              <Download className="h-3.5 w-3.5 text-indigo-700" aria-hidden="true" />
              Download Diagnostic Report (.json)
            </>
          )}
        </button>
      </div>

      {/* Portal-isolated Print / Save Preview Modal (prints ONE clean card + saves standalone HTML) */}
      {showPrintModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id="print-card-portal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="print-card-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowPrintModal(false);
            }}
          >
            <div className="print-card-dialog flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="no-print flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
                <div>
                  <h2
                    id="print-card-modal-title"
                    className="font-display text-base font-semibold text-slate-950"
                  >
                    Print / Save Study Repair Card
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Print directly or save as a standalone HTML flashcard (opens anywhere to save as PDF).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPrintModal(false)}
                  aria-label="Close repair card preview"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="print-card-scroll overflow-y-auto p-5 sm:p-6">
                <article className="print-card-sheet rounded-2xl border-2 border-indigo-900 bg-white p-6 text-slate-900 sm:p-7">
                  <div className="border-b border-slate-200 pb-4">
                    <p className="text-xs font-bold tracking-wide text-indigo-700">
                      RootCause Edu Study Repair Card · ConstructEd 2026 · {card.subject}
                    </p>
                    <h3 className="font-display mt-1.5 text-2xl font-bold text-slate-950">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Diagnostic Confidence: {card.confidenceScore}% · Verified: {card.repairedAtLabel}
                    </p>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-red-800">
                        The Broken Prerequisite
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-800">
                        {card.brokenPrerequisite}
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-900">
                        The 1-Sentence Rule
                      </p>
                      <p className="mt-1 text-sm font-semibold leading-relaxed text-emerald-950">
                        {card.oneSentenceRule}
                      </p>
                    </div>

                    {card.studentRule && (
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          My Own-Words Explanation
                        </p>
                        <p className="mt-1 text-sm italic leading-relaxed text-slate-800">
                          “{card.studentRule}”
                        </p>
                      </div>
                    )}

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-900">
                        Transfer Question ({card.transferContext})
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-800">
                        {card.transferQuestion}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[11px] text-slate-500">
                    <span>RootCause Edu · Zero-Spoiler Prerequisite Repair</span>
                    <span>ConstructEd 2026</span>
                  </div>
                </article>
              </div>

              <div className="no-print flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200 bg-slate-50/70 px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => setShowPrintModal(false)}
                  className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Close
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadPrintableHtml}
                    className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      downloadedHtml
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : 'border-indigo-300 bg-white text-indigo-900 hover:bg-indigo-50'
                    }`}
                  >
                    {downloadedHtml ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        Saved!
                      </>
                    ) : (
                      <>
                        <FileCode2 className="h-3.5 w-3.5 text-indigo-700" aria-hidden="true" />
                        Save Printable Card (.html)
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleNativePrint}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-800 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    Print Card
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
