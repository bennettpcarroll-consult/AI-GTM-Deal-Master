import { Repeat } from 'lucide-react';
import { PrimaryCta } from '@/components/home/resume-link';
import { publicAsset } from '@/lib/logos';
import { SCENE_BACKDROPS } from '@/lib/room-stages';
import { spotArt, stampArt } from '@/lib/art';

const PILLARS = [
  { step: '01', name: 'Deal Inspector', focus: 'Expose unverified pain and size real volume.' },
  { step: '02', name: 'Value Challenger', focus: 'Displace named rivals on technical criteria.' },
  { step: '03', name: 'Consumption Architect', focus: 'Structure Year 1 commits and 3-year ramps.' },
  { step: '04', name: 'Enterprise AI Closer', focus: 'Clear risk, finance, and legal vetoes.' }
] as const;

export function MasteryArc() {
  return (
    <section id="mastery" className="scroll-mt-16 border-t border-hairline bg-paper">
      <div className="mx-auto flex w-full max-w-architect flex-col gap-8 px-4 py-12 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-2">
          <p className="t-eyebrow text-slate">Daily craft gym</p>
          <h2 className="t-title text-ink">Four tiers from first discovery to closed workload.</h2>
        </div>

        {/* 4-Pillar Mastery Rail: a syllabus set in rules, not boxes (2026-12-21, Concept B) */}
        <ol className="cascade grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar, idx) => (
            <li
              key={pillar.step}
              className="flex flex-col justify-start gap-3 border-t-2 border-ink pt-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="t-eyebrow tabular-nums text-slate">{pillar.step}</span>
                {idx === 0 && (
                  <span className="rounded-full bg-forest-soft px-3 py-0.5 t-eyebrow text-forest-ink">
                    Start here
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1">
                <span className="t-body font-medium text-ink">{pillar.name}</span>
                <span className="t-meta text-slate">{pillar.focus}</span>
              </div>
            </li>
          ))}
        </ol>

        {/* Deal Desk Verdict + Spaced-Repetition Cadence */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-card border border-hairline bg-paper p-5 lg:p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="t-eyebrow text-slate">Deal Desk verdict</p>
              {/* The two rulings a meeting can earn, in the Deal Desk's own ink (2026-12-21, Benney's stamps) */}
              <div className="flex items-center gap-3" role="img" aria-label="Approved or Slipped">
                <img {...stampArt('approved')} alt="" loading="lazy" className="desk-stamp-art" />
                <img {...stampArt('slipped')} alt="" loading="lazy" className="desk-stamp-art" />
              </div>
            </div>
            <p className="max-w-column t-body text-charcoal">
              Every meeting ends with a Deal Desk ruling grounded in pinned buyer quotes—never a quiz score.
            </p>
            <div className="flex flex-wrap items-center gap-2 border-t border-hairline pt-3">
              <span className="rounded-full border border-profit/40 bg-profit-soft px-3 py-1 t-meta font-medium text-profit-ink">
                Metrics · Proven
              </span>
              <span className="rounded-full border border-profit/40 bg-profit-soft px-3 py-1 t-meta font-medium text-profit-ink">
                Decision criteria · Proven
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-card border border-hairline bg-paper p-5 lg:p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-3 t-eyebrow text-slate">
                <img {...spotArt('cadence-ledger')} alt="" aria-hidden="true" loading="lazy" className="h-12 w-16 shrink-0 object-contain" />
                Spaced repetition
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-caution/50 bg-caution-soft px-3 py-0.5 t-eyebrow tabular-nums text-caution-ink">
                <Repeat className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                3 reps due
              </span>
            </div>
            <p className="max-w-column t-body text-charcoal">
              Missed objections return on a spaced cadence in Sharpen until you hold the room on the first try.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 t-meta tabular-nums text-slate">
              <span>Day 1 · Missed objection</span>
              <span>Day 3 · Re-test</span>
              <span className="font-medium text-profit-ink">Day 7 · Proven</span>
            </div>
          </div>
        </div>

        {/* Closing band: the glass corridor outside the boardroom, where every meeting starts (2026-12-21) */}
        <div data-closing-band="" className="relative isolate flex flex-col items-center gap-4 overflow-hidden rounded-card border border-hairline px-6 py-12 text-center lg:py-16">
          <img
            src={publicAsset(SCENE_BACKDROPS.huddle.mobile)}
            srcSet={`${publicAsset(SCENE_BACKDROPS.huddle.mobile)} 960w, ${publicAsset(SCENE_BACKDROPS.huddle.desktop)} 1920w`}
            sizes="(min-width: 1024px) 72rem, 100vw"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 -z-10 h-full w-full object-cover opacity-50"
          />
          <div aria-hidden="true" className="scene-veil-radial absolute inset-0 -z-10" />
          <p className="t-title text-ink">Step into your first buying committee.</p>
          <PrimaryCta className="btn-primary sm:w-auto sm:px-8" start="Start your first deal" arrow />
        </div>
      </div>
    </section>
  );
}
