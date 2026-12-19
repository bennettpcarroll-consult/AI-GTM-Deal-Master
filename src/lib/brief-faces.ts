import type { DealBrief } from '@/lib/brief';
import { arcFor, dealAccount, type Curriculum } from '@/lib/curriculum/load';
import { setUpRoom } from '@/lib/deal-room';
import { assignRoomArchetypes, type ArchetypeAssignment } from '@/lib/role-archetypes';
import type { Trajectory } from '@/lib/store';

export type Face = ArchetypeAssignment & { firstName: string };

/**
 * Faces for the brief's people, drawn over the same seats and seed the room uses, so a buyer keeps one face from the
 * brief into the room: an authored arc seats each pillar's named cast; a generated deal seats its committee by role.
 */
export function briefFaces(curriculum: Curriculum, trajectory: Trajectory, brief: DealBrief): Record<string, Face> {
  const seatId = trajectory.seatId ?? undefined;
  const account = dealAccount(curriculum, trajectory.clusterId, trajectory.verticalId, seatId);
  const arc = account.name ? arcFor(curriculum, trajectory.clusterId, trajectory.verticalId, seatId) : null;
  const faces: Record<string, Face> = {};
  if (arc) {
    for (const pillar of arc.pillars) {
      const seats = pillar.cast.map((member) => ({ key: `${member.name}, ${member.role}`, name: member.name, role: member.role }));
      const assigned = assignRoomArchetypes(seats, `${trajectory.clusterId}__${trajectory.verticalId}`);
      for (const member of pillar.cast) faces[member.name] ??= assigned[`${member.name}, ${member.role}`]!;
    }
    return faces;
  }
  // One cast per path (Round 10, A-010): the room seats a generated deal's committee by role under the path's seed, so
  // the brief does the same over the room's own seats. Anyone the room never seats is drawn beside them, never over them.
  const seed = `${trajectory.clusterId}__${trajectory.verticalId}`;
  const room = setUpRoom(curriculum, { clusterId: trajectory.clusterId, verticalId: trajectory.verticalId, ...(seatId ? { seatId } : {}), tier: 1, mode: 'drill', drillIndex: 0, attempt: 0 });
  const roomSeats = room.payload.personas.map((persona) => ({ key: persona.role, name: persona.role, role: '' }));
  const inRoom = assignRoomArchetypes(roomSeats, seed);
  const extra = brief.people.filter((person) => !inRoom[person.role]).map((person) => ({ key: person.role, name: person.role, role: '' }));
  const beside = extra.length ? assignRoomArchetypes([...roomSeats, ...extra], seed) : {};
  for (const person of brief.people) {
    const face = inRoom[person.role] ?? beside[person.role];
    if (face) faces[person.name] = face;
  }
  return faces;
}
