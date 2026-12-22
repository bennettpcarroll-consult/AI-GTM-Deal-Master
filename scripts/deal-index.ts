/** Writes curriculum/deal_index.json, the cards every picker reads before a deal's own file loads. Run: pnpm deals:index */
import { writeFileSync } from 'node:fs';
import { buildDealIndex } from '../src/lib/curriculum/full';
import { loadCurriculum } from '../src/lib/curriculum/load';

const index = buildDealIndex(loadCurriculum());
writeFileSync('curriculum/deal_index.json', `${JSON.stringify(index)}\n`);
console.log(`${index.scenarios.length} accounts, ${index.arcs.length} authored rooms, ${index.seat_deals.length} company deals.`);
