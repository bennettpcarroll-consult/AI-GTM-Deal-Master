'use client';

import { useState } from 'react';
import { Check, Copy, Printer, ShieldCheck } from 'lucide-react';
import { play } from '@/components/sound';
import {
  ALL_SKILL_AXES,
  SKILL_AXIS_LABELS,
  type SixAxisSummary
} from '@/lib/forensics';
import type { SellerProfile } from '@/types/trophy';

/**
 * Executive Career Proof-of-Work Dossier (PR C).
 * Prints cleanly on one page via `.print-memo` and supports one-tap Markdown copy
 * with a deterministic local verification digest (`DM-XXXXXXXX`).
 */
export function ProofDossier({
  seller,
  digest,
  wonCount,
  totalClusters,
  presidentsStatus,
  sixAxis,
  acvProtectedPct,
  soundOn
}: {
  seller: SellerProfile;
  digest: string;
  wonCount: number;
  totalClusters: number;
  presidentsStatus: string;
  sixAxis: SixAxisSummary;
  acvProtectedPct: number;
  soundOn: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const buildMarkdown = () => {
    const axes = ALL_SKILL_AXES.map((a) => `- ${SKILL_AXIS_LABELS[a]}: ${sixAxis.scores[a]}%`).join('\n');
    return [
      `# Deal Master — Executive Proof-of-Work Dossier`,
      `**Seller:** ${seller.displayName} · ${seller.roleTitle}`,
      `**President's Club:** ${presidentsStatus} (${wonCount}/${totalClusters} AI stack layers closed)`,
      `**ACV Protected (Active Deal):** ${acvProtectedPct}%`,
      `**Verification Digest:** \`${digest}\``,
      ``,
      `## 6-Axis Commercial Telemetry`,
      axes
    ].join('\n');
  };

  const copyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdown());
      play('tick', soundOn);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <section
      aria-label="Proof-of-work dossier"
      className="print-memo flex flex-col gap-4 rounded-card border border-hairline bg-paper p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-profit-ink" strokeWidth={1.75} aria-hidden="true" />
          <span className="t-small font-medium text-ink">Career proof-of-work dossier</span>
          <span className="rounded-full bg-deep px-2 py-0.5 text-small font-medium tabular-nums text-slate">
            {digest}
          </span>
        </div>

        <div className="flex items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={copyMarkdown}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 text-small font-medium text-ink transition duration-quick ease-settle hover:border-rule-strong hover:bg-deep active:scale-press"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-profit-ink" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
            )}
            {copied ? 'Copied' : 'Copy MD'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 text-small font-medium text-ink transition duration-quick ease-settle hover:border-rule-strong hover:bg-deep active:scale-press"
          >
            <Printer className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
            Print PDF
          </button>
        </div>
      </div>

      {/* Print-only executive header + telemetry summary */}
      <div className="hidden flex-col gap-3 border-t border-hairline pt-4 print:flex">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <p className="t-heading font-medium text-ink">{seller.displayName}</p>
            <p className="t-small text-slate">{seller.roleTitle}</p>
          </div>
          <p className="text-small font-medium text-slate">
            {presidentsStatus} · {wonCount}/{totalClusters} stack layers
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3 border-t border-hairline pt-3">
          {ALL_SKILL_AXES.map((axis) => (
            <div key={axis} className="flex flex-col">
              <span className="text-small font-medium text-slate">{SKILL_AXIS_LABELS[axis]}</span>
              <span className="t-small font-medium tabular-nums text-ink">{sixAxis.scores[axis]}%</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
