import { z } from 'zod';

const isoMonth = z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'date is YYYY-MM or YYYY-MM-DD');

/** One public fact: the claim, when it was true, where it was published, and when a person last opened the source. */
export const citedFactSchema = z
  .object({
    /** The verifiable claim, 18 words at most, figures exactly as the source states them. */
    text: z.string().min(1),
    date: isoMonth,
    source: z.object({ name: z.string().min(1), url: z.string().url().startsWith('https://') }),
    /** When a person last opened the source and confirmed the claim. */
    checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
  })
  .strict();
export type CitedFact = z.infer<typeof citedFactSchema>;

/** Every stale or future-dated fact in a list, under the re-check window competition facts set. */
export function staleCitedFacts(id: string, facts: readonly CitedFact[], today: Date, recheckDays: number): { id: string; reason: string }[] {
  return facts.flatMap((fact, index) => {
    const at = `${id}#${index + 1}`;
    const reports: { id: string; reason: string }[] = [];
    if (Date.parse(fact.date.length === 7 ? `${fact.date}-01` : fact.date) > today.getTime()) reports.push({ id: at, reason: `dated ${fact.date}, in the future` });
    const sinceCheck = Math.floor((today.getTime() - Date.parse(`${fact.checked}T00:00:00Z`)) / 86_400_000);
    if (sinceCheck > recheckDays) reports.push({ id: at, reason: `source last checked ${sinceCheck} days ago` });
    if (sinceCheck < 0) reports.push({ id: at, reason: `checked date ${fact.checked} is in the future` });
    return reports;
  });
}
