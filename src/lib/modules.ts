import { briefFor } from './brief';
import { latestProof, layerPlayers, loadCompetition } from './competition';
import type { Curriculum } from './curriculum/load';
import type { SignalId, VerticalId } from './curriculum/schema';
import { loadRegion, rulesFor, type RegionPack } from './region';
import { setUpRoom } from './deal-room';
import { dealMeeting, pathFor } from './path';
import type { AppState, Trajectory } from './store';

/**
 * Skills is the market (Round 13, T1, T2: Grok and Claude 2 of 2; Benney 2026-12-14). A module is one cited read,
 * three decisions in a buyer's or rival's terms, and one line to carry into the room. Every module is built from
 * content the product already carries (competition.json, the industry files, the region pack), so every path gets
 * its own catalogue with nothing hand-written per path.
 */
export const MODULE_KINDS = ['competition', 'regulation', 'market'] as const;
export type ModuleKind = (typeof MODULE_KINDS)[number];

/** The board signal each kind of module serves in the room. */
export const MODULE_SIGNAL: Record<ModuleKind, SignalId> = {
  competition: 'competition',
  regulation: 'paper_process',
  market: 'decision_process'
};

export interface ModuleLine {
  title: string;
  text: string;
  date?: string;
  source?: { name: string; url: string };
}

export interface ModuleDecision {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  why: string;
}

export interface MarketModule {
  id: string;
  kind: ModuleKind;
  title: string;
  /** Who or what it is about, under the title. */
  subject: string;
  /** The rival this path's deal is played against (competition modules only). */
  inDeal?: boolean;
  read: ModuleLine[];
  decisions: ModuleDecision[];
  carry: string;
  signal: SignalId;
}

export interface Catalogue {
  competition: MarketModule[];
  regulation: MarketModule[];
  market: MarketModule[];
}

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

function seedHash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** One decision: the right line and two real lines that belong elsewhere, in an order that rotates by id. */
/** Two lines that say the same thing ("Head of Model Risk" and "Head of Model Risk (MRM)") never sit side by side. */
const sameLine = (a: string, b: string) => {
  const key = (text: string) => text.toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  const [x, y] = [key(a), key(b)];
  return x === y || x.includes(y) || y.includes(x);
};

function decision(id: string, prompt: string, right: string, wrong: string[], why: string): ModuleDecision | null {
  const pool = [right];
  for (const line of wrong) if (!pool.some((kept) => sameLine(kept, line))) pool.push(line);
  pool.splice(3);
  if (pool.length < 3) return null;
  const order = pool.map((_, index) => index).sort((a, b) => seedHash(`${id}:${a}`) - seedHash(`${id}:${b}`));
  return { id, prompt, options: order.map((index) => pool[index]!), answer: order.indexOf(0), why };
}

/** Two others from a list, picked by a stable hash so the same decision always draws the same lines. */
function others<T>(list: T[], skip: T, seed: string, count = 2): T[] {
  return list
    .filter((item) => item !== skip)
    .sort((a, b) => seedHash(`${seed}:${JSON.stringify(a)}`) - seedHash(`${seed}:${JSON.stringify(b)}`))
    .slice(0, count);
}

/** The rules a buyer in this industry raises, as a module. */
export function regulationModule(curriculum: Curriculum, verticalId: VerticalId, pack: RegionPack = loadRegion()): MarketModule | null {
  const vertical = curriculum.verticals[verticalId];
  const rules = rulesFor(verticalId, pack);
  if (!vertical || rules.length < 3) return null;
  const words = curriculum.room.modules;
  const role = vertical.veto_holder.role;
  const decisions = rules
    .slice(0, 3)
    .map((rule) =>
      decision(
        `regulation:${verticalId}:${rule.id}`,
        fill(words.q_rule, { role, rule: rule.name }),
        rule.asks,
        others(rules, rule, rule.id, 6).map((other) => other.asks),
        rule.says
      )
    )
    .filter((item): item is ModuleDecision => item !== null);
  return {
    id: `regulation:${verticalId}`,
    kind: 'regulation',
    title: fill(words.title_regulation, { industry: vertical.short_name }),
    subject: pack.label,
    read: rules.map((rule) => ({ title: `${rule.name} · ${rule.regulator}`, text: rule.says, date: rule.date, source: rule.source })),
    decisions,
    carry: pack.industries[verticalId]!.carry,
    signal: MODULE_SIGNAL.regulation
  };
}

/** How an industry buys: who can stop it, what each seat fears and is measured on. */
export function marketModule(curriculum: Curriculum, verticalId: VerticalId): MarketModule | null {
  const vertical = curriculum.verticals[verticalId];
  if (!vertical) return null;
  const words = curriculum.room.modules;
  const committee = vertical.buying_committee;
  const veto = vertical.veto_holder;
  const fearSeat = committee.find((member) => member.role === veto.role) ?? committee[0]!;
  const kpiSeat = committee.find((member) => member !== fearSeat) ?? committee[0]!;
  // Wrong answers come from this committee first (people really in the deal), then other industries' veto holders.
  const notVeto = (role: string) => !sameLine(role, veto.role);
  const roles = [
    ...others(committee.map((member) => member.role).filter(notVeto), '', `${verticalId}:veto`, 6),
    ...others(Object.values(curriculum.verticals).map((other) => other.veto_holder.role).filter(notVeto), '', `${verticalId}:veto`, 6)
  ];
  const decisions = [
    decision(
      `market:${verticalId}:veto`,
      words.q_veto,
      veto.role,
      roles,
      veto.reason
    ),
    decision(
      `market:${verticalId}:fear`,
      fill(words.q_fear, { role: fearSeat.role }),
      fearSeat.primary_fear,
      others(committee, fearSeat, `${verticalId}:fear`, 6).map((member) => member.primary_fear),
      vertical.dominant_friction
    ),
    decision(
      `market:${verticalId}:kpi`,
      fill(words.q_kpi, { role: kpiSeat.role }),
      kpiSeat.kpis[0]!,
      others(committee, kpiSeat, `${verticalId}:kpi`, 6).map((member) => member.kpis[0]!),
      kpiSeat.primary_fear
    )
  ].filter((item): item is ModuleDecision => item !== null);
  return {
    id: `market:${verticalId}`,
    kind: 'market',
    title: fill(words.title_market, { industry: vertical.short_name }),
    subject: vertical.display_name,
    read: [
      { title: veto.role, text: veto.reason },
      { title: words.market, text: vertical.dominant_friction },
      ...vertical.paper_process_blockers.slice(0, 2).map((blocker) => ({ title: words.paper, text: blocker }))
    ],
    decisions,
    carry: vertical.value_frame,
    signal: MODULE_SIGNAL.market
  };
}

/** One rival on this path's layer, from the seller's seat: their pitch, where they win and break, and your lines. */
export function competitionModules(curriculum: Curriculum, trajectory: Trajectory): MarketModule[] {
  const company = briefFor(curriculum, trajectory);
  if (!company) return [];
  const words = curriculum.room.modules;
  const cards = company.rivals;
  // A seat that meets only two rivals (Harvey, Hilbert) draws its third option from the rest of its layer.
  const layer = layerPlayers(loadCompetition(), trajectory.clusterId).filter((player) => player.id !== company.seat.id);
  const wrong = (card: (typeof cards)[number], seed: string, pick: (other: (typeof cards)[number]) => string, spare: (player: (typeof layer)[number]) => string[]) => {
    const own = others(cards, card, seed, 6).map(pick);
    const pool = layer.filter((player) => player.id !== card.rival.id && !cards.some((other) => other.rival.id === player.id)).flatMap(spare);
    return [...own, ...others(pool, '', seed, 6)];
  };
  return cards.flatMap((card) => {
    const id = `competition:${trajectory.clusterId}:${company.seat.id}:${card.rival.id}`;
    const counterSpare = (player: (typeof layer)[number]) => Object.entries(player.counters ?? {}).filter(([rivalId]) => rivalId !== card.rival.id).map(([, line]) => line);
    const decisions = [
      decision(`${id}:counter`, fill(words.q_counter, { rival: card.rival.name }), card.counter, wrong(card, `${id}:counter`, (other) => other.counter, counterSpare), card.rival.wins),
      decision(`${id}:exposed`, fill(words.q_exposed, { rival: card.rival.name }), card.rival.exposed, wrong(card, `${id}:exposed`, (other) => other.rival.exposed, (player) => [player.exposed]), card.rival.usp),
      decision(`${id}:ask`, fill(words.q_ask, { rival: card.rival.name }), card.ask, wrong(card, `${id}:ask`, (other) => other.ask, (player) => [player.ask]), card.counter)
    ].filter((item): item is ModuleDecision => item !== null);
    if (decisions.length < 3) return [];
    const facts = (card.rival.facts ?? []).slice(0, 2).map((fact) => ({ title: fact.source.name, text: fact.text, date: fact.date, source: fact.source }));
    // Their newest customer proof (the /signals list folded in here, Round 13, T6): cited, checked, this industry first.
    const proof = latestProof(trajectory.clusterId, card.rival, trajectory.verticalId);
    if (proof) facts.push({ title: proof.customer, text: proof.headline, date: proof.date, source: proof.source });
    return [
      {
        id,
        kind: 'competition' as const,
        title: fill(words.title_competition, { rival: card.rival.name }),
        subject: card.rival.tagline ?? card.rival.usp,
        ...(card === cards[0] ? { inDeal: true } : {}),
        read: [
          { title: card.rival.name, text: card.rival.usp },
          { title: curriculum.room.deal_intel.win, text: card.rival.wins },
          ...facts
        ],
        decisions,
        carry: card.ask,
        signal: MODULE_SIGNAL.competition
      }
    ];
  });
}

/** Every module for this path: its rivals, then its industry's rules and buying, with the other industries after. */
export function catalogueFor(curriculum: Curriculum, trajectory: Trajectory): Catalogue {
  const verticals = (Object.keys(curriculum.verticals) as VerticalId[]).sort(
    (a, b) => Number(b === trajectory.verticalId) - Number(a === trajectory.verticalId)
  );
  return {
    competition: competitionModules(curriculum, trajectory),
    regulation: verticals.map((id) => regulationModule(curriculum, id)).filter((item): item is MarketModule => item !== null),
    market: verticals.map((id) => marketModule(curriculum, id)).filter((item): item is MarketModule => item !== null)
  };
}

export function moduleById(curriculum: Curriculum, trajectory: Trajectory, id: string): MarketModule | undefined {
  const catalogue = catalogueFor(curriculum, trajectory);
  return [...catalogue.competition, ...catalogue.regulation, ...catalogue.market].find((item) => item.id === id);
}

/**
 * The one module the next meeting needs (T3): the rival when the meeting is about competition, the industry's rules
 * when it is about the paper, its buying committee when it is about the process or the signer, else the rules.
 */
export function moduleForMeeting(curriculum: Curriculum, trajectory: Trajectory, targets: SignalId[]): MarketModule | undefined {
  const catalogue = catalogueFor(curriculum, trajectory);
  const own = (list: MarketModule[]) => list.find((item) => item.id.endsWith(`:${trajectory.verticalId}`));
  if (targets.includes('competition') && catalogue.competition[0]) return catalogue.competition[0];
  if (targets.some((signal) => signal === 'decision_process' || signal === 'economic_buyer' || signal === 'champion')) return own(catalogue.market);
  return own(catalogue.regulation);
}

/** The next meeting on this path and what it is about, or null when the next step is not a meeting. */
export function nextMeeting(curriculum: Curriculum, state: AppState, trajectory: Trajectory): { n: number; targets: SignalId[] } | null {
  const upNext = pathFor(curriculum, state, trajectory).flatMap(({ tier, nodes }) => nodes.filter((node) => node.state === 'current').map((node) => ({ tier, node })))[0];
  const drill = upNext?.node.kind === 'drill' ? upNext.node.href.match(/drill-(\d+)/) : null;
  if (!upNext || !drill) return null;
  const drillIndex = Number(drill[1]) - 1;
  const targets = setUpRoom(curriculum, {
    clusterId: trajectory.clusterId,
    verticalId: trajectory.verticalId,
    ...(trajectory.seatId ? { seatId: trajectory.seatId } : {}),
    tier: upNext.tier,
    mode: 'drill',
    drillIndex,
    attempt: 0
  }).state.sim.targetSignals;
  return { n: dealMeeting(upNext.tier, drillIndex), targets };
}

/** Where a module plays. */
export function moduleHref(id: string): string {
  return `/skills/module?id=${encodeURIComponent(id)}`;
}

/**
 * The room pays it back (Round 13, T4): after a meeting, the module it named either paid off (played, and its signal
 * proven by the buyer in this meeting) or comes back before the retry (its signal was a target and was missed).
 */
export function moduleOutcome(
  item: MarketModule | undefined,
  targets: SignalId[],
  proven: (signal: SignalId) => boolean,
  played: boolean
): 'paid' | 'replay' | null {
  if (!item || !targets.includes(item.signal)) return null;
  if (proven(item.signal)) return played ? 'paid' : null;
  return 'replay';
}
