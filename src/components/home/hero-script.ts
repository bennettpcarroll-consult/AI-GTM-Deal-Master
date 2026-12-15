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

/** The weak move's backchannel. A coaching line, not a buyer fact. */
export const HERO_WHISPER = 'Do not pitch features into a security veto. Audit ownership first.';
/** The hero's own deal, so Enter the room opens this track instead of an empty path. */
export const HERO_PATH = `/path/?cluster=${HERO_CLUSTER}&vertical=${HERO_VERTICAL}&seat=${HERO_SEAT}`;

export const HERO_MOVES: HeroMoveScript[] = [
  {
    text: 'Our harness blocks every unsafe agent action automatically.',
    optimal: false,
    cooled: [CISO, CIO, SYSTEMS],
    reply: () => 'Every vendor says automatically. Which of the four would it have stopped?',
    hears: (n) => `${n(CISO)} holds the veto. A promise, not a control.`
  },
  {
    text: 'Who owns each of those four, and what production systems can they write to?',
    optimal: true,
    cooled: [SYSTEMS],
    reply: (n) => `Two have no owner. One edits renewal prices. Close that and ${n(CRO)} gets the sales agent.`,
    hears: (n) => `${n(CISO)} named the veto’s price. Decision criteria pinned.`
  }
];

/** The hero's deal ledger: three MEDDPICC rows, before and after the strong move. A seat's role resolves to its name. */
export const HERO_LEDGER = [
  { id: 'metrics', label: 'Metrics', before: '30 agents live', after: '30 agents live', done: true },
  { id: 'champion', label: 'Champion', before: CRO, after: CRO, done: true },
  { id: 'decision_criteria', label: 'Decision criteria', before: 'At risk', after: 'Owner + scoped writes', done: false }
];
