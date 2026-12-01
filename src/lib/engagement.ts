import type { AppState, Engagement } from './store';

/** Points per piece of verified buyer proof. */
export const POINTS_PER_PROOF = 10;

export function emptyEngagement(): Engagement {
  return { streak: 0, lastActiveDay: null, today: null, repsToday: 0, points: 0, repSkills: [] };
}

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * The last working day before `day`. The streak is a weekday habit (Benney, 2026-11-29): a
 * weekend never breaks it, and practice on a weekend still counts.
 */
export function previousWorkday(day: string): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  const date = new Date(y, m - 1, d - 1);
  while (date.getDay() === 0 || date.getDay() === 6) date.setDate(date.getDate() - 1);
  return dayKey(date);
}

/** True when the streak survives to `today`: practice today, or on any day since the last workday. */
function alive(lastActiveDay: string | null, today: string): boolean {
  return lastActiveDay !== null && lastActiveDay <= today && lastActiveDay >= previousWorkday(today);
}

/** The engagement counters as they read on `today`, so a missed workday shows a broken streak. */
export function currentEngagement(state: AppState, today: string = dayKey()): Engagement {
  const engagement = state.engagement ?? emptyEngagement();
  const repsToday = engagement.today === today ? engagement.repsToday : 0;
  return { ...engagement, today, repsToday, streak: alive(engagement.lastActiveDay, today) ? engagement.streak : 0 };
}

/**
 * Records practice. Any rep keeps the streak alive for the day, and weekends never break it.
 * Points are added only for verified buyer proof, passed in by the caller.
 */
export function recordActivity(
  state: AppState,
  activity: { reps: number; proofs: number; skills?: string[] },
  today: string = dayKey()
): AppState {
  const before = state.engagement ?? emptyEngagement();
  let streak = before.streak;
  if (before.lastActiveDay !== today) {
    streak = alive(before.lastActiveDay, today) ? before.streak + 1 : 1;
  }
  const repsToday = (before.today === today ? before.repsToday : 0) + activity.reps;
  const repSkills = [...new Set([...before.repSkills, ...(activity.skills ?? [])])];
  return {
    ...state,
    engagement: {
      streak,
      lastActiveDay: today,
      today,
      repsToday,
      points: before.points + activity.proofs * POINTS_PER_PROOF,
      repSkills,
      recalls: { ...(before.recalls ?? {}), ...Object.fromEntries((activity.skills ?? []).map((skill) => [skill, today])) }
    }
  };
}
