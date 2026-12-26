import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The deal room's screens, in the order you meet them. One list, so a source gate reads the whole room, not one file. */
export const ROOM_FILES = [
  'src/components/room-session.tsx',
  'src/components/room/huddle-view.tsx',
  'src/components/room/table.tsx',
  'src/components/room/dock.tsx',
  'src/components/room/moves.tsx',
  'src/components/room/plan-beat.tsx',
  'src/components/room/say-it.tsx',
  'src/components/room/after-scene.tsx',
  'src/components/room/debrief.tsx',
  'src/components/room/debrief-parts.tsx',
  'src/components/room/meeting.ts'
] as const;

export function roomSource(): string {
  return ROOM_FILES.map((path) => readFileSync(join(process.cwd(), path), 'utf8')).join('\n');
}
