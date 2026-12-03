'use client';

import { useEffect, useMemo, useState } from 'react';
import { SegmentedProgressBar } from '@/components/segmented-progress-bar';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { TableStrip } from '@/components/reveal/table-strip';
import type { TableSeat } from '@/components/reveal/deal-sheet';
import { loadCurriculum } from '@/lib/curriculum/load';
import { setUpRoom, type RoomState } from '@/lib/deal-room';
import { assignRoomArchetypes } from '@/lib/role-archetypes';

const HERO_MOVES = [
  {
    key: '1',
    text: 'Let’s migrate all of your data into our platform first.',
    optimal: false,
    cooledRole: 'Chief Data Officer',
    reply: 'Regulated KYC data cannot leave our boundary for a pilot.',
    hears: 'Tariq (CDO) pulls back — regulated KYC data egress boundary violated.'
  },
  {
    key: '2',
    text: 'We have connectors for most systems—we’ll cover gaps later.',
    optimal: false,
    cooledRole: 'Enterprise Architect',
    reply: '“Later” is where our last two integration projects stalled.',
    hears: 'Kavita (Architect) goes Guarded — hand-waving integration risk.'
  },
  {
    key: '3',
    text: 'Which sources hold that half—and which break day one?',
    optimal: true,
    cooledRole: null,
    reply: 'Two of them really matter. The rest is nice to have.',
    hears: 'Kavita leans in — Decision process verified.'
  }
] as const;

const ACCOUNT_SEED = 'data_context__banking_fsi';

const SEATS: TableSeat[] = [
  { key: 'Chief Data Officer', name: 'Chief Data Officer', role: 'Chief Data Officer' },
  { key: 'Head of Financial Crime Technology', name: 'Head of Financial Crime Technology', role: 'Head of Financial Crime Technology' },
  { key: 'Data Governance Lead', name: 'Data Governance Lead', role: 'Data Governance Lead' },
  { key: 'Enterprise Architect', name: 'Enterprise Architect', role: 'Enterprise Architect' },
  { key: 'Head of Data Engineering', name: 'Head of Data Engineering', role: 'Head of Data Engineering' }
];

export function HeroSandbox({ onLaunchDefault }: { onLaunchDefault?: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      const n = Number(event.key);
      if (n >= 1 && n <= HERO_MOVES.length) {
        event.preventDefault();
        setPicked(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const baseRoom = useMemo(() => {
    const curriculum = loadCurriculum();
    return setUpRoom(curriculum, {
      clusterId: 'data_context',
      verticalId: 'banking_fsi',
      seatId: 'databricks',
      tier: 1,
      mode: 'drill',
      drillIndex: 1
    }).state;
  }, []);

  const move = picked !== null ? HERO_MOVES[picked] : null;
  const verified = Boolean(move?.optimal);
  const guarded = Boolean(move && !move.optimal);

  const liveRoomState: RoomState = useMemo(() => {
    const cold: string[] = ['Chief Data Officer'];
    if (picked === 1) cold.push('Enterprise Architect');
    return {
      ...baseRoom,
      mood: {
        ...baseRoom.mood,
        trust: verified ? 80 : guarded ? 50 : 75,
        risk: guarded ? 45 : 20
      },
      cold
    };
  }, [baseRoom, picked, verified, guarded]);

  const spokenRoles = useMemo(() => {
    const base = [
      'Head of Financial Crime Technology',
      'Data Governance Lead',
      'Head of Data Engineering'
    ];
    if (verified) base.push('Enterprise Architect');
    return base;
  }, [verified]);

  const mobileArchetypes = useMemo(() => assignRoomArchetypes(SEATS, ACCOUNT_SEED), []);

  return (
    <div className="mx-auto mt-10 max-w-architect px-4">
      <div className="v6-cockpit-stage overflow-hidden rounded-card border border-hairline bg-paper text-left shadow-card">
        {/* Cockpit Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline bg-coolPaper px-6 py-4">
          <span className="t-label text-slate">
            PILLAR 01 · DATA &amp; CONTEXT × BANKING &amp; FSI
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <SegmentedProgressBar
              total={5}
              completed={verified ? 4 : 3}
              variant="green"
              className="w-24"
            />
            {verified ? (
              <span className="signal-settled rounded-full border border-profit bg-profit-soft px-3 py-1 t-chip text-profit-ink">
                Decision process · Verified ✓
              </span>
            ) : guarded ? (
              <span className="animate-guarded-shake rounded-full border border-leak bg-leak-soft px-3 py-1 t-chip text-leak-ink">
                Committee pulled back
              </span>
            ) : (
              <span className="rounded-full border border-hairline bg-deep px-3 py-1 t-chip text-slate">
                Decision process · Open
              </span>
            )}
          </div>
        </div>

        {/* Committee Strip */}
        <div className="border-b border-hairline bg-paper px-6 py-5">
          <TableStrip
            seats={SEATS}
            active="Head of Data Engineering"
            state={liveRoomState}
            spoken={spokenRoles}
            pulsedSpeaker={verified ? 'Enterprise Architect' : null}
            accountSeed={ACCOUNT_SEED}
          />
          <ul className="grid grid-cols-5 gap-2 lg:hidden" aria-label="At the table">
            {SEATS.map((seat) => {
              const info = mobileArchetypes[seat.key]!;
              const isGuarded = (liveRoomState.cold ?? []).includes(seat.key);
              const isLeaning = !isGuarded && spokenRoles.includes(seat.key);
              const posture = isGuarded ? 'guarded' : isLeaning ? 'leaning_in' : 'open';
              return (
                <li key={seat.key} className="flex flex-col items-center gap-1 text-center">
                  <RolePortrait assignment={info} size="md" posture={posture} />
                  <span className="truncate t-chip text-ink">{info.firstName}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Interactive Split Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column */}
          <div className="flex flex-col gap-6 p-6 lg:col-span-8 lg:p-8">
            <div className="flex items-center gap-2">
              <span className="rounded-sm bg-work-soft px-2 py-0.5 t-chip text-work-ink">
                Hold the deal
              </span>
              <span className="t-small text-slate">Grace · Head of Data Engineering</span>
            </div>

            <blockquote className="t-stage text-ink">
              “Half our KYC data sits in systems you can’t read yet. The other half is already in our warehouse.”
            </blockquote>

            <div className="flex flex-col gap-3">
              {HERO_MOVES.map((m, idx) => {
                const selected = picked === idx;
                const stateClasses = selected
                  ? m.optimal
                    ? 'border-profit bg-provenPaper'
                    : 'border-leak bg-leak-soft'
                  : 'border-rule bg-paper hover:border-rule-strong hover:shadow-lift';

                return (
                  <button
                    key={m.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setPicked(idx)}
                    className={`flex min-h-tap w-full items-start gap-3 rounded-panel border p-4 text-left transition-all duration-quick ${stateClasses}`}
                  >
                    <span className="v6-keycap grid h-6 w-6 shrink-0 place-items-center t-chip text-charcoal">
                      {m.key}
                    </span>
                    <span className="t-body text-ink">{m.text}</span>
                  </button>
                );
              })}
            </div>

            {move && (
              <div
                className={`flex animate-rise flex-wrap items-center justify-between gap-4 rounded-panel border p-4 ${
                  verified ? 'border-profit bg-provenPaper' : 'border-leak bg-leak-soft'
                }`}
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="t-body font-semibold text-ink">“{move.reply}”</p>
                  <p className="t-small text-charcoal">{move.hears}</p>
                </div>
                {verified ? (
                  <button
                    type="button"
                    onClick={onLaunchDefault}
                    className="btn-lit btn-small w-auto shrink-0 px-5"
                  >
                    Continue Drill →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPicked(null)}
                    className="btn-quiet btn-small shrink-0"
                  >
                    Try Another Move
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right Column — Deal Ledger */}
          <aside
            aria-label="Deal ledger"
            className="flex flex-col justify-between gap-6 border-t border-hairline bg-coolPaper p-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:p-8"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="t-label text-slate">DEAL LEDGER</span>
                <span className="t-chip text-slate">{verified ? 'Best case' : 'Pipeline'}</span>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between rounded-tile border border-profit bg-provenPaper px-4 py-3">
                  <span className="t-small font-semibold text-ink">Decision criteria</span>
                  <span className="t-chip text-profit-ink">✓ Verified</span>
                </div>

                <div
                  key={verified ? 'verified' : 'open'}
                  className={`flex items-center justify-between rounded-tile border px-4 py-3 transition-colors duration-quick ${
                    verified
                      ? 'signal-settled border-profit bg-provenPaper'
                      : 'border-hairline bg-paper'
                  }`}
                >
                  <span className="t-small font-semibold text-ink">Decision process</span>
                  <span className={`t-chip ${verified ? 'text-profit-ink' : 'text-slate'}`}>
                    {verified ? '✓ Verified' : 'Open'}
                  </span>
                </div>
              </div>
            </div>

            <p className="t-small text-slate">
              Press <span className="v6-keycap inline-block px-1.5 py-0.5 t-chip text-charcoal">1</span>{' '}
              <span className="v6-keycap inline-block px-1.5 py-0.5 t-chip text-charcoal">2</span> or{' '}
              <span className="v6-keycap inline-block px-1.5 py-0.5 t-chip text-charcoal">3</span> to test the room.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
