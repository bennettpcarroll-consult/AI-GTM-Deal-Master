'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, ShieldAlert, Zap } from 'lucide-react';
import { SegmentedProgressBar } from '@/components/segmented-progress-bar';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { CAST_BY_ID } from '@/data/cast/cast-registry';
import { MINERAL_WASH } from '@/lib/tokens';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';

const HERO_MOVES = [
  {
    key: '1',
    text: 'Let’s migrate all of your data into our platform first.',
    optimal: false,
    affectedSeat: 'Tariq',
    reply: 'Regulated KYC data cannot leave our boundary for a pilot.',
    hears: 'Tariq (CDO) pulls back — KYC data egress boundary violated.'
  },
  {
    key: '2',
    text: 'We have connectors for most systems—we’ll cover gaps later.',
    optimal: false,
    affectedSeat: 'Kavita',
    reply: '“Later” is where our last two integration projects stalled.',
    hears: 'Kavita (Architect) goes Guarded — hand-waving integration risk.'
  },
  {
    key: '3',
    text: 'Which sources hold that half—and which break day one?',
    optimal: true,
    affectedSeat: 'Kavita',
    reply: 'Two of them really matter. The rest is nice to have.',
    hears: 'Kavita shifts to Leaning in — Decision process verified.'
  }
] as const;

interface CockpitSeat {
  name: string;
  role: string;
  castId: string;
  archetype: ArchetypeAssignment['archetype'];
  basePosture: 'guarded' | 'open' | 'leaning_in';
  active?: boolean;
}

const COMMITTEE: CockpitSeat[] = [
  { name: 'Tariq', role: 'CDO', castId: 'cast-24', archetype: 'risk', basePosture: 'guarded' },
  { name: 'Eleni', role: 'FinCrime Tech', castId: 'cast-75', archetype: 'legal', basePosture: 'leaning_in' },
  { name: 'Freja', role: 'Data Gov', castId: 'cast-25', archetype: 'ops', basePosture: 'leaning_in' },
  { name: 'Kavita', role: 'Ent. Architect', castId: 'cast-35', archetype: 'tech', basePosture: 'open' },
  { name: 'Grace', role: 'Head of Data Eng', castId: 'cast-33', archetype: 'tech', basePosture: 'leaning_in', active: true }
];

function portraitAssignment(seat: CockpitSeat): ArchetypeAssignment {
  const member = CAST_BY_ID[seat.castId];
  const avatarIndex = Number(seat.castId.replace('cast-', '')) || 33;
  return {
    archetype: seat.archetype,
    wash: MINERAL_WASH[seat.archetype],
    variant: 0,
    avatarIndex,
    src: member?.src
  };
}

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

  const move = picked !== null ? HERO_MOVES[picked] : null;
  const verified = Boolean(move?.optimal);
  const suboptimal = Boolean(move && !move.optimal);

  return (
    <section
      id="cockpit"
      aria-label="Executive Deal Room Cockpit"
      className="v6-cockpit-stage overflow-hidden rounded-card bg-paper text-left"
    >
      {/* Top Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-coolPaper px-6 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 font-mono t-label text-profit-ink">
            <span className="h-2 w-2 animate-pulse rounded-full bg-profit" aria-hidden="true" />
            LIVE SIMULATION
          </span>
          <span className="text-slate" aria-hidden="true">|</span>
          <span className="t-chip font-semibold text-ink">
            Data &amp; Context (Databricks) × Banking &amp; FSI
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {move ? (
            <button
              type="button"
              onClick={() => setPicked(null)}
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 py-1 t-chip font-semibold text-charcoal transition hover:border-ink hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Replay
            </button>
          ) : (
            <span className="hidden font-mono t-chip text-slate sm:inline">
              Press [1] [2] [3] to respond
            </span>
          )}
          <div className="flex items-center gap-2">
            <SegmentedProgressBar total={5} completed={verified ? 4 : 3} variant="green" className="w-20" />
            <span className="font-mono t-chip tabular-nums text-slate">{verified ? '4 of 5' : '3 of 5'}</span>
          </div>
        </div>
      </div>

      {/* Upper Deck: 5-Seat Buying Committee Strip */}
      <div className="border-b border-hairline bg-paper p-5 sm:p-6">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {COMMITTEE.map((seat) => {
            const posture =
              seat.name === 'Kavita'
                ? verified
                  ? 'leaning_in'
                  : picked === 1
                    ? 'guarded'
                    : 'open'
                : seat.name === 'Tariq' && picked === 0
                  ? 'guarded'
                  : seat.basePosture;

            const shook =
              (seat.name === 'Tariq' && picked === 0) ||
              (seat.name === 'Kavita' && picked === 1);

            const ringClass =
              posture === 'leaning_in'
                ? 'ring-2 ring-profit'
                : posture === 'guarded'
                  ? 'ring-2 ring-leak grayscale'
                  : 'ring-2 ring-work';

            const postureLabel =
              posture === 'leaning_in' ? 'Leaning in' : posture === 'guarded' ? 'Guarded' : 'Warming up';

            const postureTone =
              posture === 'leaning_in' ? 'text-profit-ink' : posture === 'guarded' ? 'text-leak-ink' : 'text-work-ink';

            const barFill =
              posture === 'leaning_in'
                ? 'w-full bg-profit'
                : posture === 'guarded'
                  ? 'w-4 bg-leak'
                  : 'w-2/3 bg-work';

            return (
              <li
                key={seat.name}
                className={`relative flex flex-col justify-between gap-2 rounded-panel border p-3 transition-all duration-morph ${
                  shook ? 'animate-guarded-shake ' : ''
                }${
                  seat.active
                    ? 'border-ink bg-paper shadow-lift'
                    : 'border-hairline bg-coolPaper'
                }`}
              >
                <div className="flex items-center gap-3">
                  <RolePortrait
                    assignment={portraitAssignment(seat)}
                    size="lg"
                    posture={posture}
                    ringClass={ringClass}
                  />
                  <div className="min-w-0">
                    <p className="truncate t-small font-bold text-ink">{seat.name}</p>
                    <p className="truncate t-chip text-slate">{seat.role}</p>
                    <p className={`mt-0.5 t-chip font-semibold ${postureTone}`}>{postureLabel}</p>
                  </div>
                </div>

                {/* 3px Animated Posture Bar */}
                <div className="h-1 w-full overflow-hidden rounded-full bg-deep" aria-hidden="true">
                  <div className={`h-full rounded-full transition-all duration-morph ${barFill}`} />
                </div>

                {seat.active && (
                  <span
                    className="floor-pointer absolute -bottom-1.5 left-1/2 -translate-x-1/2"
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Lower Deck: Asymmetric 8/4 Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Column: Active Speaker Prompt + Tactile Command Rows */}
        <div className="p-6 sm:p-8 lg:col-span-8 lg:border-r lg:border-hairline">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-work/30 bg-work-soft px-2 py-0.5 t-chip font-semibold text-work-ink">
              <Zap className="h-3 w-3" aria-hidden="true" />
              Hold the deal
            </span>
            <span className="t-small font-medium text-slate">Grace · Head of Data Engineering</span>
          </div>

          <blockquote className="mt-3 t-stage text-ink">
            “Half our KYC data sits in systems you can’t read yet. The other half is already in our warehouse.”
          </blockquote>

          <div className="mt-6">
            <p className="mb-3 font-mono t-label text-slate">
              YOUR MOVE · SELECT OR PRESS KEYS 1–3
            </p>
            <div className="flex flex-col gap-2">
              {HERO_MOVES.map((m, idx) => {
                const isSelected = picked === idx;
                const rowStateClass = isSelected
                  ? m.optimal
                    ? 'border-profit bg-profit-soft/50 shadow-sm'
                    : 'border-leak bg-leak-soft/40'
                  : 'border-hairline bg-coolPaper hover:border-ink hover:bg-paper hover:shadow-sm';

                return (
                  <button
                    key={m.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setPicked(idx)}
                    className={`flex w-full items-center gap-4 rounded-panel border px-4 py-3 text-left transition-all duration-morph ${rowStateClass}`}
                  >
                    <span className="v6-keycap grid h-7 w-7 shrink-0 place-items-center t-chip font-bold text-ink">
                      {m.key}
                    </span>
                    <span className="t-small font-semibold text-ink">{m.text}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inline Reaction Banner on Move Commit */}
          {move && (
            <div
              className={`mt-4 flex flex-col gap-3 rounded-panel border p-4 transition-all duration-morph ${
                verified
                  ? 'border-profit bg-profit-soft/40'
                  : 'border-leak bg-leak-soft/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 t-chip font-bold ${
                    verified ? 'text-profit-ink' : 'text-leak-ink'
                  }`}
                >
                  {verified ? (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  )}
                  {verified ? 'Verified ✓ · Decision process unlocked' : 'Guarded · Committee pulled back'}
                </span>
                <span className="font-mono t-chip text-slate">Grace replies</span>
              </div>
              <p className="t-body font-semibold text-ink">“{move.reply}”</p>
              <p className="rounded-sm bg-paper/80 px-3 py-1.5 t-chip font-medium text-charcoal">
                {move.hears}
              </p>
              {verified && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={onLaunchDefault}
                    className="inline-flex min-h-tap items-center gap-2 rounded-full bg-crestInk px-5 py-2 t-small font-semibold text-white shadow-lift transition hover:bg-charcoal"
                  >
                    Continue Drill in Full Room
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Live Deal Ledger + Compliance Veto Radar */}
        <aside
          aria-label="Deal ledger"
          className="flex flex-col justify-between gap-6 bg-coolPaper p-6 lg:col-span-4"
        >
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3">
              <span className="font-mono t-label text-slate">DEAL LEDGER</span>
              <span className="rounded-full border border-hairline bg-paper px-3 py-0.5 t-chip font-semibold text-ink">
                {verified ? 'Best case' : 'Pipeline'}
              </span>
            </div>

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-mono t-chip font-semibold text-slate">SIGNALS TO WIN</span>
                <span className="font-mono t-chip font-bold tabular-nums text-ink">
                  {verified ? '2/2' : '1/2'}
                </span>
              </div>
              <SegmentedProgressBar total={2} completed={verified ? 2 : 1} variant="green" className="mb-4" />

              <ul className="flex flex-col gap-2">
                <li className="flex items-center justify-between gap-2 rounded-tile border border-profit bg-profit-soft/50 px-3 py-2">
                  <span className="t-chip font-semibold text-ink">Decision criteria</span>
                  <span className="font-mono t-chip font-bold text-profit-ink">✓ Verified</span>
                </li>
                <li
                  key={verified ? 'verified' : suboptimal ? 'stalled' : 'open'}
                  className={`flex items-center justify-between gap-2 rounded-tile border px-3 py-2 transition-all duration-pop ${
                    verified
                      ? 'signal-settled border-profit bg-profit-soft/60'
                      : suboptimal
                        ? 'border-leak bg-leak-soft/40'
                        : 'border-hairline bg-paper'
                  }`}
                >
                  <span className="t-chip font-semibold text-ink">Decision process</span>
                  <span
                    className={`font-mono t-chip font-bold ${
                      verified ? 'text-profit-ink' : suboptimal ? 'text-leak-ink' : 'text-slate'
                    }`}
                  >
                    {verified ? '✓ Verified' : suboptimal ? 'Stalled' : 'Open'}
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Compliance Veto Radar Footer */}
          <div className="border-t border-hairline pt-4">
            <p className="font-mono t-label text-slate">ACTIVE VETO RISK</p>
            <div className="mt-2 flex items-center gap-2 rounded-tile border border-hairline bg-paper px-3 py-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-leak-ink" aria-hidden="true" />
              <span className="t-chip font-semibold text-ink">
                KYC / AML Data Egress · SR 11-7
              </span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
