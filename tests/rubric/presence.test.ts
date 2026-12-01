import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { TIERS } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, setUpRoom, type MoveKind, type RoomContext, type RoomState } from '../../src/lib/deal-room';
import { allPaths } from '../../src/lib/paths';
import { presencePosture } from '../../src/lib/presence';

const curriculum = loadCurriculum();

function pickIndex(rc: RoomContext, rs: RoomState, kind: MoveKind): number {
  const beat = currentBeat(rc, rs);
  if (!beat) throw new Error('No beat');
  return beat.moves.findIndex((move) => move.kind === kind);
}

describe('presences', () => {
  it('cools only the person a miss answered, and leaves a seat that has not spoken Open', () => {
    let cooled = 0;
    for (const path of allPaths(curriculum).filter((item) => !item.seatId)) {
      for (const tier of TIERS) {
        const { rc, state } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex: 0 });
        const seats = rc.arc ? Object.values(rc.arc.cast).map((member) => `${member.name}, ${member.role}`) : rc.roles;
        // Later pillars of the authored arc seat seven. The row scrolls on a phone rather than cutting a name.
        expect(seats.length, `${path.where} pillar ${tier}`).toBeLessThanOrEqual(7);
        const { state: next, outcome } = chooseMove(rc, state, pickIndex(rc, state, 'weak'));
        const answered = outcome.heard?.by;
        if (!answered) continue;
        cooled += 1;
        expect(presencePosture(next, answered, true), `${path.where} ${answered}`).toBe('guarded');
        for (const seat of seats) {
          if (seat === answered) continue;
          const spoken = next.sim.turns.some((turn) => turn.speaker === 'buyer' && turn.speakerRole === seat);
          if (!spoken && !(next.cold ?? []).includes(seat)) expect(presencePosture(next, seat, false), seat).toBe('open');
        }
      }
    }
    expect(cooled).toBeGreaterThan(20);
  });
});
