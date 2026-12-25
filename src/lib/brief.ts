import { latestProofs, loadCompetition, playerById, rivalsFor, seatById, type Competition, type CompetitionFact, type Player } from './competition';
import { casesFor, type CaseFile } from './cases';
import { arcFor, dealAccount, type Curriculum } from './curriculum/load';
import type { FieldSignal } from './field-signals';
import type { Trajectory } from './store';
import { contentWords } from './curriculum/similarity';

/**
 * The deal brief (Benney, 2026-12-06: "enable our sellers to know the brief and deeply understand the strategic
 * priorities up front. This is what a good salesperson does."). Everything a rep preps with is open from day one,
 * on every path: the account, the people and the veto, the company's pitch, and a battlecard per rival. Nothing is
 * locked. Progress adds proof instead: a finished pillar stamps the section it tested "Proven in Pillar 0N" with
 * the buyer quote the learner won there, and the final review marks the brief complete.
 *
 * It replaces the 2026-11-30 brief that unlocked one section per pillar (it gated Day-1 intel behind the drills
 * that test it, while Competition showed the same intel open).
 */

/**
 * The two tabs of the account brief: who, and what you sell. Rivals left for Skills (Round 13, T6: the battlecard is the
 * competition module, so it is said once), where each rival is a module of its own.
 */
export const BRIEF_TABS = [
  { id: 'account', label: 'Account', href: '/brief' },
  { id: 'pitch', label: 'Pitch', href: '/brief/pitch' }
] as const;
export type BriefTabId = (typeof BRIEF_TABS)[number]['id'];

/** Where a proven section is read: a Brief tab, or the competition shelf on Skills. */
export const SECTION_HOME = { pitch: '/brief/pitch', skills: '/skills' } as const;

export type BriefSectionId = 'win' | 'counters' | 'proof' | 'questions';

/** Each section a pillar tests, and the tab it lives on. All are open from the start. */
export const BRIEF_SECTIONS: { id: BriefSectionId; title: string; provenTier: 1 | 2 | 3 | 4; tab: keyof typeof SECTION_HOME }[] = [
  { id: 'win', title: 'Where you win', provenTier: 1, tab: 'pitch' },
  { id: 'counters', title: 'Your counters', provenTier: 2, tab: 'skills' },
  { id: 'proof', title: 'Your proof', provenTier: 3, tab: 'pitch' },
  { id: 'questions', title: 'Questions that expose rivals', provenTier: 4, tab: 'skills' }
];

export interface BriefSection {
  id: BriefSectionId;
  title: string;
  provenTier: 1 | 2 | 3 | 4;
  tab: keyof typeof SECTION_HOME;
  /** The pillar that tests it is passed on this path. */
  proven: boolean;
}

export interface RivalCard {
  rival: Player;
  /** How you win against them, this path's case first. */
  counter: string;
  /** The question that exposes them, asked from your seat. */
  ask: string;
}

export interface CompanyBrief {
  seat: Player;
  sections: BriefSection[];
  /** Sections proven so far. */
  proven: number;
  complete: boolean;
  /** The frame to own on this path: the case's narrative for this buyer, else the company's. */
  narrative: string;
  /** The rival this path's deal is played against: first among the rivals. */
  rival?: Player;
  rivals: RivalCard[];
  facts: CompetitionFact[];
  proof: FieldSignal[];
}

/** A section is proven once the pillar that tests it is passed. Nothing gates reading it. */
export function sectionProven(trajectory: Trajectory, id: BriefSectionId): boolean {
  const section = BRIEF_SECTIONS.find((candidate) => candidate.id === id)!;
  return trajectory.boss[String(section.provenTier)]?.passed === true;
}

/** The section a finished pillar just proved, for the recap's "Proven" line. */
export function sectionProvenBy(tier: number): (typeof BRIEF_SECTIONS)[number] | undefined {
  return BRIEF_SECTIONS.find((section) => section.provenTier === tier);
}

/** The question that exposes a rival, from the seller's side: a seat in the same lane asks its own (Mistral vs Cohere). */
export function askFor(seat: Player, rival: Player): string {
  return seat.asks?.[rival.id] ?? rival.ask;
}

/** The company brief for a path with a company, or null for a path made before the company pick. */
export function briefFor(curriculum: Curriculum, trajectory: Trajectory, competition: Competition = loadCompetition()): CompanyBrief | null {
  const seat = seatById(competition, trajectory.clusterId, trajectory.seatId);
  if (!seat) return null;
  const pathCase = casesFor(seat.id, trajectory.verticalId)[0];
  const rivalId = pathCase?.rival ?? curriculum.seatDeals[`${trajectory.clusterId}__${trajectory.verticalId}__${seat.id}`]?.rival ?? seat.rival;
  const rival = playerById(competition, trajectory.clusterId, rivalId);
  const rivals = rivalsFor(competition, trajectory.clusterId, seat)
    .sort((a, b) => Number(b.rival.id === rivalId) - Number(a.rival.id === rivalId))
    .map(({ rival: player, counter }) => ({ rival: player, counter: pathCase?.counters?.[player.id] ?? counter, ask: askFor(seat, player) }));
  const sections = BRIEF_SECTIONS.map((section) => ({ ...section, proven: sectionProven(trajectory, section.id) }));
  return {
    seat,
    sections,
    proven: sections.filter((section) => section.proven).length,
    complete: trajectory.finalReview?.passed === true,
    narrative: pathCase?.narrative ?? seat.narrative ?? seat.value ?? seat.usp,
    ...(rival ? { rival } : {}),
    rivals,
    facts: seat.facts,
    proof: latestProofs(trajectory.clusterId, seat, trajectory.verticalId, 3)
  };
}

export interface BriefPerson {
  name: string;
  role: string;
  /** The pillar they first sit in. 1: in the first meeting. */
  pillar: number;
  veto: boolean;
  /** A generated deal's committee carries what each person fears. */
  fear?: string;
  /** Who they listen to, answer to or stand in the way of: `to` is a role. */
  link?: { kind: 'trusts' | 'reports_to' | 'blocks'; to: string; why: string };
}

export interface DealBrief {
  account: {
    /** The company the deal is played on (Commonwealth Bank). */
    name: string;
    summary: string | null;
    disclosure: string | null;
    value: { amount: string; basis: string } | null;
    layer: string;
    industry: string;
    situation: string;
    intel: string[];
    /** The company's public record, cited and dated, newest first. Empty where the case file below carries it. */
    record: CompetitionFact[];
  };
  veto: { name: string | null; role: string; reason: string | null };
  people: BriefPerson[];
  /** A case file's play, its moves and the cited facts behind it, newest first. */
  case: (Pick<CaseFile, 'id' | 'play' | 'moves' | 'modelled_on' | 'title' | 'subtitle'> & { evidence: CompetitionFact[] }) | null;
  company: CompanyBrief | null;
}

/** Share of an intel line's content words (matched on a 5-letter stem) that the situation already says. */
export function repeats(situation: string, line: string): number {
  const stem = (word: string) => word.slice(0, 5);
  const said = new Set([...contentWords(situation)].map(stem));
  const words = [...contentWords(line)].map(stem);
  return words.length ? words.filter((word) => said.has(word)).length / words.length : 0;
}

/** The figures a line states (6,000 · 2.4M · 85.5%), leaving out dates in brackets such as (FY26) or (May 2026). */
const figures = (text: string) => (text.replace(/\([^)]*\)/g, ' ').match(/\d[\d,.]*\d|\d/g) ?? []).map((n) => n.replace(/,/g, ''));

/**
 * Say it once: an intel line the situation already makes is dropped, so the brief adds facts instead of echoing them.
 * A line that carries a figure the situation leaves out is kept: the number is the fact.
 */
export const REPEATED_INTEL = 0.6;
export function newIntel(situation: string, intel: string[]): string[] {
  const said = new Set(figures(situation));
  return intel.filter((line) => repeats(situation, line) < REPEATED_INTEL || figures(line).some((n) => !said.has(n)));
}

export const newestFact = (a: CompetitionFact, b: CompetitionFact) => b.date.localeCompare(a.date);

/** The whole pre-call brief for a path: one source for the Brief hub, the path's brief card and the room's brief sheet. */
export function dealBrief(curriculum: Curriculum, trajectory: Trajectory, competition: Competition = loadCompetition()): DealBrief {
  const seatId = trajectory.seatId ?? undefined;
  const account = dealAccount(curriculum, trajectory.clusterId, trajectory.verticalId, seatId);
  const arc = arcFor(curriculum, trajectory.clusterId, trajectory.verticalId, seatId);
  const vertical = curriculum.verticals[trajectory.verticalId]!;
  const scenario = account.scenario;
  const pathCase = casesFor(seatId, trajectory.verticalId)[0];

  const people: BriefPerson[] = [];
  if (arc) {
    arc.pillars.forEach((pillar, index) => {
      for (const member of pillar.cast) {
        if (people.some((person) => person.name === member.name)) continue;
        const own = scenario.deal.buying_committee.find((seat) => seat.role === member.role)?.link;
        // The scenario underneath has its own committee: a link to somebody this deal never meets is not said.
        const link = own && arc.pillars.some((each) => each.cast.some((other) => other.role === own.to)) ? { link: own } : {};
        people.push({ name: member.name, role: member.role, pillar: index + 1, veto: member.name === account.veto.name, ...link });
      }
    });
  } else {
    for (const member of scenario.deal.buying_committee ?? []) {
      people.push({ name: member.role, role: member.role, pillar: 1, veto: member.role === account.veto.role, fear: member.primary_fear, link: member.link });
    }
    if (!people.some((person) => person.veto)) people.push({ name: account.veto.role, role: account.veto.role, pillar: 1, veto: true });
  }

  return {
    account: {
      name: account.name ?? vertical.display_name,
      summary: account.summary,
      disclosure: account.disclosure,
      value: account.value ?? null,
      layer: curriculum.clusters[trajectory.clusterId]!.display_name,
      industry: vertical.short_name,
      situation: pathCase?.situation ?? account.situation ?? scenario.situation,
      intel: newIntel(pathCase?.situation ?? account.situation ?? scenario.situation, account.intel ?? []),
      record: pathCase ? [] : [...account.facts].sort(newestFact)
    },
    veto: { name: account.veto.name, role: account.veto.role, reason: arc ? (arc.account.veto_reason ?? (arc.account.veto ? null : (scenario.deal.veto_holder.reason ?? null))) : (scenario.deal.veto_holder.reason ?? null) },
    people,
    case: pathCase
      ? {
          id: pathCase.id,
          title: pathCase.title,
          subtitle: pathCase.subtitle,
          play: pathCase.play,
          moves: pathCase.moves,
          modelled_on: pathCase.modelled_on,
          evidence: [...pathCase.facts].sort(newestFact)
        }
      : null,
    company: briefFor(curriculum, trajectory, competition)
  };
}
