'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { SceneBackdrop } from '@/components/scene-backdrop';
import { play } from '@/components/sound';
import { FocusScreen, StepBar } from '@/components/ui';
import type { Curriculum } from '@/lib/curriculum/load';
import type { Tier } from '@/lib/curriculum/ids';
import { dealBrief } from '@/lib/brief';
import { dealBoard, fillBoard } from '@/lib/deal-board';
import { calendarLine, dealCalendar } from '@/lib/deal-calendar';
import { dealEconomics, formatMoneyK } from '@/lib/deal-economics';
import { dealNames } from '@/lib/deal-people';
import { dealTeam } from '@/lib/deal-team';
import { forecastFor } from '@/lib/forecast';
import { CALLS, callQuestions, evidenceCall, vpReply, type CallMeeting, type ForecastCall } from '@/lib/forecast-call';
import type { Trajectory } from '@/lib/store';

/**
 * The forecast call, across the table from your regional VP (deal craft, 2026-12-26: it used to run in the quiz screen).
 * They ask, you answer with what a buyer said, and they answer you back before the next question. The questions, the
 * grading and the record are forecast-call.ts, unchanged.
 */
export function ForecastCallScene({
  curriculum,
  trajectory,
  meeting,
  exitHref,
  soundOn,
  onDone
}: {
  curriculum: Curriculum;
  trajectory: Trajectory;
  meeting: CallMeeting;
  exitHref: string;
  soundOn: boolean;
  onDone: (call: ForecastCall) => void;
}) {
  const { forecast_call: words, vp, deal_card: cardWords } = curriculum.room;
  // Read once as the call opens: the answers never reword the questions still to come.
  const [open] = useState(() => {
    const named = dealNames(curriculum, trajectory);
    return { named, questions: callQuestions(curriculum, trajectory, meeting, (role) => named(role).name) };
  });
  const { named, questions } = open;
  const rvp = dealTeam(curriculum, trajectory, Math.ceil(meeting / 3) as Tier).members.rvp;
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [held, setHeld] = useState(0);
  const line = useRef<HTMLDivElement>(null);
  const question = questions[index]!;
  const isCall = question.id === 'call';
  const right = picked === question.answer;
  const last = index === questions.length - 1;
  const sized = dealBoard(curriculum, trajectory).some((row) => row.signal === 'metrics' && row.state === 'proven');

  const go = () => {
    if (picked === null) return;
    if (!answered) {
      setAnswered(true);
      if (right && !isCall) setHeld(held + 1);
      play(right ? 'tick' : 'tension', soundOn);
      // The VP answers where they asked: on a phone that line is above the cards you just tapped.
      line.current?.scrollIntoView({ block: 'center' });
      return;
    }
    if (last) {
      onDone({ meeting, call: CALLS[picked]!, truth: evidenceCall(curriculum, trajectory).call, backed: held, of: questions.length - 1 });
      return;
    }
    setIndex(index + 1);
    setPicked(null);
    setAnswered(false);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      const number = Number(event.key);
      if (!answered && Number.isInteger(number) && number >= 1 && number <= question.options.length) {
        event.preventDefault();
        setPicked(number - 1);
      } else if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement)) {
        event.preventDefault();
        go();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="scene relative isolate bg-deep">
      <SceneBackdrop scene="huddle" />
      <FocusScreen
        layout="board"
        top={<StepBar exitHref={exitHref} center={<span className="t-small font-medium text-ink">{fillBoard(vp.after, { n: meeting })}</span>} />}
        footer={
          <div className="mx-auto flex w-full max-w-options justify-end">
            <button type="button" data-call-cta="" onClick={go} disabled={picked === null} className="btn-primary sm:w-auto sm:px-10">
              {answered ? (last ? vp.see : vp.on) : isCall ? vp.press_call : vp.press} {answered && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        }
      >
        <div data-forecast-scene={answered ? 'answered' : 'asked'} className="mx-auto flex w-full max-w-options flex-1 flex-col py-6">
          <section key={question.id} aria-label={words.title} className="lit-set flex animate-rise flex-col gap-6 rounded-card border border-tableHairline p-5 shadow-sm lg:my-auto lg:p-8">
            <div className="flex flex-col gap-1">
              <p className="t-small font-medium text-ink">{dealBrief(curriculum, trajectory).account.name}</p>
              <p data-call-deal="" className="t-small tabular-nums text-slate">
                {sized ? fillBoard(cardWords.y1, { amount: formatMoneyK(dealEconomics(curriculum, trajectory).yearOneK) }) : cardWords.year_open} · {forecastFor(curriculum, trajectory).label} ·{' '}
                {calendarLine(dealCalendar(curriculum, trajectory), curriculum.room.calendar)}
              </p>
            </div>
            <div ref={line} data-vp="" className="flex items-start gap-4">
              <RolePortrait assignment={rvp.assignment} size="xl" posture={answered ? (right ? 'leaning_in' : 'guarded') : 'open'} />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="t-small text-slate">
                  <span className="font-medium text-ink">{rvp.shortName}</span> · {rvp.title}
                </p>
                <h1 className={answered ? 't-small font-medium text-slate' : 't-spoken text-ink'}>{question.prompt}</h1>
                <div aria-live="polite">
                  {answered && (
                    <p data-vp-reply={right ? 'right' : 'wrong'} className="t-spoken animate-rise text-ink">
                      {vpReply(curriculum, question, picked!, (role) => named(role).name)}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3" role="group" aria-label={question.prompt}>
              {question.options.map((option, optionIndex) => {
                const evidence = question.evidence[optionIndex];
                const who = evidence ? named(evidence.role) : null;
                const verdict = !answered ? undefined : optionIndex === question.answer ? 'right' : optionIndex === picked ? 'wrong' : undefined;
                const [call, ...reason] = option.split('. ');
                return (
                  <button
                    key={option}
                    type="button"
                    className="choice"
                    data-evidence={evidence ? 'buyer' : isCall ? 'call' : 'gap'}
                    aria-pressed={picked === optionIndex}
                    data-state={verdict}
                    disabled={answered}
                    onClick={() => setPicked(optionIndex)}
                  >
                    <span className={who?.face ? 'keycap hidden sm:grid' : 'keycap'} aria-hidden="true">
                      {optionIndex + 1}
                    </span>
                    {who?.face && <RolePortrait assignment={who.face} size="md" />}
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      {evidence && who ? (
                        <>
                          <span className="t-small font-medium text-slate">
                            {fillBoard(vp.source, { name: who.name, n: evidence.meeting })}
                            {verdict && <Verdict right={verdict === 'right'} words={vp} />}
                          </span>
                          <span className="t-body text-ink">“{evidence.quote}”</span>
                        </>
                      ) : isCall ? (
                        <>
                          <span className="t-body font-medium text-ink">{call}</span>
                          <span className="t-small text-slate">{reason.join('. ')}</span>
                        </>
                      ) : (
                        <span className="t-body text-charcoal">
                          {option}
                          {verdict && <Verdict right={verdict === 'right'} words={vp} />}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </FocusScreen>
    </div>
  );
}

function Verdict({ right, words }: { right: boolean; words: { holds: string; fails: string } }) {
  return <span className={`t-small font-medium ${right ? 'text-profit-ink' : 'text-leak-ink'}`}> · {right ? words.holds : words.fails}</span>;
}
