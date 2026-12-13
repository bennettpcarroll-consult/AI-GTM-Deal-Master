import type { TableSeat } from '@/components/reveal/deal-sheet';

/**
 * The landing page's one live room (2026-12-06, take 2; front door rebuild 2026-12-09): agent sprawl at a public
 * software company. The CRO wants the sales agent live; the CISO holds the veto and cuts in: four unapproved agents
 * already in production. One move has to serve both. Same seats and seed as the real Agentic Harness x Software & Tech
 * path (MuleSoft seat), so the people keep their names and faces when the visitor steps in. People simulated.
 *
 * Plain data, no React: the page (a server component) resolves names and faces at build time and hands the room
 * plain strings, so the front door ships no curriculum to the browser and paints without a "Loading…" frame.
 */
export const HERO_CLUSTER = 'agentic_harness' as const;
export const HERO_VERTICAL = 'software_tech' as const;
export const HERO_SEAT = 'mulesoft';
export const HERO_ACCOUNT_SEED = `${HERO_CLUSTER}__${HERO_VERTICAL}`;

export const CIO = 'Chief Information Officer';
export const SYSTEMS = 'VP Business Systems';
export const CISO = 'Chief Information Security Officer';
export const CRO = 'Chief Revenue Officer';
export const SHORT: Record<string, string> = { [CIO]: 'CIO', [SYSTEMS]: 'VP Systems', [CISO]: 'CISO', [CRO]: 'CRO' };

export const HERO_SEATS: TableSeat[] = [CIO, SYSTEMS, CISO, CRO].map((role) => ({ key: role, name: role, role }));

export const SET_UP_LINE = 'My sellers’ agent has waited four months on IT.';
export const HERO_LINE = 'We just found four agents in production nobody approved. I’m not signing off on a fifth.';

export interface HeroMoveScript {
  text: string;
  optimal: boolean;
  /** Seats that turn Guarded after this move. */
  cooled: string[];
  reply: (name: (role: string) => string) => string;
  hears: (name: (role: string) => string) => string;
}

export const HERO_MOVES: HeroMoveScript[] = [
  {
    text: 'Our layer blocks every unsafe agent action automatically.',
    optimal: false,
    cooled: [CISO, SYSTEMS],
    reply: () => 'Every vendor says automatically. Which of the four would it have stopped?',
    hears: (n) => `${n(CISO)} stays Guarded. A promise, not a control.`
  },
  {
    text: 'Let’s fast-track the sales agent and govern the rest later.',
    optimal: false,
    cooled: [CISO, CIO, SYSTEMS],
    reply: () => 'So the fifth unapproved agent gets a fast lane.',
    hears: (n) => `${n(CISO)} holds the veto. ${n(CIO)} sides with security.`
  },
  {
    text: 'Who owns each one, and what can it write to?',
    optimal: true,
    cooled: [SYSTEMS],
    reply: (n) => `Two have no owner. One edits renewal prices. Close that and ${n(CRO)} gets the sales agent.`,
    hears: (n) => `${n(CISO)} names the veto’s price. ${n(CRO)} leans in. ${n(SYSTEMS)} stays Guarded.`
  }
];

/** The hero's deal ledger: three MEDDPICC rows, before and after the strong move. A seat's role resolves to its name. */
export const HERO_LEDGER = [
  { label: 'Metrics', before: '30 agents live', after: '30 agents live', done: true },
  { label: 'Champion', before: CRO, after: CRO, done: true },
  { label: 'Decision criteria', before: 'Open', after: 'Owner + scoped writes', done: false }
];
