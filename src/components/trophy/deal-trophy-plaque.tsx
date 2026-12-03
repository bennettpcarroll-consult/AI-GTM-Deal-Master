'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Crown, Download, FileText, Lock, X } from 'lucide-react';
import { COLOR } from '@/lib/tokens';
import type { DealTrophy, SellerProfile } from '@/types/trophy';

export function DealTrophyPlaque({
  trophy,
  seller
}: {
  trophy: DealTrophy;
  seller: SellerProfile;
}) {
  const [playbookOpen, setPlaybookOpen] = useState(false);

  const exportTrophyCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = COLOR.ink;
    ctx.fillRect(0, 0, 1200, 630);

    ctx.strokeStyle = COLOR.profit.DEFAULT;
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 1152, 582);

    ctx.fillStyle = COLOR.profit.DEFAULT;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('DEALMASTER · VICTORY · CLOSED WON', 64, 90);

    ctx.fillStyle = COLOR.paper;
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText(`${trophy.vendorName} × ${trophy.verticalName}`, 64, 175);

    ctx.fillStyle = COLOR.slate;
    ctx.font = '24px sans-serif';
    ctx.fillText(`Engraved for ${seller.displayName} · ${seller.roleTitle}`, 64, 235);

    ctx.fillStyle = COLOR.profit.DEFAULT;
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`${trophy.signalsVerified}/${trophy.signalsTotal} SIGNALS VERIFIED`, 64, 340);

    ctx.fillStyle = COLOR.paper;
    ctx.font = '24px sans-serif';
    ctx.fillText(`Displaced: ${trophy.displacedRival}`, 64, 395);
    ctx.fillText(`Veto Holder: ${trophy.vetoHolderLabel}`, 64, 440);

    ctx.fillStyle = COLOR.slate;
    ctx.font = '18px sans-serif';
    ctx.fillText(new Date().toLocaleDateString(), 64, 550);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `dealmaster-trophy-${trophy.pathId}.png`;
    a.click();
  };

  const unlockedCount = trophy.plates.filter((p) => p.unlocked).length;

  return (
    <>
      <section
        aria-label="Deal Trophy"
        className={`rounded-card border p-6 shadow-sm ${
          trophy.isClaimed
            ? 'border-profit bg-paper'
            : 'border-hairline bg-paper'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className={`grid h-11 w-11 place-items-center rounded-tile ${
                trophy.isClaimed
                  ? 'bg-profit-soft text-profit-ink'
                  : 'bg-deep text-ink'
              }`}
            >
              {trophy.isClaimed ? (
                <Crown className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Award className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <p className="t-label text-slate">
                {trophy.isClaimed ? 'Victory · Closed Won' : `Deal Trophy · ${unlockedCount}/4 Plates`}
              </p>
              <h3 className="t-heading font-bold text-ink">
                {trophy.vendorName} × {trophy.verticalName}
              </h3>
              <p className="t-chip text-slate">
                Engraved for <span className="font-semibold text-ink">{seller.displayName}</span> ·{' '}
                <Link href="/settings" className="underline hover:text-ink">
                  Edit in Settings
                </Link>
              </p>
            </div>
          </div>

          {trophy.isClaimed && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaybookOpen(true)}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-hairline bg-paper px-4 py-2 t-small font-semibold text-ink transition hover:bg-deep"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Open Victory Playbook
              </button>
              <button
                type="button"
                onClick={exportTrophyCard}
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-ink px-4 py-2 t-small font-semibold text-white transition hover:bg-charcoal"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Export Trophy Card
              </button>
            </div>
          )}
        </div>

        <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {trophy.plates.map((plate) => (
            <li
              key={plate.pillarIndex}
              className={`rounded-panel border p-3 transition ${
                plate.unlocked
                  ? 'border-profit bg-profit-soft/50'
                  : 'border-hairline bg-deep/50 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="t-chip font-bold text-ink">{plate.label}</span>
                {plate.unlocked ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-profit-ink" aria-hidden="true" />
                ) : (
                  <Lock className="h-3.5 w-3.5 shrink-0 text-slate" aria-hidden="true" />
                )}
              </div>
              <p className="mt-1 t-chip text-slate">
                {plate.unlocked ? plate.proofSummary : plate.pillarTitle}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {playbookOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Victory Playbook"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
        >
          <div className="print-memo w-full max-w-stage rounded-card border border-hairline bg-paper p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
              <div>
                <p className="t-label text-profit-ink">Victory Playbook · Closed Won</p>
                <h3 className="t-title font-bold text-ink">
                  {trophy.vendorName} × {trophy.verticalName}
                </h3>
                <p className="t-small text-slate">
                  {seller.displayName} · {seller.roleTitle} · {trophy.signalsVerified}/{trophy.signalsTotal} Signals Verified
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPlaybookOpen(false)}
                aria-label="Close Victory Playbook"
                className="grid h-9 w-9 place-items-center rounded-full border border-hairline text-slate hover:bg-deep hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {trophy.plates.map((plate) => (
                <div key={plate.pillarIndex} className="rounded-panel border border-hairline bg-deep/40 p-3">
                  <p className="t-label text-slate">{plate.label}</p>
                  <p className="mt-1 t-small font-semibold text-ink">{plate.proofSummary}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-hairline pt-4">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-ink px-5 py-2 t-small font-semibold text-white transition hover:bg-charcoal"
              >
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
