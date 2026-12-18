import { rivalsFor, seatsFor, seatVerticals, type Competition } from '@/lib/competition';
import { scenarioFor, type Curriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, VERTICAL_IDS, type ClusterId, type MarketVerticalId } from '@/lib/curriculum/schema';
import { dealEconomics, formatMoneyK } from '@/lib/deal-economics';
import { castLookup } from '@/lib/role-archetypes';
import type { Trajectory } from '@/lib/store';
import type { MatrixLayer } from '@/components/home/stack-matrix';

/**
 * Resolves all 30 live 5x6 stack-by-vertical deal cells at build time:
 * real vendor vs. real named rival, Year 1 ACV & 3-Year TCV, Veto Holder portrait,
 * and the #1 Meeting 1 objection waiting in the room.
 */
export function matrixLayers(curriculum: Curriculum, competition: Competition): MatrixLayer[] {
  return CLUSTER_IDS.map((id) => {
    const layer = curriculum.clusters[id];
    const threat = layer.core_competitive_threats[0] ?? '';
    const seats = seatsFor(competition, id);

    const cells = VERTICAL_IDS.map((verticalId) => {
      const vertical = curriculum.verticals[verticalId];
      const sellers = seats.filter((seat) => seatVerticals(seat).includes(verticalId));
      const primary = sellers[0];
      const primaryRival = primary
        ? rivalsFor(competition, id, primary).find((item) => item.rival.id === primary.rival)?.rival.name
        : undefined;
      const matchup = primary
        ? primaryRival
          ? `${primary.name} vs ${primaryRival}`
          : primary.name
        : layer.display_name;

      const stub = {
        id: `${id}__${verticalId}`,
        clusterId: id,
        verticalId,
        seatId: primary?.id ?? null,
        boss: {},
        drills: {},
        signals: {}
      } as unknown as Trajectory;

      const economics = dealEconomics(curriculum, stub);
      const scenario = scenarioFor(curriculum, id, verticalId, primary?.id);
      const committee = scenario.deal.buying_committee.map((member) => ({
        key: member.role,
        name: member.role,
        role: member.role
      }));
      const vetoRole = scenario.deal.veto_holder.role;
      const cast = castLookup(committee, `${id}__${verticalId}`);
      const vetoAssignment = cast(vetoRole) ?? cast(committee[0]?.role ?? vetoRole)!;
      const objection = scenario.deal.signature_objections[0] ?? vertical.dominant_friction ?? threat;

      return {
        verticalId,
        title: vertical.short_name,
        matchup,
        yearOne: formatMoneyK(economics.yearOneK),
        threeYear: formatMoneyK(economics.threeYearK),
        veto: {
          firstName: vetoAssignment.firstName,
          role: vetoRole,
          assignment: vetoAssignment
        },
        objection,
        href: `/path/?cluster=${id}&vertical=${verticalId}${primary ? `&seat=${primary.id}` : ''}`
      };
    });

    return { id, name: layer.display_name, cells };
  });
}

export function heroRival(competition: Competition, clusterId: ClusterId, seatId: string): string {
  const seat = seatsFor(competition, clusterId).find((item) => item.id === seatId);
  if (!seat) return '';
  const rival = rivalsFor(competition, clusterId, seat).find((item) => item.rival.id === seat.rival)?.rival.name;
  return rival ? `${seat.name} vs ${rival}` : seat.name;
}

export type { MarketVerticalId };
