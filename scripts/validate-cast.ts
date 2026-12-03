import fs from 'node:fs';
import path from 'node:path';
import { loadCurriculum } from '../src/lib/curriculum/load';
import { assignRoomArchetypes, PORTRAIT_MANIFEST } from '../src/lib/role-archetypes';

let failures = 0;

function fail(msg: string) {
  console.error(`CAST ERROR: ${msg}`);
  failures += 1;
}

// 1. Verify all portrait files exist on disk in public/avatars/
for (const portrait of PORTRAIT_MANIFEST) {
  const file = path.join(process.cwd(), 'public', 'avatars', `cast-${String(portrait.index).padStart(2, '0')}.webp`);
  if (!fs.existsSync(file)) {
    fail(`Missing portrait asset on disk: ${file}`);
  }
}

// 2. Verify every scenario committee has zero duplicate firstNames or avatarIndex collisions
const curriculum = loadCurriculum();
for (const scenario of Object.values(curriculum.scenarios)) {
  const members = scenario.deal?.buying_committee ?? [];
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

if (failures > 0) {
  console.error(`\nCast validation failed with ${failures} error(s).`);
  process.exit(1);
}

console.log(`Cast OK: ${PORTRAIT_MANIFEST.length} portraits on disk, ${Object.keys(curriculum.scenarios).length} scenarios validated.`);
