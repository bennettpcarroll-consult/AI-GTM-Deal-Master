import { publicAsset } from '@/lib/logos';
import { resolveRoomStage } from '@/lib/room-stages';
import { briefFaces } from '@/lib/brief-faces';
import { dealBrief } from '@/lib/brief';
import { casesFor, loadCases } from '@/lib/cases';
import { playerById, rivalsFor, seatsFor, seatVerticals, type Competition } from '@/lib/competition';
import { scenarioFor, type Curriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, type ClusterId, type MarketVerticalId, type VerticalId } from '@/lib/curriculum/schema';
import { dealEconomics, formatMoneyK } from '@/lib/deal-economics';
import type { Trajectory } from '@/lib/store';
import type { CatalogSummary, FeaturedDeal, StackLayerShowcase } from '@/components/home/stack-matrix';

const LAYER_DEALS: Record<ClusterId, ReadonlyArray<{ seatId: string; verticalId: VerticalId }>> = {
  compute_infra: [
    { seatId: 'nvidia', verticalId: 'healthcare' },
    { seatId: 'coreweave', verticalId: 'software_tech' },
    { seatId: 'aws', verticalId: 'banking_fsi' },
    { seatId: 'azure', verticalId: 'insurance' }
  ],
  foundation_models: [
    { seatId: 'mistral', verticalId: 'banking_fsi' },
    { seatId: 'anthropic', verticalId: 'law_firms' },
    { seatId: 'openai', verticalId: 'healthcare' },
    { seatId: 'google', verticalId: 'consumer_brands' }
  ],
  data_context: [
    { seatId: 'databricks', verticalId: 'insurance' },
    { seatId: 'snowflake', verticalId: 'consumer_brands' },
    { seatId: 'palantir', verticalId: 'banking_fsi' },
    { seatId: 'pinecone', verticalId: 'software_tech' }
  ],
  agentic_harness: [
    { seatId: 'arize', verticalId: 'software_tech' },
    { seatId: 'langchain', verticalId: 'banking_fsi' },
    { seatId: 'mulesoft', verticalId: 'healthcare' },
    { seatId: 'braintrust', verticalId: 'law_firms' }
  ],
  vertical_agents: [
    { seatId: 'wonderful', verticalId: 'telco' },
    { seatId: 'factory', verticalId: 'banking_fsi' },
    { seatId: 'harvey', verticalId: 'law_firms' },
    { seatId: 'hilbert', verticalId: 'grocery' }
  ]
};

/**
 * Resolves all 5 AI stack layers (Compute & Cloud Infra through Vertical Agents) with
 * 4 distinct company matchups per layer and the complete company roster for each layer,
 * using the canonical dealBrief + briefFaces resolver so cast parity never drifts.
 */
export function stackLayers(curriculum: Curriculum, competition: Competition): StackLayerShowcase[] {
  return CLUSTER_IDS.map((clusterId, index) => {
    const layer = curriculum.clusters[clusterId];
    const seats = seatsFor(competition, clusterId);
    const deals: FeaturedDeal[] = LAYER_DEALS[clusterId].map(({ seatId, verticalId }) => {
      const vertical = curriculum.verticals[verticalId];
      const seat = seats.find((item) => item.id === seatId)!;
      const ownCase = casesFor(seatId, verticalId)[0];
      const rivalId = ownCase?.rival ?? curriculum.seatDeals[`${clusterId}__${verticalId}__${seatId}`]?.rival ?? seat.rival;
      const rivalName =
        playerById(competition, clusterId, rivalId)?.name ??
        rivalsFor(competition, clusterId, seat).find((item) => item.rival.id === rivalId)?.rival.name ??
        '';
      const matchup = rivalName ? `${seat.name} vs ${rivalName}` : seat.name;

      const stub = {
        id: `${clusterId}__${verticalId}__${seat.id}`,
        clusterId,
        verticalId,
        seatId: seat.id,
        boss: {},
        drills: {},
        signals: {},
        sessions: []
      } as unknown as Trajectory;

      const economics = dealEconomics(curriculum, stub);
      const scenario = scenarioFor(curriculum, clusterId, verticalId, seat.id);
      const brief = dealBrief(curriculum, stub);
      const faces = briefFaces(curriculum, stub, brief);
      const vetoPerson = brief.people.find((person) => person.veto) ?? brief.people[0]!;
      const vetoFace = faces[vetoPerson.name] ?? Object.values(faces)[0]!;
      const vetoFirstName =
        vetoPerson.name === vetoPerson.role ? vetoFace.firstName : vetoPerson.name.split(/\s+/)[0]!;
      const objection = ownCase?.room_line ?? scenario.deal.signature_objections[0] ?? vertical.dominant_friction;

      return {
        id: `${clusterId}__${verticalId}__${seat.id}`,
        layerName: layer.display_name,
        companyName: seat.name,
        rivalName,
        verticalTitle: vertical.short_name,
        caseTag: ownCase?.tag,
        matchup,
        yearOne: formatMoneyK(economics.yearOneK),
        threeYear: formatMoneyK(economics.threeYearK),
        veto: {
          firstName: vetoFirstName,
          role: vetoPerson.role,
          assignment: vetoFace
        },
        objection,
        href: `/path/?cluster=${clusterId}&vertical=${verticalId}&seat=${seat.id}`,
        room: publicAsset(resolveRoomStage({ dealId: `${clusterId}__${verticalId}__${seat.id}`, verticalId }).background.mobile)
      };
    });

    return {
      id: clusterId,
      order: String(index + 1).padStart(2, '0'),
      name: layer.display_name,
      companies: seats.map((seat) => seat.name),
      deals
    };
  });
}

/** Exact layer, company, live deal, and flagship case totals computed from the curriculum registry. */
export function catalogSummary(competition: Competition): CatalogSummary {
  const keys = new Set<string>();
  let companies = 0;
  for (const clusterId of CLUSTER_IDS) {
    for (const seat of seatsFor(competition, clusterId)) {
      companies += 1;
      for (const verticalId of seatVerticals(seat)) {
        keys.add(`${clusterId}__${verticalId}__${seat.id}`);
      }
    }
  }
  const liveCases = loadCases().filter((item) => item.status === 'live' && item.vertical);
  for (const item of liveCases) {
    keys.add(`${item.cluster}__${item.vertical}__${item.seat}`);
  }
  return { layers: CLUSTER_IDS.length, companies, deals: keys.size, cases: liveCases.length };
}

export function heroRival(competition: Competition, clusterId: ClusterId, seatId: string): string {
  const seat = seatsFor(competition, clusterId).find((item) => item.id === seatId);
  if (!seat) return '';
  const rival = rivalsFor(competition, clusterId, seat).find((item) => item.rival.id === seat.rival)?.rival.name;
  return rival ? `${seat.name} vs ${rival}` : seat.name;
}

export type { MarketVerticalId };
