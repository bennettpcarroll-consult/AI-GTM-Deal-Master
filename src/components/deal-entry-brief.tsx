'use client';

import { briefFaces } from '@/components/brief/brief-people';
import { completeOnboarding, markOnboardingDeal, MicroBrief, useOnboardingCue, useOnboardingState } from '@/components/onboarding';
import { dealBrief } from '@/lib/brief';
import { loadCurriculum } from '@/lib/curriculum/load';
import { SIGNAL_IDS } from '@/lib/curriculum/schema';
import { entryCue, fillCue } from '@/lib/onboarding';
import { DEAL_MEETINGS } from '@/lib/path';
import type { AppState, Trajectory } from '@/lib/store';
import { trajectoryLabel } from '@/lib/views';

/**
 * The Deal Entry micro-brief (onboarding, 2026-12-19): docked at the top of the Deal page on a seller's first-ever
 * arrival (the loop: 12 meetings, 8 signals, saved in this browser), then once on each later fresh deal (who you sell
 * against, whose veto to clear). No backdrop; Got it, Esc or Prep meeting 1 retires it.
 */
export function DealEntryBrief({ state, trajectory }: { state: AppState; trajectory: Trajectory }) {
  const onboarding = useOnboardingState();
  const cue = useOnboardingCue(onboarding ? entryCue(onboarding, state, trajectory) : null, trajectory.id);
  if (!cue) return null;
  const curriculum = loadCurriculum();
  const words = curriculum.room.onboarding;
  const counts = { meetings: DEAL_MEETINGS, signals: SIGNAL_IDS.length };
  const dismiss = () => {
    if (cue === 'onb_first_arrival') completeOnboarding('onb_first_arrival');
    markOnboardingDeal(trajectory.id);
  };
  if (cue === 'onb_first_arrival') {
    return <MicroBrief id={cue} title={words.first_arrival.title} body={fillCue(words.first_arrival.body, counts)} onDismiss={dismiss} />;
  }
  const brief = dealBrief(curriculum, trajectory);
  const veto = brief.people.find((person) => person.veto);
  const faces = briefFaces(curriculum, trajectory, brief);
  const vetoName = veto ? (veto.name === veto.role ? (faces[veto.name]?.firstName ?? veto.role) : veto.name.split(' ')[0]) : null;
  const rival = brief.company?.rival?.name;
  const body = [
    rival ? fillCue(words.new_deal.rival, { rival }) : null,
    vetoName ? fillCue(words.new_deal.veto, { veto: vetoName }) : null,
    fillCue(words.new_deal.body, counts)
  ]
    .filter(Boolean)
    .join(' ');
  return <MicroBrief id={cue} title={fillCue(words.new_deal.title, { deal: trajectoryLabel(trajectory) })} body={body} onDismiss={dismiss} />;
}
