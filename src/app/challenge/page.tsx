'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Swords } from 'lucide-react';
import { FocusScreen, Loading } from '@/components/ui';
import { loadCompetition, playerById } from '@/lib/competition';
import { loadDeals } from '@/lib/curriculum/deals';
import { dealAccount, loadCurriculum } from '@/lib/curriculum/load';
import { readChallenge, type Challenge } from '@/lib/challenge';
import { addOrActivateTrajectory } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

/**
 * A colleague's challenge (QA round 5, LU-20): one link opens the same deal on its first drill of that pillar, with no
 * setup. Static: the link carries the path and the sender's first-time count, nothing else.
 */
export default function ChallengePage() {
  const router = useRouter();
  const { state, update } = useAppState();
  const [challenge, setChallenge] = useState<Challenge | null | undefined>(undefined);
  useEffect(() => setChallenge(readChallenge(loadCurriculum(), window.location.search)), []);
  // The deal's own words come in before it is shown. If they can't, the offer still opens: the room asks again.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (challenge) loadDeals([challenge]).catch(() => undefined).finally(() => setReady(true));
  }, [challenge]);
  // A broken or edited link starts setup instead.
  useEffect(() => {
    if (challenge === null) router.replace('/start');
  }, [challenge, router]);
  // A case link (to=path or to=brief) is the pick itself: it opens that deal's home or its Brief, no setup screens.
  const toBrief = Boolean(state && challenge?.open);
  useEffect(() => {
    if (!toBrief || !challenge) return;
    update((current) => addOrActivateTrajectory(current, challenge.clusterId, challenge.verticalId, [], undefined, challenge.seatId));
    router.replace(challenge.open === 'path' ? '/path' : `/brief?meeting=${challenge.tier}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toBrief]);
  if (!state || !challenge || toBrief || !ready) return <Loading />;
  const curriculum = loadCurriculum();
  const seat = playerById(loadCompetition(), challenge.clusterId, challenge.seatId);
  // A company's own case names its account (Commonwealth Bank), so the link says exactly which deal it opens.
  const account = dealAccount(curriculum, challenge.clusterId, challenge.verticalId, challenge.seatId);
  const deal = [seat?.name, account.name ?? curriculum.verticals[challenge.verticalId].display_name].filter(Boolean).join(' · ');
  const accept = () => {
    update((current) => addOrActivateTrajectory(current, challenge.clusterId, challenge.verticalId, [], undefined, challenge.seatId));
    // The living meeting trial travels on its own link (src/app/living/page.tsx).
    const living = new URLSearchParams(window.location.search).get('living') === '1';
    router.push(`/room/${challenge.tier}/drill-1${living ? '?living=1' : ''}`);
  };
  return (
    <FocusScreen
      layout="board"
      top={<span />}
      footer={
        <div className="mx-auto flex w-full max-w-options sm:justify-end">
          <button type="button" className="btn-primary sm:w-auto sm:px-10" onClick={accept}>
            Take the challenge
          </button>
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-options flex-1 flex-col py-6">
        <div className="flex flex-1 animate-rise flex-col items-center justify-center gap-4 rounded-card bg-paper text-center lg:my-auto lg:flex-none lg:border lg:border-hairline lg:p-10 lg:shadow-sm">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-deep text-ink" aria-hidden="true">
            <Swords className="h-9 w-9" />
          </span>
          <p className="t-small font-medium">A colleague sent you a deal</p>
          <h1 className="t-title">{deal}</h1>
          {(account.summary ?? account.situation) && <p className="t-body text-charcoal">{account.summary ?? account.situation}</p>}
          <p className="t-body text-charcoal">
            Meeting {(challenge.tier - 1) * 3 + 1}. {challenge.firstTime !== undefined ? `They passed ${challenge.firstTime} of 3 meetings first time.` : 'Pass it first time.'}
          </p>
        </div>
      </div>
    </FocusScreen>
  );
}
