import type { Curriculum } from './curriculum/load';
import type { Tier } from './curriculum/ids';
import { formatMoneyK, type DealEconomics } from './deal-economics';
import { countedMeetings, dealLife, MOMENTUM } from './deal-life';
import { carryFrom, committeeSeats, meetingSpeakers, seated, seatSpeaks, setUpRoom } from './deal-room';
import { castLookup, type ArchetypeAssignment } from './role-archetypes';
import type { Trajectory } from './store';

/**
 * What is at stake, said plainly (deal craft, 2026-12-26). The deal has carried momentum since it could be lost, and only
 * the champion's last warning ever said so. A line of prose, never a gauge.
 */
export type Standing = 'strong' | 'holding' | 'slowing' | 'thin' | 'last';

/** Where the deal stands after its last meeting. Null before the first one, and once the deal is over. */
export function dealStanding(trajectory: Pick<Trajectory, 'sessions' | 'between' | 'ending' | 'finalReview'>): Standing | null {
  if (trajectory.ending || trajectory.finalReview?.passed || countedMeetings(trajectory.sessions).length === 0) return null;
  const { momentum, warned } = dealLife(trajectory.sessions, trajectory.between);
  if (warned) return 'last';
  if (momentum >= MOMENTUM.max) return 'strong';
  return momentum >= MOMENTUM.start ? 'holding' : momentum > MOMENTUM.warnAt ? 'slowing' : 'thin';
}

export interface AtTable {
  key: string;
  name: string;
  face: ArchetypeAssignment | null;
  /** The last meeting left them guarded, so they open this one that way. */
  guarded: boolean;
}

/** Who sits in a meeting, drawn over the seats its room sets, so a face on the deal is the face at the table. */
export function tableFor(curriculum: Curriculum, trajectory: Trajectory, tier: Tier, drillIndex: number): AtTable[] {
  const { clusterId, verticalId, seatId } = trajectory;
  const carry = carryFrom(trajectory.sessions, tier, curriculum.rubrics[tier].drills.map((drill) => drill.id), drillIndex);
  const { rc, state, payload } = setUpRoom(curriculum, { clusterId, verticalId, ...(seatId ? { seatId } : {}), tier, mode: 'drill', drillIndex, attempt: 0 });
  const seats = committeeSeats(rc.arc, payload.personas, meetingSpeakers(rc, state), rc.away);
  const castOf = castLookup(seats, `${clusterId}__${verticalId}`);
  return seated(seats).map((seat) => {
    const face = castOf(seat.key) ?? null;
    return { key: seat.key, name: face?.firstName ?? seat.name, face, guarded: (carry?.cold ?? []).some((who) => seatSpeaks(seat, who)) };
  });
}

/** How Year 1 is worked out, from the volume the buyer stated: "A$560k a year at full use. Year 1 commits 45% of it, and the rest runs on demand." */
export function moneyWorking(economics: DealEconomics, words: { volume: string; share: string; off: string }): string {
  const { volume, runRateK, yearOneSharePct, discountPct } = economics;
  const fill = (template: string) =>
    template
      .replace('{volume}', volume.charAt(0).toUpperCase() + volume.slice(1))
      .replace('{forecast}', formatMoneyK(runRateK))
      .replace('{pct}', String(yearOneSharePct))
      .replace('{off}', discountPct > 0 ? words.off.replace('{off}', String(discountPct)) : '');
  return `${fill(words.volume)} ${fill(words.share)}`;
}
