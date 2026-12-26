'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, TrendingDown } from 'lucide-react';
import { answerEvent, EVENTS, eventPeople, eventTone, type EventKind, type BetweenMeetings as Made, type EventMeeting } from '@/lib/between';
import { DRILL_IDS } from '@/lib/constants';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { Tier } from '@/lib/curriculum/ids';
import { calendarLine, dealCalendar } from '@/lib/deal-calendar';
import { committeeSeats, meetingSpeakers, setUpRoom } from '@/lib/deal-room';
import { fillBoard } from '@/lib/deal-board';
import { dealNames } from '@/lib/deal-people';
import { firstWords } from '@/lib/mutual-plan';
import { splitSpeaker } from '@/lib/reveal';
import { castLookup } from '@/lib/role-archetypes';
import { recordBetween, type Trajectory } from '@/lib/store';
import type { UpdateAppState } from '@/lib/use-app-state';
import { RolePortrait } from '../reveal/role-portrait';
import { SceneBackdrop } from '../scene-backdrop';
import { play } from '../sound';
import { FocusScreen, StepBar } from '../ui';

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

/** The person each event is about. */
const ABOUT = { champion: 'champion', legal: 'legal', rival: 'target' } as const;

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

/** Three things landed, and there is time for one (wave 7). It stands before the huddle and never comes back. */
export function BetweenMeetings({ trajectory, meeting, update, soundOn, onDone }: { trajectory: Trajectory; meeting: EventMeeting; update: UpdateAppState; soundOn: boolean; onDone: () => void }) {
  const curriculum = loadCurriculum();
  const words = curriculum.room.between;
  // Read as the screen opens, so saving the answer never rewrites the notes above it.
  const [opened] = useState(trajectory);
  const { people, inRoom, names, faces } = useMemo(() => betweenCast(opened, meeting), [opened, meeting]);
  const [picked, setPicked] = useState<EventKind | null>(null);
  const [sent, setSent] = useState(false);
  const made = picked ? answerEvent(meeting, picked, people, inRoom) : null;

  const go = () => {
    if (sent) return onDone();
    if (!made) return;
    update((current) => recordBetween(current, opened.id, made));
    setSent(true);
    play('tension', soundOn);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      const kind = EVENTS[Number(event.key) - 1];
      if (kind && !sent) {
        event.preventDefault();
        setPicked(kind);
      } else if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement)) {
        event.preventDefault();
        go();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const calendar = dealCalendar(curriculum, trajectory);
  const roleOf = (kind: EventKind) => {
    const speaker = people[ABOUT[kind]];
    return speaker ? splitSpeaker(speaker).role || speaker : null;
  };
  const portrait = (kind: EventKind, posture: 'open' | 'leaning_in' | 'guarded') => {
    const face = faces[ABOUT[kind]];
    return face && <RolePortrait assignment={face} size="lg" posture={posture} />;
  };

  return (
    <div className="scene relative isolate bg-deep">
      <SceneBackdrop scene="huddle" />
      <FocusScreen
        layout="board"
        top={<StepBar exitHref="/path" center={<span className="t-small font-medium">{fillBoard(words.label, { n: meeting })}</span>} />}
        footer={
          <div className="mx-auto flex w-full max-w-options justify-end">
            <button type="button" onClick={go} disabled={!picked} className="btn-primary sm:w-auto sm:px-10">
              {sent ? words.on : words.send} {sent && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        }
      >
        <div data-between={sent ? 'sent' : 'open'} className="mx-auto flex w-full max-w-options flex-1 flex-col py-6">
          <div className="flex animate-rise flex-col gap-5 rounded-card border border-tableHairline p-5 shadow-sm lit-set lg:my-auto lg:p-8">
            <div className="flex flex-col gap-2">
              <h1 className="t-title">{sent ? words.sent_title : words.title}</h1>
              <p data-between-calendar="" className={`t-body tabular-nums ${calendar.late > 0 ? 'font-medium text-caution-ink' : 'text-slate'}`}>{calendarLine(calendar, curriculum.room.calendar)}</p>
            </div>
            {sent && made ? (
              <ul className="flex flex-col gap-4" role="status">
                <li data-between-result="handled" className="flex items-center gap-4 t-body font-medium text-profit-ink">
                  {portrait(made.picked, 'leaning_in') ?? <Check className="h-5 w-5 shrink-0" aria-hidden="true" />}
                  {fillBoard(words.done[made.picked], names)}
                </li>
                {eventCosts(made.picked, made.cold, people, names).map((line, index) => {
                  const kind = EVENTS.filter((other) => other !== made.picked)[index]!;
                  return (
                    <li key={line} data-between-result="left" className="flex items-center gap-4 border-t border-hairline pt-4 t-body text-leak-ink">
                      {portrait(kind, 'guarded') ?? <TrendingDown className="h-5 w-5 shrink-0" aria-hidden="true" />}
                      {line}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="flex flex-col gap-3" role="group" aria-label={words.title}>
                {EVENTS.map((kind, index) => (
                  <button key={kind} type="button" className="choice" aria-pressed={picked === kind} onClick={() => setPicked(kind)}>
                    <span className={faces[ABOUT[kind]] ? 'keycap hidden sm:grid' : 'keycap'} aria-hidden="true">
                      {index + 1}
                    </span>
                    {portrait(kind, 'open')}
                    <span className="flex min-w-0 flex-col gap-1">
                      <span data-between-who="" className="t-small text-slate">
                        {[roleOf(kind), words.channel[kind]].filter(Boolean).join(' · ')}
                      </span>
                      <span className="t-body">{fillBoard(words.notes[eventTone(opened, meeting, kind)][kind], names)}</span>
                      <span className="t-small font-medium text-forest-ink">{fillBoard(words.answer[kind], names)}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </FocusScreen>
    </div>
  );
}
