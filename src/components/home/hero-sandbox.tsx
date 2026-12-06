'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SegmentedProgressBar } from '@/components/segmented-progress-bar';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { TableStrip } from '@/components/reveal/table-strip';
import type { TableSeat } from '@/components/reveal/deal-sheet';
import { loadCurriculum } from '@/lib/curriculum/load';
import { setUpRoom, type RoomState } from '@/lib/deal-room';
import { castLookup } from '@/lib/role-archetypes';

/**
 * The landing page's one live room (2026-12-06, take 2): agent sprawl at a public software company.
 * The CRO wants the sales agent live; the CISO holds the veto and cuts in with a cited, unnamed agent incident.
 * One move has to serve both. Same seats and seed as the real Agentic Harness x Software & Tech path
 * (MuleSoft seat), so the people keep their names and faces when the visitor steps in. People simulated.
 */
export const HERO_CLUSTER = 'agentic_harness' as const;
export const HERO_VERTICAL = 'software_tech' as const;
export const HERO_SEAT = 'mulesoft';
const ACCOUNT_SEED = `${HERO_CLUSTER}__${HERO_VERTICAL}`;

const CIO = 'Chief Information Officer';
const SYSTEMS = 'VP Business Systems';
const CISO = 'Chief Information Security Officer';
const CRO = 'Chief Revenue Officer';
const SHORT: Record<string, string> = { [CIO]: 'CIO', [SYSTEMS]: 'VP Systems', [CISO]: 'CISO', [CRO]: 'CRO' };

const SEATS: TableSeat[] = [CIO, SYSTEMS, CISO, CRO].map((role) => ({ key: role, name: role, role }));

/** The hero room's cast, for other landing cards that show the same people. */
export const heroCast = castLookup(SEATS, ACCOUNT_SEED);
const nameOf = (role: string) => heroCast(role)?.firstName ?? SHORT[role] ?? role;

const SET_UP_LINE = 'My sellers’ agent has waited four months on IT.';
const HERO_LINE = 'An AI agent wiped a live database during a code freeze. We just found four agents here nobody approved.';
const HERO_SOURCE = {
  name: 'Fortune · Jul 2025',
  url: 'https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/'
};

type HeroMove = {
  key: string;
  text: string;
  optimal: boolean;
  speaker: string;
  cooled: string[];
  reply: () => string;
  hears: () => string;
};

const HERO_MOVES: HeroMove[] = [
  {
    key: '1',
    text: 'Our layer blocks every unsafe agent action automatically.',
    optimal: false,
    speaker: CISO,
    cooled: [CISO, SYSTEMS],
    reply: () => 'Every vendor says automatically. Which of the four would it have stopped?',
    hears: () => `${nameOf(CISO)} goes Guarded. A promise, not a control.`
  },
  {
    key: '2',
    text: 'Let’s fast-track the sales agent and govern the rest later.',
    optimal: false,
    speaker: CISO,
    cooled: [CISO, CIO, SYSTEMS],
    reply: () => 'So the fifth unapproved agent gets a fast lane.',
    hears: () => `${nameOf(CISO)} holds the veto. ${nameOf(CIO)} sides with security.`
  },
  {
    key: '3',
    text: 'Who owns each one, and what can it write to?',
    optimal: true,
    speaker: CISO,
    cooled: [SYSTEMS],
    reply: () => `Two have no owner. One edits renewal prices. Close that and ${nameOf(CRO)} gets the sales agent.`,
    hears: () => `${nameOf(CISO)} names the veto’s price. ${nameOf(CRO)} leans in. ${nameOf(SYSTEMS)} stays Guarded.`
  }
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
      clusterId: HERO_CLUSTER,
      verticalId: HERO_VERTICAL,
      seatId: HERO_SEAT,
      tier: 1,
      mode: 'drill',
      drillIndex: 1
    }).state;
  }, []);

  const move = picked !== null ? HERO_MOVES[picked]! : null;
  const verified = Boolean(move?.optimal);
  const guarded = Boolean(move && !move.optimal);

  const liveRoomState: RoomState = useMemo(
    () => ({
      ...baseRoom,
      mood: { ...baseRoom.mood, trust: verified ? 80 : guarded ? 50 : 70, risk: guarded ? 45 : 25 },
      cold: move ? move.cooled : [CISO, SYSTEMS]
    }),
    [baseRoom, move, verified, guarded]
  );

  // The CRO has spoken (the set-up line); the CISO cut in. A strong move brings both forward, while VP Business
  // Systems (on call for every agent at quarter close) stays Guarded: a taste of the people the full room makes you win.
  const spokenRoles = useMemo(() => (verified ? [CRO, CISO] : [CRO]), [verified]);

  return (
    <div className="mx-auto mt-10 max-w-architect px-4">
      <div className="v6-cockpit-stage overflow-hidden rounded-card border border-hairline bg-paper text-left shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline bg-coolPaper px-6 py-4">
          <span className="t-label text-slate">AGENTIC HARNESS × SOFTWARE &amp; TECH</span>
          <div className="flex flex-wrap items-center gap-4">
            <SegmentedProgressBar total={5} completed={verified ? 4 : 3} variant="green" className="w-24" />
            {verified ? (
              <span className="signal-settled rounded-full border border-profit bg-profit-soft px-3 py-1 t-chip text-profit-ink">
                Veto · Path agreed ✓
              </span>
            ) : guarded ? (
              <span className="animate-guarded-shake rounded-full border border-leak bg-leak-soft px-3 py-1 t-chip text-leak-ink">
                Veto · Holding
              </span>
            ) : (
              <span className="rounded-full border border-hairline bg-deep px-3 py-1 t-chip text-slate">
                Veto · {SHORT[CISO]}
              </span>
            )}
          </div>
        </div>

        <div className="border-b border-hairline bg-paper px-6 py-5">
          <TableStrip
            seats={SEATS}
            active={CISO}
            state={liveRoomState}
            spoken={spokenRoles}
            pulsedSpeaker={verified ? CRO : null}
            accountSeed={ACCOUNT_SEED}
          />
          <ul className="grid grid-cols-4 gap-2 lg:hidden" aria-label="At the table">
            {SEATS.map((seat) => {
              const info = heroCast(seat.role)!;
              const isGuarded = (liveRoomState.cold ?? []).includes(seat.key);
              const isLeaning = !isGuarded && spokenRoles.includes(seat.key);
              const posture = isGuarded ? 'guarded' : isLeaning ? 'leaning_in' : 'open';
              return (
                <li key={seat.key} className="flex flex-col items-center gap-1 text-center">
                  <RolePortrait assignment={info} size="md" posture={posture} />
                  <span className="w-full truncate t-chip text-ink">{info.firstName}</span>
                  <span className="w-full truncate t-chip text-slate">{SHORT[seat.role]}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col gap-6 p-6 lg:col-span-8 lg:p-8">
            <p className="t-small text-slate">
              <span className="font-medium text-charcoal">{nameOf(CRO)} · CRO</span> “{SET_UP_LINE}”
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="rounded-sm bg-leak-soft px-2 py-0.5 t-chip text-leak-ink">Cuts in</span>
                <span className="t-small text-slate">{nameOf(CISO)} · CISO · holds the veto</span>
              </div>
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
                    <span className="v6-keycap grid h-6 w-6 shrink-0 place-items-center t-chip text-charcoal">{m.key}</span>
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
                  <p className="t-body font-medium text-ink">“{move.reply()}”</p>
                  <p className="t-small text-charcoal">{move.hears()}</p>
                </div>
                {verified ? (
                  <button type="button" onClick={onLaunchDefault} className="btn-lit btn-small w-auto shrink-0 px-5">
                    Take the next turn →
                  </button>
                ) : (
                  <button type="button" onClick={() => setPicked(null)} className="btn-quiet btn-small shrink-0">
                    Try Another Move
                  </button>
                )}
              </div>
            )}
          </div>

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
                <LedgerRow label="Metrics" note="30 agents live" done />
                <LedgerRow label="Champion" note={nameOf(CRO)} done />
                <LedgerRow key={verified ? 'v' : 'o'} label="Decision criteria" note={verified ? 'Owner + scoped writes' : 'Open'} done={verified} />
              </div>
            </div>
            <p className="t-small text-slate">
              Simulated buyers. Press <span className="v6-keycap inline-block px-1.5 py-0.5 t-chip text-charcoal">1</span>{' '}
              <span className="v6-keycap inline-block px-1.5 py-0.5 t-chip text-charcoal">2</span> or{' '}
              <span className="v6-keycap inline-block px-1.5 py-0.5 t-chip text-charcoal">3</span>.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

function LedgerRow({ label, note, done }: { label: string; note: string; done: boolean }) {
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-tile border px-4 py-3 transition-colors duration-quick ${
        done ? 'signal-settled border-profit bg-provenPaper' : 'border-hairline bg-paper'
      }`}
    >
      <span className="t-small font-medium text-ink">{label}</span>
      <span className={`truncate t-chip ${done ? 'text-profit-ink' : 'text-slate'}`}>{done ? `✓ ${note}` : note}</span>
    </div>
  );
}
