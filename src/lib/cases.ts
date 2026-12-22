import { z } from 'zod';
import registry from '../../curriculum/cases.json';
import { competitionFactSchema } from './competition';
import { ALL_VERTICAL_IDS, CLUSTER_IDS, GLYPH_IDS } from './curriculum/ids';
import { checked } from './curriculum/checked';

/**
 * Case files (Benney, 2026-12-05): a company's bespoke deals, shown up front so a reviewer sees in one glance what was
 * built for that seat and what it rests on. Each case carries cited, dated facts under the competition fact rules. A
 * fictional account says what it is modelled on and that its people are invented. A live case opens its own deal room.
 */
export const caseSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9_]+$/),
    seat: z.string().regex(/^[a-z0-9_]+$/),
    cluster: z.enum(CLUSTER_IDS),
    /** The industry this case belongs to. A case shows only on that company × industry path, never on another. */
    vertical: z.enum(ALL_VERTICAL_IDS).optional(),
    /**
     * The group a case industry belongs to (Public Sector: Federal, Defence). A track case is never a market industry:
     * setup and "Add an industry" offer it under its track, and a case still in build is teased there as "Opens next".
     */
    track: z.string().min(1).optional(),
    /** The track's symbol at setup (Commerce: a shopping bag); a track without one shows the Public Sector landmark. */
    track_glyph: z.enum(GLYPH_IDS).optional(),
    region: z.string().min(1),
    label: z.string().min(1).max(16),
    /** The case's name at setup, by what it is modelled on ("CBA case"), so the learner knows the deal at a glance. */
    tag: z.string().min(1).max(24),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    status: z.enum(['live', 'next']),
    modelled_on: z.string().min(1),
    situation: z.string().min(1),
    play: z.string().min(1),
    moves: z.array(z.string().min(1)).min(3).max(4),
    /** On this path the company's narrative for this buyer replaces its global one (Mistral in Sydney sells CPS 230, not Europe). */
    narrative: z.string().min(1).optional(),
    /**
     * The rival this buyer weighs, when it is not the company's usual one (Coles builds its own models; Super Retail is
     * offered its CRM vendor's add-on), with the buyer's line that names it at the top of the Competition beat.
     */
    rival: z.string().regex(/^[a-z0-9_]+$/).optional(),
    room_line: z.string().min(1).optional(),
    /** Rival counters for this buyer, by rival id, replacing the company's global counter on this path. */
    counters: z.record(z.string().min(1)).optional(),
    facts: z.array(competitionFactSchema).min(3).max(5)
  })
  .strict();
export type CaseFile = z.infer<typeof caseSchema>;

export const casesSchema = z
  .object({ id: z.literal('cases'), note: z.string(), cases: z.array(caseSchema) })
  .strict()
  .superRefine((file, ctx) => {
    // A live case sits on exactly one path; a case still in build sits on a named track, so no view can show it out of scope.
    for (const item of file.cases) {
      if (item.status === 'live' && !item.vertical) ctx.addIssue({ code: 'custom', message: `${item.id}: a live case names its industry` });
      if (item.status === 'next' && (item.vertical || !item.track)) ctx.addIssue({ code: 'custom', message: `${item.id}: a case in build sits on a track, not an industry` });
    }
  });

let cached: CaseFile[] | null = null;
export function loadCases(): CaseFile[] {
  cached ??= checked(casesSchema, registry).cases;
  return cached;
}

/** The cases on one path: this company, this industry. Banking shows the CBA case, never the federal or defence cases. */
export function casesFor(seatId?: string | null, verticalId?: string | null): CaseFile[] {
  return seatId && verticalId ? loadCases().filter((item) => item.seat === seatId && item.vertical === verticalId) : [];
}

/**
 * A company's case tracks (Mistral: Public Sector, holding Federal and Defence). Each case industry plays under its
 * track, never as a market industry; a live case opens its own path and a case still in build is teased as next.
 */
export function caseTracks(seatId?: string | null): { track: string; cases: CaseFile[] }[] {
  const tracked = seatId ? loadCases().filter((item) => item.seat === seatId && item.track) : [];
  return [...new Set(tracked.map((item) => item.track!))].map((track) => ({ track, cases: tracked.filter((item) => item.track === track) }));
}

/** Rules facts are re-checked by: a stale or future source fails the curriculum check, like a competition fact. */
export function staleCaseFacts(cases: CaseFile[], today: Date, recheckDays: number): { id: string; reason: string }[] {
  const reports: { id: string; reason: string }[] = [];
  for (const item of cases) {
    item.facts.forEach((fact, index) => {
      const id = `${item.id}#${index + 1}`;
      if (Date.parse(fact.date.length === 7 ? `${fact.date}-01` : fact.date) > today.getTime()) reports.push({ id, reason: `dated ${fact.date}, in the future` });
      const sinceCheck = Math.floor((today.getTime() - Date.parse(`${fact.checked}T00:00:00Z`)) / 86_400_000);
      if (sinceCheck > recheckDays) reports.push({ id, reason: `source last checked ${sinceCheck} days ago` });
      if (sinceCheck < 0) reports.push({ id, reason: `checked date ${fact.checked} is in the future` });
    });
  }
  return reports;
}
