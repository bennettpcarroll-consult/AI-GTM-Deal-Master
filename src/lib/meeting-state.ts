import type { Curriculum } from '@/lib/curriculum/load';
import type { Tier } from '@/lib/curriculum/schema';
import type { PathNode } from '@/lib/path';
import { drillKey, type Trajectory } from '@/lib/store';

/**
 * One meeting state (Deal card cleanup, 2026-12-15). The Deal card's button, its label and the timeline row all read
 * this, so the card never says "Retry meeting 5" while the timeline says "Up next". Retry only after the meeting was
 * played and lost; Start only before the deal's first step; otherwise Up next.
 */
export type MeetingState = 'start' | 'next' | 'retry';

/** The rubric drill a path node opens, or undefined for a node that is not a meeting. */
export function drillIdOf(curriculum: Curriculum, tier: Tier, node: Pick<PathNode, 'href'>): string | undefined {
  const drill = /\/drill-(\d+)$/.exec(node.href);
  return drill ? curriculum.rubrics[tier].drills[Number(drill[1]) - 1]?.id : undefined;
}

export function meetingState(trajectory: Trajectory, tier: Tier, drillId: string | undefined, fresh = false): MeetingState {
  if (drillId) {
    const tried = trajectory.sessions.some((session) => session.tier === tier && session.drillId === drillId);
    if (tried && !trajectory.drills[drillKey(tier, drillId)]?.passed) return 'retry';
  }
  return fresh ? 'start' : 'next';
}

/** The word each state shows, from room.json `deal_card`. */
export function meetingStateWord(words: { state_start: string; state_next: string; state_retry: string }, state: MeetingState): string {
  return state === 'retry' ? words.state_retry : state === 'start' ? words.state_start : words.state_next;
}
