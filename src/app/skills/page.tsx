'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  Dumbbell,
  Lock,
  Share2,
  Star,
  X,
  Zap
} from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { CompanyLogo } from '@/components/company-logo';
import { SegmentedProgressBar } from '@/components/segmented-progress-bar';
import { selectCareerStanding, selectWonTerritories } from '@/state/masterySelectors';
import { DealAwardPlaque, PresidentsClubVault } from '@/components/ui';
import { resolvePresidentsClubAsset, resolveVerticalAwardAsset } from '@/lib/role-archetypes';
import type { AiVerticalSlug } from '@/lib/tokens';
import { Glyph } from '@/components/glyph';
import { PageHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { Loading } from '@/components/ui';
import { categoryStyle } from '@/lib/brand';
import { briefFor } from '@/lib/brief';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { Skill } from '@/lib/curriculum/schema';
import { dayKey } from '@/lib/engagement';
import { dueSharpen } from '@/lib/sharpen';
import { masteryMap, whereTaught } from '@/lib/skills';
import { tierUnlocked } from '@/lib/store';
import { COLOR } from '@/lib/tokens';
import { useAppState } from '@/lib/use-app-state';

const RANKS = [
  { id: 'builder', title: 'Discovery Builder', min: 0 },
  { id: 'strategist', title: 'Deal Strategist', min: 8 },
  { id: 'closer', title: 'Enterprise Closer', min: 16 },
  { id: 'master', title: 'Deal Master', min: 22 }
] as const;

function rankFor(provenCount: number, totalSkills: number) {
  let currentIdx = 0;
  for (let i = 0; i < RANKS.length; i += 1) {
    if (provenCount >= RANKS[i]!.min) currentIdx = i;
  }
  const current = RANKS[currentIdx]!;
  const next = RANKS[currentIdx + 1];
  const subtext = next
    ? `${next.min - provenCount} more ${next.min - provenCount === 1 ? 'skill' : 'skills'} proven to reach ${next.title}`
    : 'Top rank reached across all disciplines.';
  const pct = totalSkills > 0 ? Math.round((provenCount / totalSkills) * 100) : 0;
  return { currentIdx, current, subtext, pct: Math.min(100, Math.max(4, pct)) };
}

export default function SkillsPage() {
  const { state } = useAppState();
  const [drawerFamilyId, setDrawerFamilyId] = useState<string | null>(null);
  const [scope, setScope] = useState<'book' | 'active'>('book');
  const curriculum = loadCurriculum();

  useEffect(() => {
    if (!drawerFamilyId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerFamilyId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerFamilyId]);

  if (!state) return <Loading />;

  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const catStyle = categoryStyle(trajectory ? curriculum.clusters[trajectory.clusterId]?.stack_order : undefined);
  const mastery = masteryMap(curriculum, state, trajectory);
  const repsOpen = state.trajectories.some((candidate) => candidate.sessions.length > 0);
  const due = trajectory ? dueSharpen(state, trajectory.id, dayKey()).length : 0;
  const brief = trajectory ? briefFor(curriculum, trajectory, undefined, state.reviewer) : null;
  const pathLabel = trajectory
    ? `${brief?.seat.name ?? curriculum.clusters[trajectory.clusterId]?.display_name ?? ''} × ${curriculum.verticals[trajectory.verticalId]?.display_name ?? ''}`
    : 'Skills';

  const totalSkills = curriculum.skills.length;
  const provenCount = curriculum.skills.filter((s) => (mastery[s.id] ?? 1) >= 3).length;
  const rank = rankFor(provenCount, totalSkills);

  const isUnlocked = (skill: Skill) => {
    const level = mastery[skill.id] ?? 1;
    const places = whereTaught(curriculum, skill.id, trajectory);
    return (
      level > 1 ||
      state.reviewer ||
      (trajectory ? places.some(({ tier }) => tierUnlocked(trajectory, tier, state.reviewer)) : false)
    );
  };

  const drawerFamily = drawerFamilyId
    ? curriculum.families.find((f) => f.id === drawerFamilyId) ?? null
    : null;

  return (
    <AppShell state={state} trajectory={trajectory}>
      <WorkspacePage>
        <PageHeader
          title="Skills"
          badge={
            <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-paper px-3 py-1 t-chip font-semibold text-slate">
              {trajectory?.seatId && <CompanyLogo id={trajectory.seatId} name={pathLabel} />}
              {pathLabel}
            </span>
          }
          right={
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border border-hairline bg-paper p-0.5" role="group" aria-label="Mastery scope">
                <button
                  type="button"
                  onClick={() => setScope('book')}
                  className={`rounded-full px-3 py-1 t-chip font-semibold transition ${
                    scope === 'book' ? 'bg-ink text-white' : 'text-slate hover:text-ink'
                  }`}
                >
                  All Territories
                </button>
                <button
                  type="button"
                  onClick={() => setScope('active')}
                  className={`rounded-full px-3 py-1 t-chip font-semibold transition ${
                    scope === 'active' ? 'bg-ink text-white' : 'text-slate hover:text-ink'
                  }`}
                >
                  Active Path
                </button>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-hairline bg-paper px-4 py-2 t-small font-semibold text-charcoal transition hover:bg-deep"
              >
                <Share2 className="h-4 w-4 text-slate" aria-hidden="true" />
                Export card
              </button>
            </div>
          }
        />

        {/* 2. Card 1: Rank & Momentum Hero */}
        <section
          aria-label="Rank and momentum"
          className="print-memo rounded-card border border-hairline bg-paper p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="t-label">{scope === 'book' ? 'Career standing' : 'Active path rank'}</p>
              <p className="mt-1 t-display text-ink">
                {scope === 'book' ? selectCareerStanding(curriculum, state.trajectories).rankTitle : rank.current.title}
              </p>
              <p className="mt-1 t-small text-slate">
                {provenCount} / {totalSkills} skills proven
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-hairline pt-5">
            <SegmentedProgressBar total={totalSkills} completed={provenCount} variant="green" />
            <ol className="mt-3 grid grid-cols-4 gap-2">
              {RANKS.map((step, idx) => {
                const done = idx < rank.currentIdx;
                const active = idx === rank.currentIdx;
                return (
                  <li key={step.id} className="flex items-center gap-1.5">
                    {done && <Check className="h-3.5 w-3.5 shrink-0 text-profit-ink" strokeWidth={2.5} aria-hidden="true" />}
                    <span
                      className={`t-chip ${
                        active ? 'font-bold text-ink' : done ? 'font-semibold text-profit-ink' : 'text-slate'
                      }`}
                    >
                      {step.title}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Two-Zone Trophy Cabinet + President's Club Pedestal */}
        {(() => {
          const won = selectWonTerritories(curriculum, state.trajectories);
          const wonIds = new Set(won.map((w) => w.pathId));
          const standing = selectCareerStanding(curriculum, state.trajectories);
          const vault = resolvePresidentsClubAsset(standing.wonCount);
          const clubHeadline =
            vault.stage === 'qualified'
              ? 'Qualified'
              : `${vault.remaining} wins to qualify`;

          const uniqueTerritories = Array.from(
            state.trajectories.reduce((map, traj) => {
              const key = `${traj.clusterId}__${traj.verticalId}`;
              const existing = map.get(key);
              if (!existing || wonIds.has(traj.id)) {
                map.set(key, traj);
              }
              return map;
            }, new Map<string, (typeof state.trajectories)[number]>()).values()
          );

          return (
            <section
              aria-label="Trophy cabinet"
              className="grid grid-cols-1 overflow-hidden rounded-card border border-hairline bg-paper shadow-sm lg:grid-cols-12"
            >
              {/* Left Zone: Trophy Cabinet */}
              <div className="p-6 lg:col-span-8">
                <div className="flex items-center justify-between gap-2">
                  <p className="t-label text-slate">Trophy Cabinet</p>
                  <p className="t-chip font-semibold tabular-nums text-slate">
                    {standing.wonCount} / {uniqueTerritories.length} won
                  </p>
                </div>

                <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {uniqueTerritories.map((traj) => {
                    const isWon = wonIds.has(traj.id);
                    const wonEntry = won.find((w) => w.pathId === traj.id);
                    const slug: AiVerticalSlug = traj.clusterId.startsWith('compute')
                      ? 'compute-cloud'
                      : traj.clusterId.startsWith('foundation') || traj.clusterId.startsWith('models')
                        ? 'foundation-models'
                        : traj.clusterId.startsWith('data')
                          ? 'data-context'
                          : traj.clusterId.startsWith('vertical')
                            ? 'vertical-agents'
                            : 'agentic-harness';
                    const assetSrc = resolveVerticalAwardAsset(
                      slug,
                      isWon ? 1 : 0,
                      1
                    );
                    const label =
                      wonEntry?.label ??
                      `${curriculum.clusters[traj.clusterId]?.display_name ?? traj.clusterId} × ${curriculum.verticals[traj.verticalId]?.short_name ?? traj.verticalId}`;

                    return (
                      <li
                        key={traj.id}
                        className={`flex flex-col items-center gap-2 rounded-panel p-3 text-center transition ${
                          isWon
                            ? 'bg-award-complete-bg/60'
                            : 'border border-dashed border-hairline bg-deep/30'
                        }`}
                      >
                        <img
                          src={assetSrc}
                          alt={label}
                          className={`award-illustration h-16 w-16 object-contain ${isWon ? '' : 'opacity-60'}`}
                        />
                        <p className={`line-clamp-2 t-chip font-semibold ${isWon ? 'text-ink' : 'text-slate'}`}>
                          {label}
                        </p>
                        {isWon && (
                          <span className="t-chip font-semibold text-award-complete-ink">
                            Closed Won
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Right Zone: President's Club Pedestal */}
              <div className="vault-parchment-wash flex flex-col items-center justify-center gap-3 border-t border-hairline p-6 text-center lg:col-span-4 lg:border-l lg:border-t-0">
                <p className="t-label text-award-vault-gold">President’s Club</p>
                <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-tile border border-award-vault-gold-soft bg-paper">
                  <span className="t-heading tabular-nums text-award-vault-gold">
                    {standing.wonCount} / 3
                  </span>
                </div>
                <SegmentedProgressBar
                  total={3}
                  completed={Math.min(3, standing.wonCount)}
                  variant="green"
                  className="w-full"
                />
                <p className="t-small text-slate">{clubHeadline}</p>
              </div>
            </section>
          );
        })()}

        {/* 3. Card 2: 4-Pillar Mastery Overview */}
        <section
          aria-label="Pillar mastery"
          className="overflow-hidden rounded-card border border-hairline bg-paper divide-y divide-hairline shadow-sm"
        >
          {curriculum.families.map((family) => {
            const done = family.skills.filter((s) => (mastery[s.id] ?? 1) >= 3).length;
            const total = family.skills.length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            const nextOpen = family.skills.find((s) => isUnlocked(s) && (mastery[s.id] ?? 1) < 3);
            const firstLocked = family.skills.find((s) => !isUnlocked(s));
            const cue = nextOpen
              ? `${total - done} left · ${nextOpen.label}`
              : done > 0 && firstLocked
                ? `${total - done} left`
                : firstLocked
                  ? 'Unlocks in later pillars'
                  : 'Complete';

            return (
              <button
                key={family.id}
                type="button"
                onClick={() => setDrawerFamilyId(family.id)}
                className="group flex w-full items-center gap-4 px-6 py-4 text-left transition hover:bg-deep/60"
              >
                <span className="flex w-48 shrink-0 items-center gap-3">
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-tile ${
                      family.id === 'fundamentals'
                        ? 'bg-profit-soft text-profit-ink'
                        : family.id === 'meddpicc'
                          ? 'bg-work-soft text-work-ink'
                          : family.id === 'executive'
                            ? 'bg-scale-soft text-scale-ink'
                            : 'bg-people-soft text-people-ink'
                    }`}
                  >
                    <Glyph name={family.glyph} className="h-4 w-4" />
                  </span>
                  <span className="t-small font-semibold text-ink">{family.display_name}</span>
                </span>

                <SegmentedProgressBar
                  total={total}
                  completed={done}
                  variant="green"
                  className="flex-1"
                />

                <span className="flex shrink-0 items-center justify-end gap-3 text-right">
                  <span className="hidden t-chip text-slate sm:inline">
                    {cue}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate transition group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </section>

        {/* 5. Compact Utility Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {repsOpen ? (
            <Link
              href="/reps"
              className="flex items-center justify-between gap-3 rounded-panel border border-hairline bg-paper px-5 py-4 transition hover:border-rule-strong"
            >
              <span className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-tile" style={{ background: catStyle.tint, color: catStyle.ink }}>
                  <Zap className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="t-small font-semibold text-ink">Daily reps</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="t-chip font-semibold tabular-nums text-slate">
                  {due > 0 ? `${due} to sharpen` : '5 reps · 1 min'}
                </span>
                <ChevronRight className="h-4 w-4 text-slate" aria-hidden="true" />
              </span>
            </Link>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-panel border border-hairline bg-paper/60 px-5 py-4 text-slate" aria-disabled="true">
              <span className="flex items-center gap-3">
                <Dumbbell className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="t-small font-semibold">Daily reps</span>
              </span>
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
          )}

          {brief && (
            <Link
              href="/brief"
              className="flex items-center justify-between gap-3 rounded-panel border border-hairline bg-paper px-5 py-4 transition hover:border-rule-strong"
            >
              <span className="flex items-center gap-3">
                <CompanyLogo id={brief.seat.id} name={brief.seat.name} />
                <span className="t-small font-semibold text-ink">{brief.seat.name} brief</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="rounded-full bg-deep px-3 py-0.5 t-chip font-semibold tabular-nums text-ink">
                  {brief.unlocked}/{brief.sections.length}
                </span>
                <ChevronRight className="h-4 w-4 text-slate" aria-hidden="true" />
              </span>
            </Link>
          )}
        </div>
      </WorkspacePage>

      {/* 4. On-Demand Slide-Over Drawer */}
      {drawerFamily && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/30"
          role="dialog"
          aria-modal="true"
          aria-label={drawerFamily.display_name}
          onClick={() => setDrawerFamilyId(null)}
        >
          <div
            className="flex h-full w-full max-w-column flex-col gap-5 overflow-y-auto border-l border-hairline bg-paper p-6 shadow-float"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-hairline pb-4">
              <div className="flex items-center gap-2">
                <span style={{ color: catStyle.ink }}>
                  <Glyph name={drawerFamily.glyph} className="h-5 w-5" />
                </span>
                <h2 className="t-heading text-ink">{drawerFamily.display_name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerFamilyId(null)}
                aria-label="Close pillar detail"
                className="grid h-10 w-10 place-items-center rounded-full text-slate hover:bg-deep"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {(() => {
              const openSkills = drawerFamily.skills.filter((s) => isUnlocked(s) && (mastery[s.id] ?? 1) < 3);
              const provenSkills = drawerFamily.skills.filter((s) => (mastery[s.id] ?? 1) >= 3);
              const lockedSkills = drawerFamily.skills.filter((s) => !isUnlocked(s));
              return (
                <>
                  {openSkills.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <p className="t-label">Up next</p>
                      <ul className="flex flex-col gap-2">
                        {openSkills.map((skill) => {
                          const firstUnlocked = whereTaught(curriculum, skill.id, trajectory).find(
                            ({ tier }) => trajectory && tierUnlocked(trajectory, tier, state.reviewer)
                          );
                          return (
                            <li
                              key={skill.id}
                              className="flex items-center justify-between gap-3 rounded-tile border border-hairline bg-paper px-4 py-3"
                            >
                              <span className="flex items-center gap-2">
                                <Circle className="h-4 w-4 shrink-0 text-slate" strokeWidth={2} aria-hidden="true" />
                                <span className="t-small font-semibold text-ink">{skill.label}</span>
                              </span>
                              {firstUnlocked && (
                                <Link
                                  href={`/room/${firstUnlocked.tier}/drill-${firstUnlocked.drillIndex + 1}`}
                                  className="inline-flex shrink-0 items-center gap-1 t-chip font-semibold hover:underline"
                                  style={{ color: catStyle.ink }}
                                >
                                  Practice <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </Link>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}

                  {provenSkills.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <p className="t-label">Proven</p>
                      <ul className="flex flex-col gap-2">
                        {provenSkills.map((skill) => {
                          const certified = (mastery[skill.id] ?? 1) === 4;
                          return (
                            <li
                              key={skill.id}
                              style={
                                certified
                                  ? { background: COLOR.crestInk, borderColor: COLOR.crestInk }
                                  : { background: COLOR.provenPaper }
                              }
                              className={`flex items-center gap-2 rounded-tile border px-3 py-2 ${
                                certified ? 'text-white' : 'border-profit/40 text-ink'
                              }`}
                            >
                              {certified ? (
                                <Star className="h-4 w-4 shrink-0" style={{ color: COLOR.crestGold }} fill={COLOR.crestGold} />
                              ) : (
                                <Check className="h-4 w-4 shrink-0 text-profit-ink" strokeWidth={2.5} />
                              )}
                              <span className="flex-1 t-small font-semibold">{skill.label}</span>
                              <span className={`t-chip ${certified ? 'text-white/80' : 'text-profit-ink'}`}>
                                {certified ? 'Certified' : 'Proven'}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}

                  {lockedSkills.length > 0 && (
                    <details className="group border-t border-hairline pt-3">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 t-chip text-slate hover:text-ink [&::-webkit-details-marker]:hidden">
                        <span className="inline-flex items-center gap-1.5">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          {lockedSkills.length} locked {lockedSkills.length === 1 ? 'skill' : 'skills'} · Unlocks in later pillars
                        </span>
                        <ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {lockedSkills.map((skill) => (
                          <li
                            key={skill.id}
                            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-rule-strong bg-deep/60 px-3 py-1 t-chip text-slate"
                          >
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            {skill.label}
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}
    </AppShell>
  );
}
