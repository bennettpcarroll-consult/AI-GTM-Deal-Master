import { PrimaryCta } from '@/components/home/resume-link';
import { publicAsset } from '@/lib/logos';
import { SCENE_BACKDROPS } from '@/lib/room-stages';
import { spotArt, stampArt } from '@/lib/art';

// Each tier is its name and the one thing it wins (2026-12-21, Benney: "just the so what").
const PILLARS = [
  { step: '01', name: 'Deal Inspector', focus: 'Prove the pain' },
  { step: '02', name: 'Value Challenger', focus: 'Beat the rival' },
  { step: '03', name: 'Consumption Architect', focus: 'Size the commit' },
  { step: '04', name: 'Enterprise AI Closer', focus: 'Clear the veto' }
] as const;

const CADENCE = ['Day 1 · Missed', 'Day 3 · Re-test', 'Day 7 · Proven'] as const;

export function MasteryArc() {
  return (
    <section id="mastery" className="scroll-mt-16 border-t border-hairline bg-paper">
      <div className="mx-auto flex w-full max-w-architect flex-col gap-8 px-4 py-12 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-2">
          <p className="t-eyebrow text-slate">Mastery</p>
          <h2 className="t-title text-ink">Four tiers to a closed deal.</h2>
        </div>

        {/* The syllabus set in rules (2026-12-21, Concept B): a number, a name, what it wins. */}
        <ol className="cascade grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => (
            <li key={pillar.step} className="flex flex-col gap-1 border-t-2 border-ink pt-4">
              <span className="t-eyebrow tabular-nums text-slate">{pillar.step}</span>
              <span className="t-body font-medium text-ink">{pillar.name}</span>
              <span className="t-meta text-slate">{pillar.focus}</span>
            </li>
          ))}
        </ol>

        {/* Two proofs, shown not told: the Deal Desk's two rulings, and the cadence misses return on. */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-4 rounded-card border border-hairline bg-paper p-5 lg:p-6">
            <div className="flex items-center gap-3" role="img" aria-label="Approved or Slipped">
              <img {...stampArt('approved')} alt="" loading="lazy" className="desk-stamp-art" />
              <img {...stampArt('slipped')} alt="" loading="lazy" className="desk-stamp-art" />
            </div>
            <p className="t-body text-ink">Ruled on buyer words, not a quiz.</p>
            {/* The three rulings, set like the cadence opposite so both cards close on one rule. */}
            <ol className="mt-auto flex w-full items-center justify-between gap-2 border-t border-hairline pt-3 t-meta text-slate">
              <li className="font-medium text-profit-ink">Approved</li>
              <li>Held</li>
              <li className="font-medium text-leak-ink">Slipped</li>
            </ol>
          </div>

          <div className="flex flex-col gap-4 rounded-card border border-hairline bg-paper p-5 lg:p-6">
            <img {...spotArt('cadence-ledger')} alt="" aria-hidden="true" loading="lazy" className="h-16 w-20 object-contain lg:h-20 lg:w-24" />
            <p className="t-body text-ink">Misses come back until you hold the room.</p>
            <ol className="mt-auto flex items-center justify-between gap-2 border-t border-hairline pt-3 t-meta tabular-nums text-slate">
              {CADENCE.map((day, index) => (
                <li key={day} className={index === CADENCE.length - 1 ? 'font-medium text-profit-ink' : ''}>
                  {day}
                </li>
              ))}
            </ol>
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
