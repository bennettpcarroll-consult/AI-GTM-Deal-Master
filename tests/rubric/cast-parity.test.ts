import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '@/lib/curriculum/load';
import { assignRoomArchetypes } from '@/lib/role-archetypes';

describe('cast parity: /path vs /room vs Debrief', () => {
  const curriculum = loadCurriculum();

  it('resolves identical firstName and portrait src regardless of seat array order, with zero duplicates', () => {
    for (const scenario of Object.values(curriculum.scenarios)) {
      const members = scenario.deal?.buying_committee ?? [];
      if (members.length === 0) continue;

      const forward = members.map((m) => ({ key: m.role, name: m.role, role: m.role }));
      const reversed = [...forward].reverse();

      const assignedForward = assignRoomArchetypes(forward, scenario.id);
      const assignedReversed = assignRoomArchetypes(reversed, scenario.id);

      const names = new Set<string>();
      const avatars = new Set<number>();

      for (const seat of forward) {
        const a = assignedForward[seat.key]!;
        const b = assignedReversed[seat.key]!;
        expect(a.firstName).toBe(b.firstName);
        expect(a.avatarIndex).toBe(b.avatarIndex);
        expect(a.src).toBe(b.src);
        names.add(a.firstName);
        avatars.add(a.avatarIndex);
      }

      expect(names.size).toBe(forward.length);
      expect(avatars.size).toBe(forward.length);
    }
  });

  it('never falls back to firstNameForRole("default", ...) in room-session.tsx', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const roomSession = fs.readFileSync(
      path.join(process.cwd(), 'src/components/room-session.tsx'),
      'utf8'
    );
    expect(roomSession).not.toContain("firstNameForRole('default'");
    expect(roomSession).not.toContain('firstNameForRole("default"');
  });
});
