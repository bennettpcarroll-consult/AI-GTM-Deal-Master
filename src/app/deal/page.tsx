'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight, Download } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { briefFaces } from '@/components/brief/brief-people';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { Eyebrow, Loading, SurfaceCard } from '@/components/ui';
import { dealBrief } from '@/lib/brief';
import { loadCurriculum, signalDefinitions } from '@/lib/curriculum/load';
import type { SignalId } from '@/lib/curriculum/ids';
import { fillBoard } from '@/lib/deal-board';
import { calendarLine, dealCalendar } from '@/lib/deal-calendar';
import { formatMoneyK, overLimitLine } from '@/lib/deal-economics';
import { moneyWorking } from '@/lib/deal-stakes';
import { dealFilm, dealProof, type FilmFrame } from '@/lib/deal-proof';
import { forecastFor } from '@/lib/forecast';
import { forecastAccuracy } from '@/lib/forecast-call';
import { useAppState } from '@/lib/use-app-state';

const TONE = { won: 'text-profit-ink', soft: 'text-caution-ink', lost: 'text-leak-ink' } as const;

/** The deal on one page for a sales manager, and the film it was written from (deal-proof.ts). Only the page prints. */
export default function DealPage() {
  const { state } = useAppState();
  if (!state) return <Loading />;
  const curriculum = loadCurriculum();
  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const words = curriculum.room.deal_brief;
  if (!trajectory || !trajectory.sessions.some((session) => session.mode === 'drill')) {
    return (
      <AppShell state={state} trajectory={trajectory}>
        <WorkspacePage>
          <PageShellHeader title={words?.title ?? 'Deal brief'} />
          {words && <p className="t-body text-slate">{words.empty}</p>}
          <Link href={trajectory ? '/path' : '/start'} className="btn-primary self-start sm:px-10">
            Back to my path
          </Link>
        </WorkspacePage>
      </AppShell>
    );
  }

  const account = dealBrief(curriculum, trajectory);
  const faces = briefFaces(curriculum, trajectory, account);
  const who = (speaker: string) => {
    const [named, ...rest] = speaker.split(', ');
    return rest.length > 0 ? { name: named!, role: rest.join(', ') } : { name: faces[speaker]?.firstName ?? null, role: speaker };
  };
  const byline = (speaker: string) => {
    const { name, role } = who(speaker);
    return name ? `${name}, ${role}` : role;
  };
  const labels = Object.fromEntries(signalDefinitions(curriculum).map((signal) => [signal.id, signal.label])) as Record<SignalId, string>;
  const proof = dealProof(curriculum, trajectory);
  const film = dealFilm(curriculum, trajectory);
  const { practise, price, signer } = proof;
  const planWords = curriculum.room.plan;
  const callWords = curriculum.room.forecast_call;
  const squeezes = price ? price.held + price.traded + price.conceded : 0;
  const signs = signer ? who(signer.by) : null;
  const vetoName = proof.veto.name ?? faces[proof.veto.role]?.firstName ?? null;

  return (
    <AppShell state={state} trajectory={trajectory}>
      <WorkspacePage>
        <PageShellHeader
          title={words.title}
          actions={
            <button type="button" onClick={() => window.print()} className="btn-quiet">
              <Download className="h-4 w-4" aria-hidden="true" /> {words.export}
            </button>
          }
        />
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <SurfaceCard data-brief-page="" aria-label={words.title} className="print-memo flex flex-col gap-5 py-6 shadow-sm lg:col-span-7 lg:p-8">
            <div className="flex flex-col gap-1">
              <h2 className="t-heading text-ink">{account.account.name}</h2>
              <p className="t-small tabular-nums text-slate">
                {curriculum.clusters[trajectory.clusterId].display_name} · {forecastFor(curriculum, trajectory).label} · {calendarLine(dealCalendar(curriculum, trajectory), curriculum.room.calendar)}
              </p>
            </div>

            <div data-practise="" className="flex flex-col gap-1 rounded-panel bg-forest-soft/60 p-4">
              <Eyebrow className="text-forest-ink">{words.practise_title}</Eyebrow>
              {practise ? (
                <>
                  <p className="t-body font-medium text-ink">{practise.label}</p>
                  <p className="t-body text-charcoal">{practise.next}</p>
                  <p className="t-small tabular-nums text-slate">
                    {practise.meetings.length === 0 ? words.needed : fillBoard(practise.meetings.length === 1 ? words.seen : words.seen_many, { list: practise.meetings.join(', ') })}
                  </p>
                </>
              ) : (
                <p className="t-body text-charcoal">{words.clean}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 print:grid-cols-2">
              <Block title={words.price_title}>
                {price ? (
                  <>
                    <p className="t-body font-medium tabular-nums text-ink">{fillBoard(words.price, { year: formatMoneyK(price.economics.yearOneK), three: formatMoneyK(price.economics.threeYearK) })}</p>
                    <p className="t-small tabular-nums text-slate">
                      {[price.economics.discountPct > 0 ? fillBoard(words.off, { pct: price.economics.discountPct }) : null, squeezes > 0 ? fillBoard(words.held, { n: price.held, of: squeezes }) : null, words.simulated].filter(Boolean).join(' · ')}
                    </p>
                    <p data-money-working="" className="t-small tabular-nums text-charcoal">{moneyWorking(price.economics, curriculum.room.stakes.working)}</p>
                  </>
                ) : (
                  <p className="t-small text-slate">{words.unsized}</p>
                )}
              </Block>
              <Block title={words.signers_title}>
                {signs ? (
                  <p className="t-body font-medium text-ink">
                    {signs.name ? fillBoard(words.signs, { name: signs.name, role: signs.role }) : fillBoard(words.signs_role, { role: signs.role })}
                    {price?.economics.signingLimitK ? fillBoard(words.limit, { limit: formatMoneyK(price.economics.signingLimitK) }) : ''}.
                  </p>
                ) : (
                  <p className="t-small text-slate">{words.no_signer}</p>
                )}
                {signs && price?.economics.coSigned && <p className="t-small text-slate">{fillBoard(words.cosign, { signer: price.economics.coSigner })}</p>}
                {signs && price?.economics.overLimit && <p className="t-small text-slate">{overLimitLine(price.economics, curriculum.room.deal_desk)}.</p>}
                <p className="t-small text-slate">{vetoName ? fillBoard(words.veto, { name: `${vetoName}, ${proof.veto.role},` }) : fillBoard(words.veto_role, { role: proof.veto.role })}.</p>
              </Block>
            </div>

            <Block title={words.plan_title}>
              <ol className="flex flex-col gap-2">
                {proof.plan.rows.map((row) => (
                  <li key={row.step} className="grid grid-cols-1 gap-x-4 sm:grid-cols-4 print:grid-cols-4">
                    <span className="t-small font-medium text-ink">{planWords.steps[row.step]}</span>
                    <span className="t-small text-charcoal sm:col-span-3 print:col-span-3">
                      {row.quote ? (
                        <>
                          “{row.quote}” <span className="text-slate">{byline(row.owner!)}</span>
                        </>
                      ) : (
                        <span className="text-slate">{words.unsaid}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ol>
              {proof.plan.agreed?.late && <p className="t-small font-medium text-leak-ink">{planWords.late[proof.plan.agreed.late as 'test' | 'legal' | 'approvals'].replace('{n}', String(proof.plan.agreed.slip))}</p>}
            </Block>

            {proof.said.length > 0 && (
              <Block title={words.said_title}>
                <ul className="flex flex-col gap-2">
                  {proof.said.map((row) => (
                    <li key={row.signal} className="grid grid-cols-1 gap-x-4 sm:grid-cols-4 print:grid-cols-4">
                      <span className="t-small font-medium text-ink">{row.label}</span>
                      <span className="t-small text-charcoal sm:col-span-3 print:col-span-3">
                        “{row.quote}” <span className="text-slate">{byline(row.by)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </Block>
            )}

            {proof.calls.length > 0 && (
              <Block title={words.calls_title}>
                {proof.calls.map((call) => (
                  <p key={call.meeting} className={`t-small font-medium tabular-nums ${call.call === call.truth ? 'text-profit-ink' : 'text-leak-ink'}`}>
                    {fillBoard(words.call, { n: call.meeting, call: callWords.names[call.call], truth: callWords.names[call.truth] })}
                  </p>
                ))}
                <p className="t-small tabular-nums text-slate">{fillBoard(callWords.accuracy, forecastAccuracy([trajectory]))}</p>
              </Block>
            )}
          </SurfaceCard>

          <section data-deal-film="" aria-label={words.film_title} className="flex flex-col gap-4 print:hidden lg:col-span-5">
            <h2 className="t-heading text-ink">{words.film_title}</h2>
            <ol className="flex flex-col">
              {film.map((frame) => (
                <Frame key={frame.key} frame={frame} labels={labels} byline={byline} />
              ))}
            </ol>
          </section>
        </div>
        <Link href="/path" className="btn-primary self-start print:hidden sm:w-auto sm:px-10">
          {words.back} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </WorkspacePage>
    </AppShell>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 border-t border-hairline pt-4">
      <Eyebrow>{title}</Eyebrow>
      {children}
    </div>
  );
}

/** One frame of the film. Read only: a move stands. */
function Frame({ frame, labels, byline }: { frame: FilmFrame; labels: Record<SignalId, string>; byline: (speaker: string) => string }) {
  const { deal_brief: words, forecast_call: callWords } = loadCurriculum().room;
  if (frame.kind !== 'meeting') {
    const right = frame.kind === 'call' && frame.call.call === frame.call.truth;
    return (
      <li data-frame={frame.kind} className="flex flex-col gap-0.5 border-l-2 border-hairline pb-5 pl-4">
        <span className="t-small font-medium tabular-nums text-slate">{fillBoard(frame.kind === 'call' ? words.call_frame : words.between, { n: frame.n })}</span>
        <span className={`t-small ${frame.kind === 'between' ? 'text-charcoal' : right ? 'text-profit-ink' : 'text-leak-ink'}`}>
          {frame.kind === 'between' ? words.picked[frame.picked] : fillBoard(right ? callWords.matched : callWords.result, { call: callWords.names[frame.call.call], truth: callWords.names[frame.call.truth] })}
        </span>
      </li>
    );
  }
  return (
    <li data-frame="meeting" data-outcome={frame.outcome} className={`flex flex-col gap-1 border-l-2 pb-5 pl-4 ${frame.outcome === 'won' ? 'border-profit' : 'border-leak'}`}>
      <span className="flex items-baseline justify-between gap-3">
        <span className="t-body font-medium text-ink">
          <span className="tabular-nums">{frame.n}</span> · {frame.title}
        </span>
        <span className={`t-small shrink-0 font-medium ${TONE[frame.outcome]}`}>{words[frame.outcome]}</span>
      </span>
      {frame.proved.length > 0 && <span className="t-small text-slate">{fillBoard(words.proved, { signals: frame.proved.map((signal) => labels[signal]).join(', ') })}</span>}
      {frame.line && (
        <span className="t-small text-charcoal">
          “{frame.line.text}” <span className="text-slate">{byline(frame.line.by)}</span>
        </span>
      )}
      {frame.missed && <span className="t-small font-medium text-caution-ink">{fillBoard(words.missed, { label: frame.missed })}</span>}
      {frame.moved !== 0 && frame.signature !== null && (
        <span className={`t-small font-medium tabular-nums ${frame.moved > 0 ? 'text-leak-ink' : 'text-profit-ink'}`}>{fillBoard(frame.moved > 0 ? words.later : words.sooner, { week: frame.signature })}</span>
      )}
    </li>
  );
}
