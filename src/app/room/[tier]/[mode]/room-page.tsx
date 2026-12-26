'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { RoomSession } from '@/components/room-session';
import { FocusScreen, Loading } from '@/components/ui';
import type { Tier } from '@/lib/curriculum/schema';
import { loadCurriculum } from '@/lib/curriculum/load';
import { dealMeeting, roomRoute } from '@/lib/path';
import { eventsDue, type EventMeeting } from '@/lib/between';
import { tierUnlocked } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

/** Only two meetings a deal have one, so it is fetched when it is due. */
const BetweenMeetings = dynamic(() => import('@/components/room/between-meetings').then((module) => module.BetweenMeetings), { loading: () => <Loading /> });

export function RoomPage() {
  const params = useParams<{ tier: string; mode: string }>();
  const router = useRouter();
  const { state, update } = useAppState();
  const [attempt, setAttempt] = useState(0);

  const tier = Number(params.tier);
  const route = roomRoute(tier, params.mode);
  const trajectory = state?.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);

  // A deal that ended holds no more meetings. The one that ended it still shows its debrief, so this is read on arrival.
  const arrived = useRef<string | null>(null);
  const over = useRef(false);
  const open = useRef<EventMeeting | null>(null);
  if (trajectory && arrived.current !== trajectory.id) {
    arrived.current = trajectory.id;
    over.current = Boolean(trajectory.ending);
  }

  // The old end-of-pillar boss fight is retired: its route forwards to the pillar recap.
  useEffect(() => {
    if (route?.kind === 'redirect') router.replace(route.href);
  }, [route?.kind, route?.kind === 'redirect' ? route.href : '', router]);

  if (route?.kind === 'redirect') return <Loading text="Opening your recap…" />;
  if (!state) return <Loading text="Opening the deal room…" />;
  if (!trajectory) return <Notice title="No active path" text="Pick what you sell and who you sell to first." href="/start" cta="Get started" />;
  if (!route) return <Notice title="Unknown meeting" text="That meeting is not in this deal." />;
  if (over.current) {
    const words = loadCurriculum().room.loss_review;
    return <Notice title={words.locked} text={loadCurriculum().room.forecast[trajectory.ending?.kind ?? 'no_decision']} cta={words.see} />;
  }
  if (!tierUnlocked(trajectory, tier as Tier, state.reviewer)) {
    return <Notice title="Meeting locked" text={`Finish meeting ${(tier - 1) * 3} and its deal review first.`} />;
  }

  // Three things land before some meetings; the huddle waits until one is answered, and its result has been read.
  const meeting = dealMeeting(tier, route.drillIndex);
  const landed = eventsDue(trajectory, meeting);
  if (landed) open.current = landed;
  if (open.current && open.current === meeting) {
    return (
      <BetweenMeetings
        key={`${trajectory.id}-${meeting}`}
        trajectory={trajectory}
        meeting={open.current}
        update={update}
        soundOn={state.sound !== false}
        onDone={() => {
          open.current = null;
          setAttempt((count) => count + 1);
        }}
      />
    );
  }

  return (
    <RoomSession
      key={`${trajectory.id}-${params.tier}-${params.mode}-${attempt}`}
      trajectory={trajectory}
      tier={tier as Tier}
      mode="drill"
      drillIndex={route.drillIndex}
      update={update}
      onRetake={() => setAttempt((count) => count + 1)}
    />
  );
}

function Notice({ title, text, href = '/path', cta = 'Back to my path' }: { title: string; text: string; href?: string; cta?: string }) {
  return (
    <FocusScreen top={<span />} footer={<Link href={href} className="btn-primary">{cta}</Link>}>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-deep text-slate" aria-hidden="true">
          <Lock className="h-7 w-7" />
        </span>
        <h1 className="t-title">{title}</h1>
        <p className="t-body text-slate">{text}</p>
      </div>
    </FocusScreen>
  );
}
