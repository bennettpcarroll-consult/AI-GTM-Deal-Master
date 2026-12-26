import type { Curriculum } from './curriculum/load';
import { dealCalendar } from './deal-calendar';
import { dealEconomics } from './deal-economics';
import { sessionMeeting } from './deal-life';
import { dealBoard } from './deal-board';
import { forecastAccuracy } from './forecast-call';
import type { Trajectory } from './store';

/**
 * A seller's record across every deal that is over (deal craft, 2026-12-26). The numbers a sales leader would ask for,
 * each read from the deals themselves: no points, no levels, nothing to grind.
 */
export interface Career {
  closed: number;
  won: number;
  /** Won before the quarter closed. */
  onTime: number;
  yearOneK: number;
  threeYearK: number;
  /** Every forecast call made, open deals too: it is one skill. */
  calls: { right: number; of: number };
  /** Price squeezes answered, and the ones that gave nothing away for free. */
  price: { kept: number; of: number };
  /** Meetings won with the hostile board on, each counted once a deal. */
  hostile: number;
}

/** Null until a deal is over: a record of nothing is noise. */
export function careerRecord(curriculum: Curriculum, trajectories: readonly Trajectory[]): Career | null {
  const over = trajectories.filter((deal) => deal.finalReview?.passed || deal.ending);
  if (over.length === 0) return null;
  const won = over.filter((deal) => !deal.ending);
  // Only a deal the buyer sized has a value to add up.
  const money = won
    .filter((deal) => dealBoard(curriculum, deal).some((row) => row.signal === 'metrics' && row.state === 'proven'))
    .map((deal) => dealEconomics(curriculum, deal));
  const answers = over.flatMap((deal) => deal.sessions.flatMap((session) => (session.price ? [session.price.answer] : [])));
  return {
    closed: over.length,
    won: won.length,
    onTime: won.filter((deal) => dealCalendar(curriculum, deal).late === 0).length,
    yearOneK: money.reduce((sum, deal) => sum + deal.yearOneK, 0),
    threeYearK: money.reduce((sum, deal) => sum + deal.threeYearK, 0),
    calls: forecastAccuracy(trajectories),
    price: { kept: answers.filter((answer) => answer !== 'conceded').length, of: answers.length },
    hostile: trajectories.reduce((sum, deal) => sum + new Set(deal.sessions.filter((session) => session.mode === 'drill' && session.hostile && session.passed).map(sessionMeeting)).size, 0)
  };
}
