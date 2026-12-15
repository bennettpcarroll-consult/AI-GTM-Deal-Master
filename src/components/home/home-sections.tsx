'use client';

import { BuyerQuote, Eyebrow, ProofMeter, StakeholderBadge, SurfaceCard } from '@/components/ui';
import { RolePortrait } from '@/components/reveal/role-portrait';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';

export interface HomeSeat {
  role: string;
  short: string;
  firstName: string;
  assignment: ArchetypeAssignment;
}

const BEATS = [
  { n: '01', title: 'Account brief', body: 'The committee, the pain, and the rival, before you walk in.', mechanic: 'Brief, one tap' },
  { n: '02', title: 'Pre-call huddle', body: 'Your team names the one artefact you carry into the room.', mechanic: 'One pick, then walk in' },
  { n: '03', title: 'Wide table', body: 'Read the stances, choose a move, and pin the line the buyer actually said.', mechanic: 'Moves, then the proof' },
  { n: '04', title: 'Deal desk', body: 'The meeting closes on buyer evidence. Approved, or slipped.', mechanic: 'Approved or slipped' }
];

export function DealLoop() {
  return (
    <section id="loop" className="scroll-mt-16 border-t border-hairline bg-paper">
      <div className="mx-auto flex w-full max-w-page flex-col gap-8 px-4 py-12 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-2">
          <Eyebrow>How a deal runs</Eyebrow>
          <h2 className="t-title text-ink">Four beats from the account brief to the deal desk.</h2>
          <p className="t-body text-slate">Every deal room runs the same loop. No slides, no trivia, and no typing.</p>
        </div>
        <ol className="cascade grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {BEATS.map((beat) => (
            <li key={beat.n}>
              <SurfaceCard className="flex h-full flex-col gap-3 py-5">
                <span className="t-eyebrow text-slate">{beat.n}</span>
                <span className="t-body font-medium text-ink">{beat.title}</span>
                <span className="t-meta text-slate">{beat.body}</span>
                <span className="mt-auto t-meta font-medium text-ink">{beat.mechanic}</span>
              </SurfaceCard>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function MeddpiccEngine({ seats, cisoRole, quote, rival, signalTotal }: { seats: HomeSeat[]; cisoRole: string; quote: string; rival: string; signalTotal: number }) {
  return (
    <section id="meddpicc" className="scroll-mt-16 border-t border-hairline">
      <div className="mx-auto grid w-full max-w-page grid-cols-1 gap-8 px-4 py-12 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-16">
        <div className="flex flex-col gap-4 lg:col-span-5">
          <Eyebrow>The operating engine</Eyebrow>
          <h2 className="t-title text-ink">MEDDPICC is the physics of the room, not a checklist.</h2>
          <p className="t-body text-slate">{signalTotal} signals, verified on the buyer’s own words. A pitch that forces the point can turn a proven signal back to at risk.</p>
          <ul className="flex flex-col gap-1 t-meta text-slate">
            <li>{signalTotal} signals on every deal</li>
            <li>Proven, at risk, or still open</li>
            <li>The buyer’s line is the only proof</li>
          </ul>
        </div>
        <SurfaceCard variant="elevated" className="flex flex-col gap-5 py-5 lg:col-span-7">
          <div className="flex flex-col gap-2">
            <Eyebrow>Live signal states</Eyebrow>
            <ProofMeter
              label={`2 of ${signalTotal} proven`}
              signals={[
                { id: 'economic_buyer', dimension: 'Economic buyer', value: 'Open', state: 'open' },
                { id: 'decision_criteria', dimension: 'Decision criteria', value: 'At risk', state: 'at-risk' },
                { id: 'metrics', dimension: 'Metrics', value: 'Proven', state: 'proven' }
              ]}
            />
          </div>
          <div className="flex flex-col gap-2 border-t border-hairline pt-4">
            <Eyebrow>Stance and veto</Eyebrow>
            <ul className="flex flex-wrap gap-3">
              {seats.map((seat) => (
                <li key={seat.role} className="flex items-center gap-2">
                  <RolePortrait assignment={seat.assignment} size="sm" posture={seat.role === cisoRole ? 'guarded' : 'open'} ringClass={seat.role === cisoRole ? 'ring-2 ring-leak' : 'ring-1 ring-rule-strong'} />
                  <StakeholderBadge variant="seat-compact" name={seat.firstName} role={seat.role === cisoRole ? 'Veto' : seat.short} />
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3 border-t border-hairline pt-4">
            <Eyebrow>Pinned proof</Eyebrow>
            <BuyerQuote>{quote}</BuyerQuote>
            <p className="t-meta text-slate">{rival}</p>
          </div>
        </SurfaceCard>
      </div>
    </section>
  );
}
