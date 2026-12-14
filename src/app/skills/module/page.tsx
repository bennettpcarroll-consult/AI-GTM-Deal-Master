'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { QuestionFlow } from '@/components/question-flow';
import { FocusScreen, Loading } from '@/components/ui';
import { loadCurriculum } from '@/lib/curriculum/load';
import { dayKey, recordActivity } from '@/lib/engagement';
import { moduleById, type MarketModule } from '@/lib/modules';
import { recordModule } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

type Phase = 'read' | 'decide' | 'carry';

/**
 * One Skills module (Round 13, T2): read, three decisions, one line to carry. About four minutes, zero typing.
 * The module id comes from the query (/skills/module?id=...), so one static page serves every path's catalogue.
 */
export default function ModulePage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const words = curriculum.room.modules;
  const [id, setId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('read');
  const [score, setScore] = useState<{ right: number; of: number } | null>(null);

  useEffect(() => {
    setId(new URLSearchParams(window.location.search).get('id'));
  }, []);

  const trajectory = state?.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const module: MarketModule | undefined = useMemo(
    () => (trajectory && id ? moduleById(curriculum, trajectory, id) : undefined),
    [trajectory?.id, id]
  );

  if (!state || id === null) return <Loading />;
  if (!module) {
    return (
      <FocusScreen layout="board" top={<span />} footer={<Link href="/skills" className="btn-primary sm:w-auto sm:px-10">{words.finish}</Link>}>
        <div className="mx-auto w-full max-w-options py-6" />
      </FocusScreen>
    );
  }

  const close = (
    <Link href="/skills" aria-label={words.finish} className="grid h-11 w-11 place-items-center rounded-full text-slate hover:bg-deep hover:text-ink">
      <X className="h-5 w-5" aria-hidden="true" />
    </Link>
  );
  const kicker = module.kind === 'competition' ? words.kicker_competition : module.kind === 'regulation' ? fill(words.kicker_regulation, { region: module.subject }) : words.kicker_market;

  if (phase === 'decide') {
    return (
      <QuestionFlow
        questions={module.decisions.map((item) => ({ id: item.id, kicker, prompt: item.prompt, options: item.options, answer: item.answer, why: item.why, kind: 'fact' as const }))}
        exitHref="/skills"
        progressLabel={module.title}
        onDone={(answers) => {
          const right = Object.values(answers).filter(Boolean).length;
          const of = module.decisions.length;
          update((current) => recordActivity(recordModule(current, module.id, { day: dayKey(), right, of }), { reps: of, proofs: 0, skills: [] }));
          setScore({ right, of });
          setPhase('carry');
        }}
      />
    );
  }

  if (phase === 'carry') {
    return (
      <FocusScreen
        layout="board"
        top={close}
        footer={
          <div className="mx-auto flex w-full max-w-options sm:justify-end">
            <Link href="/skills" className="btn-primary sm:w-auto sm:px-10">
              {words.finish}
            </Link>
          </div>
        }
      >
        <section data-module-carry="" className="mx-auto flex w-full max-w-options flex-1 flex-col justify-center gap-4 py-6">
          <p className="t-small font-medium text-slate">{words.carry}</p>
          <p className="t-heading text-ink">{module.carry}</p>
          {score && <p className="t-small tabular-nums text-slate">{fill(words.score, score)}</p>}
        </section>
      </FocusScreen>
    );
  }

  return (
    <FocusScreen
      layout="board"
      top={close}
      footer={
        <div className="mx-auto flex w-full max-w-options sm:justify-end">
          <button type="button" className="btn-primary sm:w-auto sm:px-10" onClick={() => setPhase('decide')}>
            {words.start}
          </button>
        </div>
      }
    >
      <section data-module-read={module.kind} className="mx-auto flex w-full max-w-options flex-col gap-6 py-6">
        <header className="flex flex-col gap-1">
          <p className="t-small font-medium text-slate">{kicker}</p>
          <h1 className="t-title">{module.title}</h1>
          <p className="t-body text-slate">{module.subject}</p>
        </header>
        <ol className="flex flex-col gap-4">
          {module.read.map((line, index) => (
            <li key={index} className="flex flex-col gap-1 border-t border-hairline pt-4">
              <p className="t-small font-medium text-ink">{line.title}</p>
              <p className="t-body text-ink">{line.text}</p>
              {line.source && (
                <a href={line.source.url} target="_blank" rel="noreferrer" data-module-source="" className="inline-flex items-center gap-1 self-start t-small text-slate hover:text-ink hover:underline">
                  {line.source.name}
                  {line.date ? ` · ${line.date}` : ''}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </li>
          ))}
        </ol>
      </section>
    </FocusScreen>
  );
}
