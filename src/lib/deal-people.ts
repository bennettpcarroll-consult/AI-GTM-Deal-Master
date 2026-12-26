import { dealBrief } from './brief';
import { dealEconomics } from './deal-economics';
import { firstWords } from './mutual-plan';
import { briefFaces, type Face } from './brief-faces';
import { arcFor, dealAccount, type Curriculum } from './curriculum/load';
import type { SignalId } from './curriculum/ids';
import { dealBoard } from './deal-board';
import type { Trajectory } from './store';

/** A buyer whose own words the deal stands on. */
export interface DealPerson {
  speaker: string;
  name: string;
  role: string;
  face: Face | null;
  /** What their words prove, in the board's order. */
  proves: SignalId[];
  /** They left the last meeting guarded. */
  cold: boolean;
  veto: boolean;
}

/** Names and draws a buyer from the way a transcript names them: "Name, Role" in an authored deal, a bare role in the rest. */
export function dealNames(curriculum: Curriculum, trajectory: Trajectory) {
  const faces = briefFaces(curriculum, trajectory, dealBrief(curriculum, trajectory));
  return (speaker: string): { name: string; role: string; face: Face | null } => {
    const [named, ...rest] = speaker.split(', ');
    const face = faces[speaker] ?? faces[named!] ?? null;
    return rest.length > 0 ? { name: named!.split(' ')[0]!, role: rest.join(', '), face } : { name: face?.firstName ?? speaker, role: speaker, face };
  };
}

/** Everyone whose words hold proof in this deal, most proof first (deal craft, 2026-12-26: a deal is people, not a score). */
export function dealPeople(curriculum: Curriculum, trajectory: Trajectory): DealPerson[] {
  const named = dealNames(curriculum, trajectory);
  const { veto } = dealAccount(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId);
  const cold = new Set(trajectory.sessions.filter((session) => session.mode === 'drill').at(-1)?.cold ?? []);
  const people = new Map<string, DealPerson>();
  for (const row of dealBoard(curriculum, trajectory)) {
    if (row.state !== 'proven') continue;
    // Everyone who said it, not only whoever said it last.
    const said = trajectory.sessions.flatMap((session) => {
      const binding = session.mode === 'drill' ? session.bindings[row.signal] : undefined;
      const turn = binding?.bars === 4 ? session.transcript.find((candidate) => candidate.id === binding.transcript_turn_id) : undefined;
      return turn ? [turn.speakerRole] : [];
    });
    for (const speaker of new Set(said)) {
      const who = named(speaker);
      const person = people.get(speaker) ?? { speaker, ...who, proves: [], cold: cold.has(speaker), veto: who.role === veto.role };
      person.proves.push(row.signal);
      people.set(speaker, person);
    }
  }
  return [...people.values()].sort((a, b) => b.proves.length - a.proves.length);
}

/**
 * Whose signature Year 1 needed, by the limits the buyers stated: whoever set out the limit when Year 1 fits inside it,
 * and the person they named above it when it does not. The buyer who explains who signs is often not the one who does.
 */
export function yearOneSigner(curriculum: Curriculum, trajectory: Trajectory): string | null {
  const turn = firstWords(trajectory.sessions, 'economic_buyer');
  if (!turn) return null;
  const { yearOneK, signingLimitK, coSigner } = dealEconomics(curriculum, trajectory);
  const { signing } = dealAccount(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId);
  if (signingLimitK !== null && yearOneK > signingLimitK) return signing?.over_limit?.who ?? coSigner;
  // "Marcus signs up to A$250k alone": the limit is a colleague's, so the signature is too.
  const other = /^([A-Z][a-z]+) signs/.exec(turn.content)?.[1];
  const cast = arcFor(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId)?.pillars.flatMap((pillar) => pillar.cast) ?? [];
  const member = other ? cast.find((person) => person.name.split(' ')[0] === other) : undefined;
  return member ? `${member.name}, ${member.role}` : turn.speakerRole;
}
