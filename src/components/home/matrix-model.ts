import { rivalsFor, seatsFor, seatVerticals, type Competition } from '@/lib/competition';
import type { Curriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, VERTICAL_IDS, type ClusterId, type MarketVerticalId } from '@/lib/curriculum/schema';
import type { MatrixLayer } from '@/components/home/stack-matrix';

/** One card per layer and industry the product actually plays. Rivals come from the seat that sells there. */
export function matrixLayers(curriculum: Curriculum, competition: Competition): MatrixLayer[] {
  return CLUSTER_IDS.map((id) => {
    const layer = curriculum.clusters[id];
    const threat = layer.core_competitive_threats[0] ?? '';
    const seats = seatsFor(competition, id);
    const cells = VERTICAL_IDS.map((verticalId) => {
      const vertical = curriculum.verticals[verticalId];
      const sellers = seats.filter((seat) => seatVerticals(seat).includes(verticalId));
      const lines = sellers.slice(0, 2).map((seat) => {
        const rival = rivalsFor(competition, id, seat).find((item) => item.rival.id === seat.rival)?.rival.name;
        return rival ? `${seat.name} vs ${rival}` : seat.name;
      });
      return {
        verticalId,
        title: vertical.short_name,
        trap: vertical.dominant_friction || threat,
        rivals: lines.length > 0 ? lines.join(' · ') : 'No seated company in this industry',
        // The card opens the first listed company's path, so the names on the card are the names in the room.
        href: `/path/?cluster=${id}&vertical=${verticalId}${sellers[0] ? `&seat=${sellers[0].id}` : ''}`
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
