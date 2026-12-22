'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { briefFaces } from '@/components/brief/brief-people';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { Eyebrow, SurfaceCard } from '@/components/ui';
import { dealBrief } from '@/lib/brief';
import type { Curriculum } from '@/lib/curriculum/load';
import { signalDefinitions } from '@/lib/curriculum/load';
import { fillBoard } from '@/lib/deal-board';
import { calendarLine, dealCalendar } from '@/lib/deal-calendar';
import { formatMoneyK } from '@/lib/deal-economics';
import type { Ending } from '@/lib/deal-life';
import { lossReview } from '@/lib/loss-review';
import type { Trajectory } from '@/lib/store';

/** A deal that was not won, on one page: the last call, where it turned, and what to change on the next account. */
export function LossReview({ curriculum, trajectory, ending }: { curriculum: Curriculum; trajectory: Trajectory; ending: Ending }) {
  const words = curriculum.room.loss_review;
  const review = lossReview(curriculum, trajectory, ending);
  const brief = dealBrief(curriculum, trajectory);
  const faces = briefFaces(curriculum, trajectory, brief);
  const named = review.from?.split(', ')[0] ?? null;
  const face = named ? (faces[named] ?? (review.from ? faces[review.from] : undefined)) : undefined;
  const caller = review.from ? (review.from.includes(', ') ? named! : (face?.firstName ?? review.from)) : brief.account.name;
  const labels = Object.fromEntries(signalDefinitions(curriculum).map((signal) => [signal.id, signal.label]));
  return (
    <SurfaceCard data-loss-review={ending.kind} aria-label={curriculum.room.forecast[ending.kind]} className="flex flex-col gap-6 py-6 shadow-sm lg:p-8">
      <div className="flex flex-col gap-2">
        <Eyebrow className="tabular-nums text-leak-ink">
          {brief.account.name} · Meeting {ending.meeting} · {calendarLine(dealCalendar(curriculum, trajectory), curriculum.room.calendar)}
        </Eyebrow>
        <h1 className="t-page-title font-medium text-ink">{curriculum.room.forecast[ending.kind]}</h1>
        <p data-loss-cost="" className="t-body font-medium tabular-nums text-charcoal">
          {review.lostK !== null ? fillBoard(words.cost, { amount: formatMoneyK(review.lostK) }) : words.unsized}
        </p>
      </div>
      <div className="flex items-start gap-3 border-t border-hairline pt-5">
        {face && <RolePortrait assignment={face} size="md" />}
        <div className="flex min-w-0 flex-col gap-1">
          <p className="t-small font-medium text-slate">{fillBoard(words.from, { name: caller })}</p>
          <p className="t-spoken text-ink">“{review.said}”</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 border-t border-hairline pt-5 lg:grid-cols-2 lg:gap-8">
        <div className="flex flex-col gap-3">
          <h2 className="t-small font-medium text-ink">{words.turned}</h2>
          <ul className="flex flex-col gap-3">
            {review.turned.map((row) => (
              <li key={row.meeting} data-loss-turn={row.outcome} className="flex flex-col gap-0.5">
                <span className="t-body font-medium text-ink">
                  Meeting {row.meeting} · {row.title}
                </span>
                <span className={`t-small font-medium ${row.outcome === 'lost' ? 'text-leak-ink' : 'text-caution-ink'}`}>
                  {row.outcome === 'lost' ? words.lost : words.soft}
                  {row.open.length > 0 && ` · ${fillBoard(words.missed, { signals: row.open.map((signal) => labels[signal]).join(', ') })}`}
                </span>
              </li>
            ))}
          </ul>
        </div>
        {review.habit && (
          <div data-loss-habit="" className="flex flex-col gap-3">
            <h2 className="t-small font-medium text-ink">{words.next}</h2>
            <div className="flex flex-col gap-0.5">
              <p className="t-body font-medium text-ink">{review.habit.next}</p>
              <p className="t-small font-medium text-slate">{review.habit.label}</p>
            </div>
          </div>
        )}
      </div>
      <Link href="/start" data-loss-cta="" className="btn-primary w-full sm:w-auto sm:self-start sm:px-8">
        {words.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </SurfaceCard>
  );
}
