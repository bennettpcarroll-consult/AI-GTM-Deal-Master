'use client';

import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import copy from '../../../curriculum/living_meeting.json';
import { afterDwellMs, afterScene } from '@/lib/living';
import type { RoomState } from '@/lib/deal-room';
import { castLookup, type CastSeat } from '@/lib/role-archetypes';
import type { RoomStageManifest } from '@/lib/room-stages';
import { FocusScreen } from '../ui';
import { Presences } from '../reveal/presences';
import { StageLine } from '../reveal/thinking-bubble';
import { WideTableStage } from '../reveal/wide-table-stage';

/** The meeting after the meeting (living meeting trial): you have left, and your champion has only the proof you gave them. */
export function AfterScene({
  room,
  seats,
  accountSeed,
  stage,
  reduced,
  onFinish
}: {
  room: RoomState;
  seats: CastSeat[];
  accountSeed: string;
  stage: RoomStageManifest;
  reduced: boolean;
  onFinish: () => void;
}) {
  const words = copy.after;
  const [lines] = useState(() => afterScene(room, words));
  const [at, setAt] = useState(0);
  // You are out of the room, so nobody is on their phone or gone: whoever you lost is guarded, the rest are listening.
  const seated: RoomState = { ...room, walkedOut: false, mood: { ...room.mood, trust: Math.max(room.mood.trust, 30) } };
  const line = lines[at]!;
  const last = at === lines.length - 1;
  const next = () => (last ? onFinish() : setAt(at + 1));

  // The scene plays itself at a reading pace; with reduced motion each line waits for you. The last line always waits.
  useEffect(() => {
    if (reduced || last) return;
    const timer = window.setTimeout(() => setAt((current) => current + 1), afterDwellMs(line.content));
    return () => window.clearTimeout(timer);
  }, [at, last, reduced, line.content]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || (event.key !== 'Enter' && event.key !== ' ')) return;
      if ((event.target as HTMLElement | null)?.closest('button, a')) return;
      event.preventDefault();
      next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div data-after-scene="">
      <FocusScreen
        layout="stage"
        drillShell
        top={
          <div className="flex flex-col gap-2 py-2">
            <h1 className="t-heading text-center text-ink">{words.title}</h1>
            <Presences seats={seats} active={line.speaker} youLit={false} youLeft state={seated} spoken={[]} accountSeed={accountSeed} />
          </div>
        }
      >
        <WideTableStage figures candid seats={seats} activeSpeaker={line.speaker} state={seated} accountSeed={accountSeed} art={{ stage }}>
          <section aria-label="Active statement" aria-live="polite" className="mx-auto max-w-stage">
            <StageLine
              key={at}
              turn={{ id: `after-${at}`, speaker: 'buyer', speakerRole: line.speaker, content: line.content }}
              reduced={reduced}
              onTable
              cast={castLookup(seats, accountSeed)(line.speaker) ?? null}
            />
          </section>
        </WideTableStage>
        <div className="room-action-dock mt-3 justify-center p-3 sm:mt-4 sm:p-4 lg:mt-0 lg:px-5 lg:py-3">
          <div className="flex min-h-tap items-center justify-end gap-3">
            {!last && (
              <button type="button" className="min-h-tap rounded-full px-3 t-small font-medium text-slate hover:text-ink" onClick={onFinish}>
                {words.skip}
              </button>
            )}
            <button type="button" className={last ? 'btn-ink-cta' : 'btn-quiet sm:w-auto'} onClick={next}>
              {last ? words.finish : words.next}
              {last && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </FocusScreen>
    </div>
  );
}
