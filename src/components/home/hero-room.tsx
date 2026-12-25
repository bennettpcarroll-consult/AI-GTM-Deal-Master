'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BuyerQuote } from '@/components/ui';
import type { FigurePose } from '@/lib/figures';
import { Actor, Backdrop, Camera, farSeat, nearSeat, prefersCalm, Table, type RoomImage } from './stage';
import { PrimaryCta } from './resume-link';

export type Seat = 'elena' | 'malcolm' | 'denise' | 'hiroshi';
type Mood = Partial<Record<Seat, FigurePose>>;

interface Answer {
  text: string;
  by: Seat;
  reply: string;
  lesson: string;
  mood: Mood;
  strong?: boolean;
  walks?: boolean;
}
interface Beat {
  who: Seat;
  enter?: string;
  line: string;
  task: string[];
  mood: Mood;
  think: Record<Seat, string>;
  map?: Record<Seat, { says: string; reply: string; lesson: string }>;
  moves?: Answer[];
}
export interface HeroRoomProps {
  headline: string[];
  /** What you get, in one line under the headline. */
  promise: string;
  enter: string;
  room: RoomImage;
  people: Record<Seat, { person: number; name: string; role: string; veto?: string }>;
  script: {
    blocker: string;
    progress: string;
    start_here: string;
    start_with: string;
    beats: Beat[];
    end: Record<'show' | 'again' | 'won' | 'held' | 'lost' | 'won_note' | 'some_note' | 'none_note', string>;
  };
}

/** Left to right round the table; a thought opens in the gap beside its owner. */
const SEATS: { id: Seat; x: number; near: boolean; thought: number }[] = [
  { id: 'elena', x: 21, near: true, thought: 32.4 },
  { id: 'malcolm', x: 43, near: false, thought: 32.4 },
  { id: 'denise', x: 57, near: false, thought: 67.6 },
  { id: 'hiroshi', x: 79, near: true, thought: 67.6 }
];
const FACE_Y = 46;
const POSES: FigurePose[] = ['listening', 'leaning-in', 'guarded', 'checking-out', 'speaking'];

type Step =
  /** Map: hear each person, then choose who to start with. */
  | { kind: 'map'; heard?: Seat }
  | { kind: 'moves' }
  | { kind: 'said'; text: string }
  | { kind: 'reply'; answer: Answer; lesson: boolean; next: boolean }
  | { kind: 'end'; answer: Answer };

/**
 * The front door is a meeting you play (Benney, 2026-12-23): map the room, diagnose it, set the strategy. A demo: it
 * saves nothing and picks no path; the way in is setup.
 */
export function HeroRoom({ headline, promise, enter, room, people, script }: HeroRoomProps) {
  const [beat, setBeat] = useState(0);
  const [step, setStep] = useState<Step>({ kind: 'map' });
  const [mood, setMood] = useState<Record<Seat, FigurePose>>({ elena: 'listening', malcolm: 'checking-out', denise: 'listening', hiroshi: 'speaking' });
  const [first, setFirst] = useState<Seat>('hiroshi');
  const [thought, setThought] = useState<Seat | null>(null);
  const [gone, setGone] = useState(false);
  const [wins, setWins] = useState(0);
  const [warm, setWarm] = useState<FigurePose[]>([]);
  const [glance, setGlance] = useState<Seat | null>(null);
  const timers = useRef<number[]>([]);
  const touched = useRef(false);
  const act = script.beats[beat]!;

  const clear = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);
  const after = useCallback((ms: number, run: () => void) => {
    timers.current.push(window.setTimeout(run, prefersCalm() ? Math.min(ms, 60) : ms));
  }, []);

  // The other poses arrive once the page has loaded, or at the first touch: on a slow phone they would hold up the
  // paintings already on their way. Left alone, the room lets one thought slip: people can be read.
  useEffect(() => {
    let load = 0;
    const settle = () => {
      load = window.setTimeout(() => setWarm(POSES), 1500);
    };
    if (document.readyState === 'complete') settle();
    else window.addEventListener('load', settle, { once: true });
    after(4500, () => {
      if (touched.current) return;
      setThought('elena');
      setGlance('elena');
      after(3200, () => {
        if (touched.current) return;
        setThought(null);
        setGlance(null);
      });
    });
    return () => {
      window.removeEventListener('load', settle);
      window.clearTimeout(load);
      clear();
    };
  }, [after, clear]);

  const touch = () => {
    touched.current = true;
    setWarm(POSES);
    setGlance(null);
  };
  const shift = (who: Seat, change: Mood) => {
    setFirst(who);
    setMood((was) => ({ ...was, ...change }));
  };

  const open = (index: number) => {
    clear();
    touch();
    const next = script.beats[index]!;
    setBeat(index);
    setThought(null);
    shift(next.who, next.mood);
    setStep(next.map ? { kind: 'map' } : { kind: 'moves' });
  };
  const hear = (who: Seat) => {
    clear();
    touch();
    setThought(who);
    shift(who, { elena: 'listening', denise: 'listening', hiroshi: 'listening', malcolm: 'checking-out', [who]: 'speaking' });
    setStep({ kind: 'map', heard: who });
  };
  const say = (answer: Answer) => {
    clear();
    touch();
    setThought(null);
    setStep({ kind: 'said', text: answer.text });
    after(1150, () => {
      if (answer.strong) setWins((count) => count + 1);
      shift(answer.by, answer.mood);
      setStep({ kind: 'reply', answer, lesson: false, next: false });
      after(900, () => setStep({ kind: 'reply', answer, lesson: true, next: !answer.walks }));
      if (!answer.walks) return;
      after(1600, () => shift('malcolm', { malcolm: 'leaving' }));
      after(3100, () => {
        setGone(true);
        setStep({ kind: 'reply', answer, lesson: true, next: true });
      });
    });
  };
  const startWith = (who: Seat) => {
    const { reply, lesson } = act.map![who];
    const strong = who === script.blocker;
    say({ text: script.start_with.replace('{name}', people[who].name), by: who, reply, lesson, strong, mood: { malcolm: strong ? 'leaning-in' : 'checking-out', ...(strong ? {} : { [who]: 'listening' }) } });
  };
  const again = () => {
    setWins(0);
    setGone(false);
    open(0);
  };

  const speaker = step.kind === 'reply' ? step.answer.by : step.kind === 'map' && step.heard ? step.heard : act.who;
  const looking = glance ?? (step.kind === 'end' ? null : speaker);
  const seat = SEATS.find(({ id }) => id === looking);
  const air = step.kind === 'reply' ? (step.answer.strong ? 'warm' : 'cold') : step.kind === 'end' ? (step.answer.strong ? 'warm' : 'cold') : 'even';
  const who = people[speaker];
  const line = step.kind === 'reply' ? step.answer.reply : step.kind === 'map' && step.heard ? act.map![step.heard].says : act.line;
  // The veto is yours to find: it shows only once you have chosen who to start with.
  const veto = beat > 0 || step.kind === 'reply';
  const verdict = step.kind !== 'end' ? '' : wins === script.beats.length ? script.end.won : step.answer.strong ? script.end.held : script.end.lost;
  const note = wins === script.beats.length ? script.end.won_note : wins ? script.end.some_note.replace('{wins}', String(wins)) : script.end.none_note;
  const camera = { at: seat?.x ?? 50, close: Boolean(seat) };

  return (
    <section className="fd-room" data-hero-room="" data-air={air} data-hero-step={step.kind} aria-label="Play the meeting">
      <Camera {...camera}>
        <Backdrop image={room} lazy={false} first />
      </Camera>
      <div className="fd-title">
        <h1 className="t-display fd-marque">
          {headline[0]} <br />
          {headline[1]}
        </h1>
        <p className="t-heading fd-promise">{promise}</p>
      </div>
      <Camera {...camera}>
        {SEATS.map(({ id, x, near }, index) => (
          <Actor
            key={id}
            person={people[id].person}
            angle={near ? 'side' : 'front'}
            frame={near ? nearSeat(x) : farSeat(x)}
            mirrored={id === 'hiroshi'}
            pose={mood[id]}
            delay={id === first ? 0 : 140 + index * 120}
            away={gone && id === 'malcolm'}
            warm={id === 'malcolm' && warm.length ? [...warm, 'leaving'] : warm}
            lazy={false}
          />
        ))}
        <Table lazy={false} />
        {SEATS.map(({ id, x, thought: beside }) => (
          <span key={id} hidden={gone && id === 'malcolm'}>
            <button
              type="button"
              className="fd-face"
              style={{ left: `${x}%`, top: `${FACE_Y}%` }}
              aria-label={`What is ${people[id].name} thinking?`}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'mouse') return;
                touch();
                setThought(id);
              }}
              onPointerLeave={(event) => event.pointerType === 'mouse' && setThought(null)}
              onClick={() => {
                if (step.kind === 'map') return hear(id);
                touch();
                setThought((was) => (was === id ? null : id));
              }}
            />
            <span className="fd-thought t-spoken" data-on={thought === id && step.kind !== 'end' ? '' : undefined} data-side={beside > x ? 'right' : 'left'} style={{ left: `${beside}%`, top: `${FACE_Y + 4}%` }} role="status">
              {thought === id && step.kind !== 'end' ? act.think[id] : ''}
            </span>
          </span>
        ))}
      </Camera>
      <div className="fd-shade" />

      <div className="fd-talk">
        {step.kind !== 'end' && (
          <p className="t-body flex flex-wrap justify-center gap-2" data-hero-speaker="">
            {step.kind === 'said' ? (
              <span className="font-medium">You</span>
            ) : (
              <>
                <span className="font-medium">{who.name}</span>
                <span>{who.role}</span>
                {veto && who.veto && <span className="font-medium text-leak-ink">{who.veto}</span>}
              </>
            )}
          </p>
        )}
        <div className="fd-line" aria-live="polite">
          <div key={`${beat}-${step.kind}-${speaker}`} className="animate-rise">
            {step.kind === 'end' ? <p className="fd-verdict">{verdict}</p> : <BuyerQuote embedded>{step.kind === 'said' ? step.text : line}</BuyerQuote>}
          </div>
        </div>
        <p className="fd-task t-body text-slate">
          {(step.kind === 'map' || step.kind === 'moves') && (
            <>
              <span className="font-medium text-forest">{act.task[0]}</span> {act.task[1]} <span className="hidden whitespace-nowrap sm:inline">({script.progress.replace('{n}', String(beat + 1))})</span>
            </>
          )}
          {step.kind === 'reply' && step.lesson && <span className="inline-block animate-rise">{step.answer.lesson}</span>}
          {step.kind === 'end' && note}
        </p>

        <div className="fd-moves cascade" data-hero-moves={step.kind}>
          {step.kind === 'map' &&
            SEATS.map(({ id }) => {
              const on = step.heard === id;
              return (
                <button
                  key={id}
                  type="button"
                  className="fd-move"
                  data-seat={id}
                  data-on={on ? '' : undefined}
                  aria-label={on ? `Start with ${people[id].name}` : `Hear ${people[id].name}, ${people[id].role}`}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'mouse') return;
                    touch();
                    setThought(id);
                  }}
                  onClick={() => (on ? startWith(id) : hear(id))}
                >
                  <span className="block font-medium">{people[id].name}</span>
                  <span className="fd-role block">{on ? script.start_here : people[id].role}</span>
                </button>
              );
            })}
          {step.kind === 'moves' &&
            act.moves!.map((move) => (
              <button key={move.text} type="button" className="fd-move" onClick={() => say(move)}>
                {move.text}
              </button>
            ))}
          {step.kind === 'reply' && step.next && (
            <button type="button" className="btn-primary w-auto" onClick={() => (script.beats[beat + 1] ? open(beat + 1) : setStep({ kind: 'end', answer: step.answer }))}>
              {script.beats[beat + 1]?.enter ?? script.end.show}
            </button>
          )}
          {step.kind === 'end' && (
            <>
              <PrimaryCta className="btn-primary w-auto" start={enter} />
              <button type="button" className="btn-quiet min-h-14" onClick={again}>
                {script.end.again}
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
