import { allocateAccountPod, type AccountPod } from './account-pod';
import type { Curriculum } from './curriculum/load';
import type { Tier } from './curriculum/ids';
import { DEAL_MEETINGS } from './constants';
import { committeeSeats, meetingSpeakers, setUpRoom } from './deal-room';
import type { CastSeat } from './role-archetypes';
import type { Trajectory } from './store';

type Deal = Pick<Trajectory, 'clusterId' | 'verticalId' | 'seatId'>;
const drawn = new Map<string, { tables: CastSeat[][]; arcCast?: { id: string; name: string; role: string }[] }>();

/** Who sits at each of the deal's twelve tables, worked out once a deal. */
function tablesOf(curriculum: Curriculum, { clusterId, verticalId, seatId }: Deal) {
  const key = `${clusterId}__${verticalId}__${seatId ?? ''}`;
  let found = drawn.get(key);
  if (!found) {
    const rooms = Array.from({ length: DEAL_MEETINGS }, (_, index) =>
      setUpRoom(curriculum, { clusterId, verticalId, ...(seatId ? { seatId } : {}), tier: (Math.floor(index / 3) + 1) as Tier, mode: 'drill', drillIndex: index % 3 })
    );
    found = {
      tables: rooms.map(({ rc, state, payload }) => committeeSeats(rc.arc, payload.personas, meetingSpeakers(rc, state), rc.away)),
      arcCast: rooms[0]!.rc.arc?.arc.pillars.flatMap((pillar) => pillar.cast)
    };
    drawn.set(key, found);
  }
  return found;
}

/**
 * Your side of the deal: the SE, the regional VP and Legal. One team from the first huddle to the last forecast call, so
 * the VP who briefs you is the VP you answer to (deal craft, 2026-12-26: on five paths a face changed between meetings).
 */
export function dealTeam(curriculum: Curriculum, deal: Deal, tier: Tier): AccountPod {
  const { tables, arcCast } = tablesOf(curriculum, deal);
  return allocateAccountPod({ accountSeed: `${deal.clusterId}__${deal.verticalId}`, buyerSeats: tables[0]!, otherTables: tables.slice(1), arcCast, tier });
}
