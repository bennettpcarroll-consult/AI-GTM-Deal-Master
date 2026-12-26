'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FaceStrip } from '@/components/face-strip';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { SurfaceCard } from '@/components/ui';
import { stampArt } from '@/lib/art';
import { dealBrief } from '@/lib/brief';
import type { Curriculum } from '@/lib/curriculum/load';
import { dealBoard, fillBoard } from '@/lib/deal-board';
import { calendarLine, dealCalendar } from '@/lib/deal-calendar';
import { formatMoneyK } from '@/lib/deal-economics';
import { dealNames, dealPeople, yearOneSigner } from '@/lib/deal-people';
import { dealProof } from '@/lib/deal-proof';
import { forecastAccuracy } from '@/lib/forecast-call';
import { firstWords } from '@/lib/mutual-plan';
import type { Trajectory } from '@/lib/store';

/** Everything the page of a won deal says, read from the deal that was played. */
export function winReview(curriculum: Curriculum, trajectory: Trajectory) {
  const words = curriculum.room.win;
  const proof = dealProof(curriculum, trajectory);
  const board = dealBoard(curriculum, trajectory);
  const calendar = dealCalendar(curriculum, trajectory);
  const named = dealNames(curriculum, trajectory);
  const signer = yearOneSigner(curriculum, trajectory);
  const proved = dealPeople(curriculum, trajectory);
  const signed = signer ? (proved.find((person) => person.speaker === signer) ?? { speaker: signer, ...named(signer), veto: false }) : null;
  // The champion's own case for the deal; the signer's words where no champion was proven.
  const champion = board.some((row) => row.signal === 'champion' && row.state === 'proven') ? firstWords(trajectory.sessions, 'champion') : undefined;
  const said = champion ? { by: champion.speakerRole, quote: champion.content, champion: true } : proof.signer ? { by: proof.signer.by, quote: proof.signer.quote, champion: false } : null;
  const calls = forecastAccuracy([trajectory]);
  const { price } = proof;
  const discount = price?.economics.discountPct ?? 0;
  return {
    late: calendar.late > 0,
    amount: price ? { year: formatMoneyK(price.economics.yearOneK), three: formatMoneyK(price.economics.threeYearK) } : null,
    signer,
    people: [...(signed ? [signed] : []), ...proved.filter((person) => person.speaker !== signer)].slice(0, 4),
    said: said && { ...said, ...named(said.by) },
    facts: [
      { id: 'price', label: words.price, value: price?.conceded ? fillBoard(words.conceded, { pct: discount }) : price?.traded ? words.traded : price?.held ? words.held : words.none, good: !price?.conceded },
      { id: 'quarter', label: words.quarter, value: calendarLine(calendar, curriculum.room.calendar), good: calendar.late === 0 },
      { id: 'forecast', label: words.forecast, value: calls.of > 0 ? fillBoard(words.calls, calls) : words.no_calls, good: calls.right === calls.of },
      { id: 'proof', label: words.proof, value: fillBoard(curriculum.room.deal_card.proven_of, { n: board.filter((row) => row.state === 'proven').length, total: board.length }), good: true }
    ]
  };
}

/**
 * A won deal, on one page (deal craft, 2026-12-26: twelve meetings used to end on a quiz score). The money, who signed, what they said, and how you sold it. The loss review's twin, and it stays on the
 * Deal page. The review screen adds its score.
 */
export function WinReview({ curriculum, trajectory, score }: { curriculum: Curriculum; trajectory: Trajectory; score?: number }) {
  const words = curriculum.room.win;
  const review = winReview(curriculum, trajectory);
  return (
    <SurfaceCard data-win-review={review.late ? 'late' : 'on_time'} aria-label={words.title} className="cascade flex flex-col gap-6 py-6 shadow-sm lg:p-8">
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <p className={`t-small font-medium ${review.late ? 'text-caution-ink' : 'text-profit-ink'}`}>{review.late ? words.late : words.title}</p>
            <h1 className="t-page-title text-ink">{dealBrief(curriculum, trajectory).account.name}</h1>
          </div>
          {/* The desk approved it, late or not. The slipped stamp reads "at risk", which a signed deal is not. */}
          <img data-desk-stamp="approved" {...stampArt('approved')} alt="" aria-hidden="true" className="desk-stamp-art animate-pop" />
        </div>
        {review.amount && (
          <p data-win-amount="" className="t-heading tabular-nums text-ink">
            {fillBoard(curriculum.room.deal_brief.price, review.amount)} <span className="t-small text-slate">{curriculum.room.deal_brief.simulated}</span>
          </p>
        )}
      </div>
      {review.said && (
        <figure data-win-said="" className="flex flex-col gap-3 border-t border-hairline pt-5">
          <blockquote className="t-spoken max-w-stage text-ink">“{review.said.quote}”</blockquote>
          <figcaption className="flex items-center gap-3 t-small text-slate">
            {review.said.face && <RolePortrait assignment={review.said.face} size="lg" posture="leaning_in" />}
            {fillBoard(review.said.champion ? words.said : words.said_signer, { name: review.said.name })}
          </figcaption>
        </figure>
      )}
      {review.people.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-hairline pt-5">
          <h2 className="t-small font-medium text-ink">{words.who}</h2>
          <FaceStrip
            label={words.who}
            people={review.people.map((person) => ({
              key: person.speaker,
              name: person.name,
              role: person.role,
              face: person.face,
              ...(person.speaker === review.signer ? { note: words.signs, tone: 'profit' as const } : person.veto ? { note: words.veto } : {})
            }))}
          />
        </div>
      )}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-hairline pt-5 lg:grid-cols-4">
        {review.facts.map((fact) => (
          <div key={fact.id} data-win-fact={fact.id} className="flex min-w-0 flex-col gap-0.5">
            <dt className="t-small text-slate">{fact.label}</dt>
            <dd className={`t-body font-medium tabular-nums ${fact.good ? 'text-ink' : 'text-caution-ink'}`}>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-3 border-t border-hairline pt-5 sm:flex-row sm:items-center">
        <Link href="/deal" data-win-cta="" className="btn-primary w-full sm:w-auto sm:px-8">
          {words.brief} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link href="/start" className="btn-quiet w-full sm:w-auto">
          {words.next}
        </Link>
        {score !== undefined && <p className="t-small tabular-nums text-slate sm:ml-auto">{fillBoard(words.review, { n: score })}</p>}
      </div>
    </SurfaceCard>
  );
}
