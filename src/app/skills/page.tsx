'use client';

import Link from 'next/link';
import { BookOpen, ChevronDown, ChevronRight, Dumbbell, Lock } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Glyph } from '@/components/glyph';
import { LIST_ROW, ListGroup, Loading, MasteryBadge } from '@/components/ui';
import { categoryStyle } from '@/lib/brand';
import { briefFor } from '@/lib/brief';
import { loadCurriculum, scenarioFor, seatDealFor } from '@/lib/curriculum/load';
import { dueSharpen } from '@/lib/sharpen';
import { masteryMap, whereTaught } from '@/lib/skills';
import { dayKey } from '@/lib/engagement';
import { tierUnlocked } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

export default function SkillsPage() {
  const { state } = useAppState();
  const curriculum = loadCurriculum();
  if (!state) return <Loading />;
  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const catStyle = categoryStyle(trajectory ? curriculum.clusters[trajectory.clusterId]?.stack_order : undefined);
  const mastery = masteryMap(curriculum, state, trajectory);
  // Daily reps sharpen what the room taught, so they open after the first drill. Missed moves due today lead the set.
  const repsOpen = state.trajectories.some((candidate) => candidate.sessions.length > 0);
  const due = trajectory ? dueSharpen(state, trajectory.id, dayKey()).length : 0;
  const brief = trajectory ? briefFor(curriculum, trajectory, undefined, state.reviewer) : null;
  // On a company path the strong move is the company's own line where its deal forks the skill.
  const seatDeal = trajectory ? seatDealFor(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId) : undefined;
  const pathDeal = trajectory ? scenarioFor(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId).deal : undefined;
  const strongFor = (skillId: string) => seatDeal?.rep_overrides?.[skillId]?.strong ?? pathDeal?.rep_overrides?.[skillId]?.strong;
  const counts = [4, 3, 2].map((level) => Object.values(mastery).filter((value) => value === level).length);

  return (
    <AppShell state={state} trajectory={trajectory}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-5 rounded-card bg-paper lg:border lg:border-hairline lg:p-6 lg:shadow-sm">
          <h1 className="t-title">Skills</h1>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:items-stretch">
            <dl className="grid grid-cols-3 gap-2">
              {([4, 3, 2] as const).map((level, index) => (
                <div key={level} className="panel flex flex-col items-center justify-center gap-1 p-3">
                  <dt className="order-2">
                    <MasteryBadge level={level} />
                  </dt>
                  <dd className="order-1 t-figure">{counts[index]}</dd>
                </div>
              ))}
            </dl>

            <div className="overflow-hidden rounded-panel border border-hairline bg-paper">
              {repsOpen ? (
                <Link href="/reps" className={`${LIST_ROW} hover:bg-deep`}>
                  <Dumbbell className="h-5 w-5" style={{ color: catStyle.ink }} aria-hidden="true" />
                  <span className="flex-1">Daily reps</span>
                  {due > 0 ? (
                    <span className="t-small font-semibold tabular-nums" style={{ color: catStyle.ink }}>
                      {due} to sharpen
                    </span>
                  ) : (
                    <span className="t-small tabular-nums">5 reps · 1 min</span>
                  )}
                  <ChevronRight className="h-4 w-4 text-slate" aria-hidden="true" />
                </Link>
              ) : (
                <div className={`${LIST_ROW} text-slate`} aria-disabled="true">
                  <Dumbbell className="h-5 w-5" aria-hidden="true" />
                  <span className="flex-1">Daily reps</span>
                  <Lock className="h-4 w-4" aria-label="Opens after your first drill" />
                </div>
              )}
              {brief && (
                <Link href="/brief" className={`${LIST_ROW} border-t border-hairline hover:bg-deep`}>
                  <BookOpen className="h-5 w-5 text-profit-ink" aria-hidden="true" />
                  <span className="flex-1">{brief.seat.name} brief</span>
                  <span className="t-small font-semibold tabular-nums">
                    {brief.unlocked}/{brief.sections.length}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
          {curriculum.families.map((family) => {
            const color = catStyle.ink;
            return (
              <ListGroup
                key={family.id}
                className="mt-0"
                label={
                  <>
                    <span style={{ color }}>
                      <Glyph name={family.glyph} className="h-4 w-4" />
                    </span>
                    {family.display_name}
                  </>
                }
                right={`${family.skills.filter((skill) => (mastery[skill.id] ?? 1) > 1).length}/${family.skills.length}`}
              >
                {family.skills.map((skill) => {
                  const level = mastery[skill.id] ?? 1;
                  const places = whereTaught(curriculum, skill.id, trajectory);
                  const unlocked =
                    level > 1 ||
                    state.reviewer ||
                    (trajectory ? places.some(({ tier }) => tierUnlocked(trajectory, tier, state.reviewer)) : false);

                  if (!unlocked) {
                    return (
                      <div key={skill.id} className={`${LIST_ROW} text-slate`} aria-disabled="true">
                        <span className="flex-1">{skill.label}</span>
                        <Lock className="h-4 w-4 text-slate" aria-label="Unlocks in a later pillar" />
                      </div>
                    );
                  }

                  return (
                    <details key={skill.id} className="group">
                      <summary className={`${LIST_ROW} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                        <span className="flex-1">{skill.label}</span>
                        {/* Not started is the default, so it shows nothing. Earned levels show their badge. */}
                        {level > 1 && <MasteryBadge level={level} />}
                        <ChevronDown className="h-4 w-4 text-slate transition group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <div className="flex flex-col gap-3 px-4 pb-4">
                        <p className="t-small">{skill.definition}</p>
                        <div className="grid gap-2">
                          <div className="rounded-tile bg-profit-soft p-3">
                            <p className="t-label text-profit-ink">Strong move</p>
                            <p className="t-body mt-1">“{strongFor(skill.id) ?? skill.talk_track.strong}”</p>
                          </div>
                          <div className="rounded-tile bg-deep p-3">
                            <p className="t-label">Instead of</p>
                            <p className="t-body mt-1 text-charcoal">“{skill.talk_track.weak}”</p>
                          </div>
                        </div>
                        {trajectory && places.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {places.map(({ tier, drillIndex }) => {
                              const rubric = curriculum.rubrics[tier];
                              const unlocked = tierUnlocked(trajectory, tier, state.reviewer);
                              const label = rubric.drills[drillIndex]?.title ?? '';
                              return unlocked ? (
                                <Link key={label} href={`/room/${tier}/drill-${drillIndex + 1}`} className="btn-quiet min-h-10 px-3 t-small">
                                  {label}
                                </Link>
                              ) : (
                                <span key={label} className="inline-flex min-h-10 items-center rounded-full border border-dashed border-rule-strong px-3 t-small font-semibold text-slate">
                                  {label}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </details>
                  );
                })}
              </ListGroup>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
