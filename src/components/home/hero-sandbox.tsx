'use client';

import { useEffect, useMemo, useState } from 'react';
import { SegmentedProgressBar } from '@/components/segmented-progress-bar';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { TableStrip } from '@/components/reveal/table-strip';
import type { TableSeat } from '@/components/reveal/deal-sheet';
import { loadCurriculum } from '@/lib/curriculum/load';
import { setUpRoom, type RoomState } from '@/lib/deal-room';
import { assignRoomArchetypes, castLookup } from '@/lib/role-archetypes';
import { ArrowUpRight } from 'lucide-react';

/**
 * The landing page's one live room (2026-12-06): a customer-service agent sold to a consumer brand's CFO,
 * who opens with the Klarna story every buyer knows. Same seats and seed as the real path, so the people
 * here keep their names and faces when the visitor steps in. People simulated; the Klarna facts are cited.
 */
export const HERO_CLUSTER = 'vertical_agents' as const;
export const HERO_VERTICAL = 'consumer_brands' as const;
export const HERO_SEAT = 'sierra';
const ACCOUNT_SEED = `${HERO_CLUSTER}__${HERO_VERTICAL}`;

const CFO = 'CFO';
const CARE = 'Head of Customer Care';

const HERO_LINE = 'Klarna said its AI did the work of 700 agents. Then it hired humans back.';
const HERO_SOURCE = {
  name: 'Klarna via Entrepreneur · Feb 2024, May 2025',
  url: 'https://www.entrepreneur.com/business-news/klarna-ceo-reverses-course-by-hiring-more-humans-not-ai/491396'
};

const HERO_MOVES = [
  {
    key: '1',
    text: 'Our agent resolves 70% of chats from day one.',
    optimal: false,
    speaker: CFO,
    cooledRole: CFO,
    reply: 'Klarna had a number like that too.',
    hears: (name: (role: string) => string) => `${name(CFO)} goes Guarded. A claim, not a plan.`
  },
  {
    key: '2',
    text: 'Let’s run a free pilot and prove it to you.',
    optimal: false,
    speaker: CARE,
    cooledRole: CARE,
    reply: 'We ran three pilots last year. None reached the P&L.',
    hears: (name: (role: string) => string) => `${name(CARE)} goes Guarded. Another pilot.`
  },
  {
    key: '3',
    text: 'Which conversations should never leave a human?',
    optimal: true,
    speaker: CARE,
    cooledRole: null,
    reply: 'Refunds outside policy, and anyone who asks twice. Price the rest per resolution.',
    hears: (name: (role: string) => string) => `${name(CARE)} leans in. Decision criteria verified.`
  }
] as const;

const SEATS: TableSeat[] = [CFO, CARE, 'CMO', 'Head of Returns Operations'].map((role) => ({ key: role, name: role, role }));

/** The hero room's cast, for other landing cards that show the same people. */
export const heroCast = castLookup(SEATS, ACCOUNT_SEED);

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
      clusterId: HERO_CLUSTER,
      verticalId: HERO_VERTICAL,
      seatId: HERO_SEAT,
      tier: 1,
      mode: 'drill',
      drillIndex: 1
    }).state;
  }, []);

  const move = picked !== null ? HERO_MOVES[picked] : null;
  const verified = Boolean(move?.optimal);
  const guarded = Boolean(move && !move.optimal);

  const liveRoomState: RoomState = useMemo(() => {
    const cold: string[] = move?.cooledRole ? [move.cooledRole] : [];
    return {
      ...baseRoom,
      mood: {
        ...baseRoom.mood,
        trust: verified ? 80 : guarded ? 50 : 75,
        risk: guarded ? 45 : 20
      },
      cold
    };
  }, [baseRoom, move, verified, guarded]);

  const spokenRoles = useMemo(() => {
    const base: string[] = [CFO];
    if (verified) base.push(CARE);
    return base;
  }, [verified]);

  const mobileArchetypes = useMemo(() => assignRoomArchetypes(SEATS, ACCOUNT_SEED), []);
  // One cast (ux audit 2026-12-05): every name on this card comes from the same lookup the real room uses.
  const nameOf = (role: string) => heroCast(role)?.firstName ?? role;
  const speaker = move ? move.speaker : CFO;

  return (
    <div className="mx-auto mt-10 max-w-architect px-4">
      <div className="v6-cockpit-stage overflow-hidden rounded-card border border-hairline bg-paper text-left shadow-card">
        {/* Cockpit Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline bg-coolPaper px-6 py-4">
          <span className="t-label text-slate">
            VERTICAL AGENTS × CONSUMER BRANDS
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
                Decision criteria · Verified ✓
              </span>
            ) : guarded ? (
              <span className="animate-guarded-shake rounded-full border border-leak bg-leak-soft px-3 py-1 t-chip text-leak-ink">
                {nameOf(move!.cooledRole ?? CFO)} pulled back
              </span>
            ) : (
              <span className="rounded-full border border-hairline bg-deep px-3 py-1 t-chip text-slate">
                Decision criteria · Open
              </span>
            )}
          </div>
        </div>

        {/* Committee Strip */}
        <div className="border-b border-hairline bg-paper px-6 py-5">
          <TableStrip
            seats={SEATS}
            active={speaker}
            state={liveRoomState}
            spoken={spokenRoles}
            pulsedSpeaker={verified ? CARE : null}
            accountSeed={ACCOUNT_SEED}
          />
          <ul className="grid grid-cols-4 gap-2 lg:hidden" aria-label="At the table">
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
              <span className="t-small text-slate">{nameOf(CFO)} · {CFO}</span>
            </div>

            <div className="flex flex-col gap-2">
              <blockquote className="t-stage text-ink">“{HERO_LINE}”</blockquote>
              <a
                href={HERO_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 self-start t-chip text-slate hover:text-ink"
              >
                {HERO_SOURCE.name}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>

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
                  <p className="t-body font-medium text-ink">“{move.reply}”</p>
                  <p className="t-small text-charcoal">{move.hears(nameOf)}</p>
                </div>
                {verified ? (
                  <button
                    type="button"
                    onClick={onLaunchDefault}
                    className="btn-lit btn-small w-auto shrink-0 px-5"
                  >
                    Take the next turn →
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
                  <span className="t-small font-medium text-ink">Metrics</span>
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
                  <span className="t-small font-medium text-ink">Decision criteria</span>
                  <span className={`t-chip ${verified ? 'text-profit-ink' : 'text-slate'}`}>
                    {verified ? '✓ Verified' : 'Open'}
                  </span>
                </div>
              </div>
            </div>

            <p className="t-small text-slate">
              Simulated buyers. Press <span className="v6-keycap inline-block px-1.5 py-0.5 t-chip text-charcoal">1</span>{' '}
              <span className="v6-keycap inline-block px-1.5 py-0.5 t-chip text-charcoal">2</span> or{' '}
              <span className="v6-keycap inline-block px-1.5 py-0.5 t-chip text-charcoal">3</span> to test the room.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
