'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, RotateCcw, Zap } from 'lucide-react';
import { SegmentedProgressBar } from '@/components/segmented-progress-bar';

const HERO_MOVES = [
  {
    key: '1',
    text: 'We can deploy our full governance suite in week one to cover every gap.',
    optimal: false,
    reply: 'That sounds like a six-month rollout before we see one workflow live.',
    hears: 'Pitching the whole platform before isolating which gap blocks production.'
  },
  {
    key: '2',
    text: 'Can we schedule a technical deep-dive with your architecture team next Tuesday?',
    optimal: false,
    reply: 'We already had two architecture calls. Tell me what changes our timeline.',
    hears: 'Asking for another meeting without tying it to a decision gate.'
  },
  {
    key: '3',
    text: 'Of those three data gaps, which one actually blocks your Q3 sign-off?',
    optimal: true,
    reply: 'Two of them really matter. The rest is nice to have.',
    hears: 'They want to know which gaps actually matter.'
  }
] as const;

export function HeroSandbox() {
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (picked !== null) return;
      const n = Number(event.key);
      if (n >= 1 && n <= HERO_MOVES.length) {
        event.preventDefault();
        setPicked(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [picked]);

  const move = picked !== null ? HERO_MOVES[picked] : null;
  const verified = Boolean(move?.optimal);

  return (
    <section
      aria-label="Live deal room preview"
      className="rounded-card border border-hairline bg-paper p-5 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-deep px-2 py-0.5 t-chip font-semibold text-ink">
            <Zap className="h-3 w-3" aria-hidden="true" />
            Hold the deal
          </span>
          <span className="t-chip text-slate">Grace · Head of Data Engineering</span>
        </div>
        <div className="flex items-center gap-2">
          <SegmentedProgressBar total={5} completed={verified ? 4 : 3} variant="green" className="w-24" />
          <span className="t-chip tabular-nums text-slate">{verified ? '4 of 5' : '3 of 5'}</span>
        </div>
      </div>

      <p className="t-body font-medium text-ink">
        “We have three data-lineage gaps in KYC/AML. Until those are clean, Risk won’t sign off.”
      </p>

      {!move ? (
        <div className="mt-4 flex flex-col gap-2">
          <p className="t-label text-slate">Your move · Keys 1–3</p>
          {HERO_MOVES.map((m, idx) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setPicked(idx)}
              className="flex items-center gap-3 rounded-panel border border-hairline bg-paper px-3 py-2 text-left transition hover:border-ink hover:bg-deep/50"
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-sm border border-rule-strong t-chip font-bold text-slate">
                {m.key}
              </span>
              <span className="t-small text-ink">{m.text}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3 rounded-panel border border-hairline bg-deep/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 t-chip font-bold ${verified ? 'text-profit-ink' : 'text-leak-ink'}`}>
              {verified && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
              {verified ? 'Decision process · Verified' : 'Guarded · Pulled back'}
            </span>
            <button
              type="button"
              onClick={() => setPicked(null)}
              className="inline-flex items-center gap-1 t-chip font-semibold text-slate hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Replay Move
            </button>
          </div>
          <p className="t-small font-semibold text-ink">“{move.reply}”</p>
          <p className="t-chip text-slate">Buyer hears: “{move.hears}”</p>
          {verified && (
            <div className="pt-1">
              <Link
                href="/path"
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-ink px-4 py-2 t-small font-semibold text-white transition hover:bg-charcoal"
              >
                Continue into Full Drill 1
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
