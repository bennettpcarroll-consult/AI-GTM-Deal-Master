import fs from 'node:fs';
import path from 'node:path';
import '../src/lib/curriculum/full';
import { loadCurriculum } from '../src/lib/curriculum/load';
import { assignRoomArchetypes } from '../src/lib/role-archetypes';
import {
  allocateDealRoomCast,
  PORTRAIT_MANIFEST,
  validateCastInvariants,
  type AllocatedStakeholder
} from '../src/data/cast/cast-registry';

let failures = 0;

function fail(msg: string) {
  console.error(`CAST ERROR: ${msg}`);
  failures += 1;
}

// 1. Verify every canonical portrait file exists on disk in public/avatars/
for (const portrait of PORTRAIT_MANIFEST) {
  const rel = portrait.src.startsWith('/') ? portrait.src.slice(1) : portrait.src;
  const file = path.join(process.cwd(), 'public', rel);
  if (!fs.existsSync(file)) {
    fail(`Missing canonical portrait asset on disk: ${file}`);
  }
}

// 2. Allocate deal rooms with shared globalUsedIds for flagship paths and run validateCastInvariants
const curriculum = loadCurriculum();
const scenarios = Object.values(curriculum.scenarios);
const FLAGSHIP_ACCOUNT_IDS = scenarios.slice(0, 7).map((s) => s.id);
const flagshipUsed = new Set<string>();
const dealRooms: Record<string, AllocatedStakeholder[]> = {};

for (const scenario of scenarios) {
  const members = scenario.deal?.buying_committee ?? [];
  const slots = members.map((m, idx) => ({
    slotId: m.role,
    roleTitle: m.role,
    archetype: 'economic_buyer' as const,
    seniority: idx === 0 ? ('exec' as const) : ('vp' as const)
  }));
  const isFlagship = FLAGSHIP_ACCOUNT_IDS.includes(scenario.id);
  dealRooms[scenario.id] = allocateDealRoomCast(
    scenario.id,
    slots,
    isFlagship ? flagshipUsed : new Set<string>()
  );

  // Also verify assignRoomArchetypes has zero duplicate firstNames or avatarIndex collisions
  const committee = members.map((m) => ({ key: m.role, name: m.role, role: m.role }));
  const assigned = assignRoomArchetypes(committee, scenario.id);
  const seenNames = new Set<string>();
  const seenAvatars = new Set<number>();
  for (const [key, item] of Object.entries(assigned)) {
    if (seenNames.has(item.firstName)) {
      fail(`Duplicate firstName "${item.firstName}" in scenario ${scenario.id} (${key})`);
    }
    seenNames.add(item.firstName);
    if (seenAvatars.has(item.avatarIndex)) {
      fail(`Duplicate avatarIndex ${item.avatarIndex} in scenario ${scenario.id} (${key})`);
    }
    seenAvatars.add(item.avatarIndex);
  }
}

validateCastInvariants(dealRooms, FLAGSHIP_ACCOUNT_IDS);

if (failures > 0) {
  console.error(`\nCast validation failed with ${failures} error(s).`);
  process.exit(1);
}

console.log(
  `Cast OK: ${PORTRAIT_MANIFEST.length} canonical portraits on disk, ${scenarios.length} scenarios & ${FLAGSHIP_ACCOUNT_IDS.length} flagship paths validated.`
);
