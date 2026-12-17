import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '@/lib/curriculum/load';
import { allPaths } from '@/lib/paths';
import { committeeSeats, setUpRoom, currentBeat, chooseMove } from '@/lib/deal-room';
import { intentTagForMove, isNeutralIntentTag, targetStakeholdersForMove } from '@/lib/option-metadata';
import type { Tier } from '@/lib/curriculum/schema';

describe('option neutrality (PRD v2 N5)', () => {
  const curriculum = loadCurriculum();
  const paths = allPaths(curriculum);

  it('gives every option a neutral <=3-word intentTag, valid targetStakeholderIds, balanced elite slots (25%-42%), and non-predictive Veto targeting', () => {
    const slotCounts = [0, 0, 0];
    let total3OptionBeats = 0;

    let eliteTotal = 0;
    let eliteTargetsVeto = 0;
    let nonEliteTotal = 0;
    let nonEliteTargetsVeto = 0;

    for (const path of paths) {
      const scenario = curriculum.scenarios[`${path.clusterId}__${path.verticalId}`];
      const vetoRole = scenario?.deal?.veto_holder?.role;

      for (const tier of [1, 2, 3, 4] as Tier[]) {
        for (let drillIndex = 0; drillIndex < 3; drillIndex += 1) {
          const setup = setUpRoom(curriculum, {
            clusterId: path.clusterId,
            verticalId: path.verticalId,
            tier,
            mode: 'drill',
            drillIndex,
            ...(path.seatId ? { seatId: path.seatId } : {})
          });
          const seats = committeeSeats(setup.rc.arc, setup.payload.personas, []);
          const seatKeys = new Set(seats.map((s) => s.key));
          const vetoSeat = vetoRole ? seats.find((s) => s.role === vetoRole || s.key === vetoRole) : undefined;

          let state = setup.state;
          let guard = 0;
          while (guard < 12) {
            guard += 1;
            const beat = currentBeat(setup.rc, state);
            if (!beat) break;

            const activeKey = beat.speaker?.role
              ? seats.find((s) => s.role === beat.speaker?.role || s.name === beat.speaker?.name)?.key
              : undefined;

            if (beat.moves.length === 3) {
              const eliteIdx = beat.moves.findIndex((m) => m.kind === 'elite');
              if (eliteIdx >= 0 && eliteIdx < 3) {
                slotCounts[eliteIdx] += 1;
                total3OptionBeats += 1;
              }
            }

            for (const move of beat.moves) {
              const tag = intentTagForMove(move, beat);
              expect(isNeutralIntentTag(tag), `${path.clusterId}/${path.verticalId} T${tier}D${drillIndex + 1}: "${tag}"`).toBe(true);

              const targets = targetStakeholdersForMove(move, seats, activeKey);
              expect(targets.length, `${path.clusterId}/${path.verticalId} T${tier}D${drillIndex + 1} targets`).toBeGreaterThanOrEqual(1);
              for (const id of targets) {
                expect(seatKeys.has(id), `target "${id}" must exist in scene seats`).toBe(true);
              }

              if (vetoSeat) {
                const hitsVeto = targets.includes(vetoSeat.key);
                if (move.kind === 'elite') {
                  eliteTotal += 1;
                  if (hitsVeto) eliteTargetsVeto += 1;
                } else {
                  nonEliteTotal += 1;
                  if (hitsVeto) nonEliteTargetsVeto += 1;
                }
              }
            }

            const eliteIdx = Math.max(0, beat.moves.findIndex((m) => m.kind === 'elite'));
            state = chooseMove(setup.rc, state, eliteIdx).state;
          }
        }
      }
    }

    expect(total3OptionBeats).toBeGreaterThan(0);
    for (let slot = 0; slot < 3; slot += 1) {
      const share = (slotCounts[slot]! / total3OptionBeats) * 100;
      expect(share, `Slot ${slot + 1} elite share ${share.toFixed(1)}%`).toBeGreaterThanOrEqual(25);
      expect(share, `Slot ${slot + 1} elite share ${share.toFixed(1)}%`).toBeLessThanOrEqual(42);
    }

    if (eliteTotal > 0 && nonEliteTotal > 0) {
      const eliteVetoPct = (eliteTargetsVeto / eliteTotal) * 100;
      const nonEliteVetoPct = (nonEliteTargetsVeto / nonEliteTotal) * 100;
      expect(
        Math.abs(eliteVetoPct - nonEliteVetoPct),
        `Veto target delta: elite ${eliteVetoPct.toFixed(1)}% vs non-elite ${nonEliteVetoPct.toFixed(1)}%`
      ).toBeLessThanOrEqual(15);
    }
  });
});
