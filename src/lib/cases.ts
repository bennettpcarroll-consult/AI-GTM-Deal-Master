import { z } from 'zod';
import registry from '../../curriculum/cases.json';
import { competitionFactSchema } from './competition';
import { CLUSTER_IDS, VERTICAL_IDS } from './curriculum/schema';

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
    /** Live cases only: the industry whose path plays this case's own arc. */
    vertical: z.enum(VERTICAL_IDS).optional(),
    region: z.string().min(1),
    label: z.string().min(1).max(16),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    status: z.enum(['live', 'next']),
    modelled_on: z.string().min(1),
    situation: z.string().min(1),
    play: z.string().min(1),
    moves: z.array(z.string().min(1)).min(3).max(4),
    facts: z.array(competitionFactSchema).min(3).max(5)
  })
  .strict();
export type CaseFile = z.infer<typeof caseSchema>;

export const casesSchema = z.object({ id: z.literal('cases'), note: z.string(), cases: z.array(caseSchema) }).strict();

let cached: CaseFile[] | null = null;
export function loadCases(): CaseFile[] {
  cached ??= casesSchema.parse(registry).cases;
  return cached;
}

export function casesFor(seatId?: string | null): CaseFile[] {
  return seatId ? loadCases().filter((item) => item.seat === seatId) : [];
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
