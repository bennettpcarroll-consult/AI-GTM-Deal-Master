import { EVENTS, eventPeople, type EventKind, type BetweenMeetings as Made, type EventMeeting } from './between';
import { loadCurriculum } from './curriculum/load';
import type { Tier } from './curriculum/ids';
import { DRILL_IDS } from './constants';
import { fillBoard } from './deal-board';
import { dealNames } from './deal-people';
import { committeeSeats, meetingSpeakers, setUpRoom } from './deal-room';
import { firstWords } from './mutual-plan';
import { splitSpeaker } from './reveal';
import { castLookup } from './role-archetypes';
import type { Trajectory } from './store';

/** Who the three events name, in the words the next meeting uses for them. */
export function betweenCast(trajectory: Trajectory, meeting: EventMeeting) {
  const curriculum = loadCurriculum();
  const words = curriculum.room.between;
  const { rc, state, payload } = setUpRoom(curriculum, {
    clusterId: trajectory.clusterId,
    verticalId: trajectory.verticalId,
    ...(trajectory.seatId ? { seatId: trajectory.seatId } : {}),
    tier: Math.ceil(meeting / DRILL_IDS.length) as Tier,
    mode: 'drill',
    drillIndex: (meeting - 1) % DRILL_IDS.length
  });
  const inRoom = meetingSpeakers(rc, state);
  const said = (signal: 'champion' | 'paper_process' | 'economic_buyer') => firstWords(trajectory.sessions, signal)?.speakerRole ?? null;
  const people = eventPeople(said('champion'), said('paper_process'), said('economic_buyer'), inRoom);
  const castOf = castLookup(committeeSeats(rc.arc, payload.personas, inRoom), `${trajectory.clusterId}__${trajectory.verticalId}`);
  const nameOf = (role: string | null, fallback: string) => {
    if (!role) return fallback;
    const split = splitSpeaker(role);
    return split.role ? split.name : (castOf(role)?.firstName ?? split.name);
  };
  const names = {
    champion: nameOf(people.champion, words.unnamed.champion),
    legal: nameOf(people.legal, words.unnamed.legal),
    target: nameOf(people.target, words.unnamed.target)
  };
  // Somebody who sits this meeting out still has a face in the deal.
  const named = dealNames(curriculum, trajectory);
  const faceOf = (role: string | null) => (role ? (castOf(role) ?? named(role).face) : null);
  const faces = { champion: faceOf(people.champion), legal: faceOf(people.legal), target: faceOf(people.target) };
  return { people, inRoom, names, faces };
}

/** What leaving an event cost, in the order they landed. The huddle repeats these lines and nothing else. */
export function eventCosts(picked: EventKind, cold: readonly string[], people: { champion: string | null }, names: Record<string, string>): string[] {
  const { cost } = loadCurriculum().room.between;
  const line = { champion: people.champion && cold.includes(people.champion) ? cost.champion : cost.champion_away, legal: cost.legal, rival: cost.rival };
  return EVENTS.filter((kind) => kind !== picked).map((kind) => fillBoard(line[kind], names));
}

/** The same lines for the huddle, read back from the record. */
export function betweenLines(trajectory: Trajectory, made: Made): string[] {
  const { people, names } = betweenCast(trajectory, made.meeting);
  return eventCosts(made.picked, made.cold, people, names);
}
