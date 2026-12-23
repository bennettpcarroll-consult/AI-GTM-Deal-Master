import dealIndex from '../../../curriculum/deal_index.json';
import computeInfra from '../../../curriculum/clusters/compute_infra.json';
import foundationModels from '../../../curriculum/clusters/foundation_models.json';
import dataContext from '../../../curriculum/clusters/data_context.json';
import agenticHarness from '../../../curriculum/clusters/agentic_harness.json';
import verticalAgents from '../../../curriculum/clusters/vertical_agents.json';
import bankingFsi from '../../../curriculum/verticals/banking_fsi.json';
import insurance from '../../../curriculum/verticals/insurance.json';
import lawFirms from '../../../curriculum/verticals/law_firms.json';
import consumerBrands from '../../../curriculum/verticals/consumer_brands.json';
import healthcare from '../../../curriculum/verticals/healthcare.json';
import softwareTech from '../../../curriculum/verticals/software_tech.json';
import government from '../../../curriculum/verticals/government.json';
import retail from '../../../curriculum/verticals/retail.json';
import grocery from '../../../curriculum/verticals/grocery.json';
import liquor from '../../../curriculum/verticals/liquor.json';
import telco from '../../../curriculum/verticals/telco.json';
import defence from '../../../curriculum/verticals/defence.json';
import casesRegistry from '../../../curriculum/cases.json';
import meddpicc from '../../../curriculum/frameworks/meddpicc.json';
import commandOfTheMessage from '../../../curriculum/frameworks/command_of_the_message.json';
import challenger from '../../../curriculum/frameworks/challenger.json';
import spicedBowtie from '../../../curriculum/frameworks/spiced_bowtie.json';
import mintoPyramid from '../../../curriculum/frameworks/minto_pyramid.json';
import tier1 from '../../../curriculum/rubrics/tier_1_inspector.json';
import tier2 from '../../../curriculum/rubrics/tier_2_challenger.json';
import tier3 from '../../../curriculum/rubrics/tier_3_consumption.json';
import tier4 from '../../../curriculum/rubrics/tier_4_closer.json';
import skillsFundamentals from '../../../curriculum/skills/fundamentals.json';
import skillsMeddpicc from '../../../curriculum/skills/meddpicc.json';
import skillsConsumption from '../../../curriculum/skills/consumption.json';
import skillsExecutive from '../../../curriculum/skills/executive.json';
import diagnostic from '../../../curriculum/diagnostic.json';
import room from '../../../curriculum/room.json';
import failureModes from '../../../curriculum/failure_modes.json';
import plays from '../../../curriculum/plays.json';
import competitionRegistry from '../../../curriculum/competition.json';
import { FAMILY_IDS, type ClusterId, type Tier, type VerticalId } from './ids';
import { dealVertical } from './deal-vertical';
import type { Account, Arc, Cluster, DealVertical, Diagnostic, FailureMode, Framework, Interrupt, Interrupts, PlaysFile, RoomRules, Rubric, Scenario, SeatDeal, SignalDefinition, Skill, SkillFamily, Vertical } from './schema';

/**
 * What the browser loads (rigor audit 2026-12-21, wave 3): the platform (layers, industries, skills, room copy) plus a
 * card for every deal, just enough for a picker (`curriculum/deal_index.json`). A deal's own lines arrive when it is
 * opened (`./deals.ts`). Node (tests, scripts) reads every file through `./full.ts`, which also
 * validates it: nothing here re-checks what CI already proved.
 */
export interface Curriculum {
  clusters: Record<ClusterId, Cluster>;
  verticals: Record<VerticalId, Vertical>;
  frameworks: Record<string, Framework>;
  rubrics: Record<Tier, Rubric>;
  families: SkillFamily[];
  skills: Skill[];
  scenarios: Record<string, Scenario>;
  diagnostic: Diagnostic;
  room: RoomRules;
  failureModes: Record<string, FailureMode>;
  /** Authored deal arcs by trajectory id (<cluster>__<vertical>). Other trajectories use the generated room. */
  arcs: Record<string, Arc>;
  /** Mid-room interrupts by trajectory id, then pillar. */
  interrupts: Record<string, Record<'1' | '2' | '3' | '4', Interrupt>>;
  /** The seller's side of a path as one company plays it, by <cluster>__<vertical>__<seat>. */
  seatDeals: Record<string, SeatDeal>;
  /** The real company behind each scenario, by scenario id then seat (`any`: every other company). Names only: in the index, so a picker can say who it is. */
  accountNames: Record<string, Record<string, string>>;
  /** Those companies' public records and simulated setups (curriculum/accounts.json), by id. Fetched with the first deal opened. */
  accounts: Record<string, Account>;
  /** What each company really sells (plays), how it charges and where it runs (curriculum/plays.json). */
  plays: PlaysFile;
}

/** A deal's own files, by the id each is named for. */
export interface DealPack {
  scenarios?: Scenario[];
  arcs?: Arc[];
  seatDeals?: SeatDeal[];
  accounts?: Account[];
  /** What buyers say in any deal's room (curriculum/room_lines.json): fetched with the first deal opened. */
  roomLines?: Partial<RoomRules>;
}

const byId = <T extends { id: string }>(list: readonly unknown[]): Record<string, T> => Object.fromEntries((list as T[]).map((item) => [item.id, item]));

/** Which deal files are in: `room_lines`, `scenarios/<id>`, `arcs/<id>`, `seat_deals/<id>`, `accounts`. */
const loaded = new Set<string>();

function browserCurriculum(): Curriculum {
  const families = byId<SkillFamily>([skillsFundamentals, skillsMeddpicc, skillsConsumption, skillsExecutive]);
  const ordered = FAMILY_IDS.map((id) => families[id]!);
  return {
    clusters: byId<Cluster>([computeInfra, foundationModels, dataContext, agenticHarness, verticalAgents]) as Record<ClusterId, Cluster>,
    verticals: byId<Vertical>([bankingFsi, insurance, lawFirms, consumerBrands, healthcare, softwareTech, government, retail, grocery, liquor, telco, defence]) as Record<VerticalId, Vertical>,
    frameworks: byId<Framework>([meddpicc, commandOfTheMessage, challenger, spicedBowtie, mintoPyramid]),
    rubrics: Object.fromEntries([tier1, tier2, tier3, tier4].map((rubric) => [rubric.tier, rubric])) as unknown as Record<Tier, Rubric>,
    families: ordered,
    skills: ordered.flatMap((family) => family.skills),
    // Cards until the deal is opened: a picker reads the account, the veto and the size, never a line.
    scenarios: byId<Scenario>(dealIndex.scenarios.map((card) => ({ ...card, cluster_id: card.id.split('__')[0], vertical_id: card.id.split('__')[1] }))),
    arcs: byId<Arc>(dealIndex.arcs),
    seatDeals: byId<SeatDeal>(dealIndex.seat_deals),
    accountNames: Object.fromEntries(dealIndex.scenarios.map((card) => [card.id, (card as { accounts?: Record<string, string> }).accounts ?? {}])),
    accounts: {},
    interrupts: {},
    diagnostic: diagnostic as Diagnostic,
    room: room as unknown as RoomRules,
    failureModes: byId<FailureMode>(failureModes.modes),
    plays: plays as unknown as PlaysFile
  };
}

let cached: Curriculum | undefined;

export function loadCurriculum(): Curriculum {
  cached ??= browserCurriculum();
  return cached;
}

/** Puts a deal's files in the curriculum. A new object each time, so anything memoised on it reads the deal. */
export function registerDeal(pack: DealPack): void {
  const now = loadCurriculum();
  cached = {
    ...now,
    room: { ...now.room, ...pack.roomLines },
    scenarios: { ...now.scenarios, ...byId<Scenario>(pack.scenarios ?? []) },
    arcs: { ...now.arcs, ...byId<Arc>(pack.arcs ?? []) },
    seatDeals: { ...now.seatDeals, ...byId<SeatDeal>(pack.seatDeals ?? []) },
    accounts: { ...now.accounts, ...byId<Account>(pack.accounts ?? []) },
    interrupts: { ...now.interrupts, ...Object.fromEntries([...(pack.scenarios ?? []).map((item) => [item.id, item.interrupts] as const), ...(pack.arcs ?? []).map((item) => [arcInterrupts(item), item.interrupts] as const)].filter((entry): entry is readonly [string, Interrupts] => entry[1] !== undefined)) }
  };
  if (pack.roomLines) loaded.add('room_lines');
  for (const item of pack.scenarios ?? []) loaded.add(`scenarios/${item.id}`);
  for (const item of pack.arcs ?? []) loaded.add(`arcs/${item.id}`);
  for (const item of pack.seatDeals ?? []) loaded.add(`seat_deals/${item.id}`);
  if (pack.accounts) loaded.add('accounts');
}

/** Node reads everything at once (`./full.ts`). */
export function registerCurriculum(full: Curriculum): void {
  cached = full;
  loaded.add('room_lines');
  loaded.add('accounts');
  for (const file of allDealFiles(full)) loaded.add(file);
}

/** Where an arc's cut-ins are kept. A path's own arc shares its id with the account underneath, whose cut-ins every company still plays. */
export function arcInterrupts(arc: Pick<Arc, 'id' | 'seat'>): string {
  return arc.seat ? arc.id : `${arc.id}__arc`;
}

export function allDealFiles(curriculum: Curriculum): string[] {
  return [
    ...Object.keys(curriculum.scenarios).map((id) => `scenarios/${id}`),
    ...Object.keys(curriculum.arcs).map((id) => `arcs/${id}`),
    ...Object.keys(curriculum.seatDeals).map((id) => `seat_deals/${id}`)
  ];
}

/** The files one deal still needs before a room, a brief or a debrief can read it. Empty once it is in. */
export function missingDealFiles(deal: { clusterId: ClusterId; verticalId: VerticalId; seatId?: string }): string[] {
  const curriculum = loadCurriculum();
  if (!curriculum.scenarios[`${deal.clusterId}__${deal.verticalId}`]) return [];
  const scenario = scenarioFor(curriculum, deal.clusterId, deal.verticalId, deal.seatId);
  const arc = arcFor(curriculum, deal.clusterId, deal.verticalId, deal.seatId);
  const seat = seatDealFor(curriculum, deal.clusterId, deal.verticalId, deal.seatId);
  return ['room_lines', 'accounts', `scenarios/${scenario.id}`, ...(arc ? [`arcs/${arc.id}`] : []), ...(seat ? [`seat_deals/${seat.id}`] : [])].filter((file) => !loaded.has(file));
}

export function signalDefinitions(curriculum: Curriculum): SignalDefinition[] {
  const signals = curriculum.frameworks.meddpicc?.signals;
  if (!signals) throw new Error('The meddpicc framework has no signal definitions');
  return signals;
}

/** The industry plus the deal this layer plays in it, as one pillar plays it, and as the learner's company plays it when it has a seat deal. */
export function pathVertical(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, tier: number, drillIndex?: number, seatId?: string): DealVertical {
  return dealVertical(curriculum.verticals[verticalId], scenarioFor(curriculum, clusterId, verticalId, seatId), tier, drillIndex, seatDealFor(curriculum, clusterId, verticalId, seatId), seatRoomLine(clusterId, seatId, verticalId));
}

/** The buyer's line that names the company's rival at the top of the Competition beat: the case's own, else competition.json `room_line`. */
export function seatRoomLine(clusterId: ClusterId, seatId?: string, verticalId?: string): string | undefined {
  if (!seatId) return undefined;
  // Read raw: cases.ts validates against competition.ts, which loads after this module.
  const caseLine = (casesRegistry.cases as { seat: string; vertical?: string; room_line?: string }[]).find((item) => item.seat === seatId && item.vertical === verticalId)?.room_line;
  if (caseLine) return caseLine;
  const layers = competitionRegistry.layers as Record<string, { id: string; room_line?: string }[]>;
  return layers[clusterId]?.find((player) => player.id === seatId)?.room_line;
}

/** The company's side of this path, if it has been written. Paths without one play the path's own lines. */
export function seatDealFor(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, seatId?: string): SeatDeal | undefined {
  return seatId ? curriculum.seatDeals[`${clusterId}__${verticalId}__${seatId}`] : undefined;
}

/**
 * The account a path plays. With the learner's company, it is the layer's account when the company sells what that
 * account buys; otherwise the play scenario for the first of the company's plays that has one in this industry
 * (product fit, 2026-11-30). Without a company, the layer's account.
 */
export function scenarioFor(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, seatId?: string): Scenario {
  return pickScenario(curriculum.scenarios, curriculum.plays, clusterId, verticalId, seatId);
}

/**
 * What a company shares when its deal for the industry is not written: the layer's account ("Shared Vertical Agents"),
 * or its play's account, which every company selling that play meets ("Shared coding agent").
 */
/**
 * The authored arc a path plays: the company's own arc when one is written (Mistral ANZ, 2026-12-05), else the layer's.
 * A company that sells a different play on this account plays its own account, not the arc.
 */
export function arcFor(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, seatId?: string): Arc | null {
  const id = `${clusterId}__${verticalId}`;
  const own = seatId ? curriculum.arcs[`${id}__${seatId}`] : undefined;
  const scenario = scenarioFor(curriculum, clusterId, verticalId, seatId);
  // A company's own arc plays on its play's account too (Wonderful x Westpac sits on the customer-agents account).
  if (own && seatArcPlays(curriculum.plays, scenario.id, id, seatId)) return own;
  const arc = curriculum.arcs[id];
  return arc && scenario.id === id ? arc : null;
}

/** A company arc plays on the layer's account, or on the account of a play the company sells. */
export function seatArcPlays(plays: PlaysFile | null, scenarioId: string, pathId: string, seatId?: string): boolean {
  if (scenarioId === pathId) return true;
  return (plays?.seats[seatId ?? '']?.plays ?? []).some((play) => scenarioId === `${pathId}__${play}`);
}

/** An account's id is its name: "Itaú Unibanco" is itau_unibanco. */
export function accountId(name: string): string {
  return name.normalize('NFD').replace(/[\u0300-\u036f']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

function registeredName(curriculum: Curriculum, scenarioId: string, seatId?: string): string | undefined {
  const names = curriculum.accountNames[scenarioId];
  return names?.[seatId ?? 'any'] ?? names?.any;
}

/** Said wherever an account is played: which part is public and which part is not. */
export const SIMULATED = 'Simulation. Public facts are cited; the people, internal numbers and dialogue are invented.';

/** The account a path plays: a company's own arc carries its own name, intel and veto, else the layer scenario's. */
export function dealAccount(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, seatId?: string) {
  const scenario = scenarioFor(curriculum, clusterId, verticalId, seatId);
  const arc = arcFor(curriculum, clusterId, verticalId, seatId);
  // An arc is its own account, a company's or not: its people, its veto and its position, never the scenario's underneath.
  const own = arc;
  const vetoMember = own?.account.veto ? own.pillars.flatMap((pillar) => pillar.cast).find((member) => member.id === own.account.veto) : undefined;
  const name = own?.account.name ?? registeredName(curriculum, scenario.id, seatId) ?? null;
  const record = name ? curriculum.accounts[accountId(name)] : undefined;
  const deals = record?.deals.filter((deal) => deal.scenario === scenario.id) ?? [];
  const played = deals.find((deal) => seatId && deal.seats?.includes(seatId)) ?? deals.find((deal) => !deal.seats);
  return {
    name,
    summary: own?.account.summary ?? null,
    badge: own?.account.badge ?? null,
    disclosure: own?.account.disclosure ?? (name ? SIMULATED : null),
    /** The company's public record: cited, dated facts. Empty until the deal is loaded, or where a case file carries them. */
    facts: record?.facts ?? [],
    intel: own?.account.intel ?? null,
    value: own?.account.value ?? null,
    situation: own?.account.situation ?? played?.premise ?? null,
    signing: own?.account.signing ?? null,
    veto: vetoMember ? { name: vetoMember.name, role: vetoMember.role } : { name: null, role: scenario.deal.veto_holder.role },
    scenario
  };
}

export function sharedDealName(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, seatId?: string): string {
  const scenario = scenarioFor(curriculum, clusterId, verticalId, seatId);
  const play = scenario.id === `${clusterId}__${verticalId}` ? undefined : curriculum.plays.plays[scenario.fit.plays[0]!];
  return play?.label ?? curriculum.clusters[clusterId].display_name;
}

export function pickScenario(scenarios: Record<string, Scenario>, plays: PlaysFile | null, clusterId: ClusterId, verticalId: VerticalId, seatId?: string): Scenario {
  const base = scenarios[`${clusterId}__${verticalId}`];
  if (!base) throw new Error(`No scenario for ${clusterId} x ${verticalId}`);
  const sells = seatId ? plays?.seats[seatId]?.plays : undefined;
  if (!sells || sells.some((play) => base.fit.plays.includes(play))) return base;
  for (const play of sells) {
    const own = scenarios[`${clusterId}__${verticalId}__${play}`];
    if (own) return own;
  }
  return base;
}

export function skillById(curriculum: Curriculum, id: string): Skill {
  const skill = curriculum.skills.find((candidate) => candidate.id === id);
  if (!skill) throw new Error(`Unknown skill "${id}"`);
  return skill;
}

/**
 * The layer as a company sees it: a company that charges unlike its layer gets its own money cards and first check
 * question in the briefing, so a Palantir seller is not taught pure consumption (R2/A-202).
 */
export function clusterForSeat(curriculum: Curriculum, clusterId: ClusterId, seatId?: string): Cluster {
  const cluster = curriculum.clusters[clusterId];
  const own = seatId ? curriculum.plays.seats[seatId]?.briefing : undefined;
  if (!own) return cluster;
  const cards = cluster.lesson.cards.map((card, index) => (index === 1 ? { ...card, body: own.pays } : index === 2 ? { ...card, body: own.money } : card));
  const quiz = cluster.lesson.quiz.map((question, index) => (index === 0 ? { ...question, ...own.check } : question));
  return { ...cluster, pricing_unit: { ...cluster.pricing_unit, model: own.model, units: own.units }, lesson: { ...cluster.lesson, cards, quiz } };
}
