'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Check, ChevronDown, Circle, Lock, Share2, X } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Glyph } from '@/components/glyph';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { SegmentedProgressBar } from '@/components/segmented-progress-bar';
import { DealEquityChart } from '@/components/skills/deal-equity-chart';
import { SixAxisDiagnostic } from '@/components/skills/six-axis-diagnostic';
import { ProofDossier } from '@/components/trophy/proof-dossier';
import { Loading, MasteryBadge } from '@/components/ui';
import { AWARD_STATE_CLASS, FAMILY_PLATE, PRESIDENTS_CLUB_CUP, STACK_TROPHY, awardState } from '@/lib/awards';
import { loadCurriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, type ClusterId, type Skill } from '@/lib/curriculum/schema';
import { acvProtectedPct, deriveDealDebts } from '@/lib/deal-debt';
import { dayKey } from '@/lib/engagement';
import { forecastFor } from '@/lib/forecast';
import { buildDealCurve, computeSixAxis, dossierDigest } from '@/lib/forensics';
import { publicAsset } from '@/lib/logos';
import { resolvePresidentsClubLadder } from '@/lib/role-archetypes';
import { dueSharpen } from '@/lib/sharpen';
import { masteryMap, whereTaught } from '@/lib/skills';
import { tierUnlocked, type Trajectory } from '@/lib/store';
import type { AiVerticalSlug } from '@/lib/tokens';
import { loadSellerProfile } from '@/lib/trophy';
import { useAppState } from '@/lib/use-app-state';
import { trajectoryLabel } from '@/lib/views';
import { selectWonTerritories } from '@/state/masterySelectors';

const CLUSTER_TO_SLUG: Record<string, AiVerticalSlug> = {
  compute_infra: 'compute-cloud',
  foundation_models: 'foundation-models',
  data_context: 'data-context',
  agentic_harness: 'agentic-harness',
  vertical_agents: 'vertical-agents'
};

const SLUG_DOT_CLASS: Record<AiVerticalSlug, string> = {
  'compute-cloud': 'bg-vertical-compute-cloud',
  'foundation-models': 'bg-vertical-foundation-models',
  'data-context': 'bg-vertical-data-context',
  'agentic-harness': 'bg-vertical-agentic-harness',
  'vertical-agents': 'bg-vertical-vertical-agents'
};

export default function SkillsPage() {
  const router = useRouter();
  const { state, update } = useAppState();
  const [expandedId, setExpandedId] = useState<string | null | undefined>(undefined);
  const [selectedClusterId, setSelectedClusterId] = useState<ClusterId | null>(null);
  const [openSkillId, setOpenSkillId] = useState<string | null>(null);
  const curriculum = loadCurriculum();

  if (!state) return <Loading />;

  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const mastery = masteryMap(curriculum, state, trajectory);
  const repsOpen = state.trajectories.some((candidate) => candidate.sessions.length > 0);
  const due = trajectory ? dueSharpen(state, trajectory.id, dayKey()).length : 0;

  const isUnlocked = (skill: Skill) => {
    const level = mastery[skill.id] ?? 1;
    const places = whereTaught(curriculum, skill.id, trajectory);
    return (
      level > 1 ||
      state.reviewer ||
      (trajectory ? places.some(({ tier }) => tierUnlocked(trajectory, tier, state.reviewer)) : false)
    );
  };

  const defaultExpandedId =
    curriculum.families.find(
      (family) =>
        family.skills.some((s) => isUnlocked(s)) &&
        family.skills.some((s) => (mastery[s.id] ?? 1) < 3)
    )?.id ??
    curriculum.families.find((family) => family.skills.some((s) => isUnlocked(s)))?.id ??
    null;

  const activeExpandedId = expandedId === undefined ? defaultExpandedId : expandedId;

  const won = selectWonTerritories(curriculum, state.trajectories);
  const wonClusterSet = new Set(
    state.trajectories
      .filter((t) => won.some((w) => w.pathId === t.id))
      .map((t) => t.clusterId)
  );
  const ladder = resolvePresidentsClubLadder(wonClusterSet.size, CLUSTER_IDS.length);

  const verticalTrophies = CLUSTER_IDS.map((clusterId) => {
    const cluster = curriculum.clusters[clusterId];
    const slug = CLUSTER_TO_SLUG[clusterId] ?? 'agentic-harness';
    const isWon = wonClusterSet.has(clusterId);
    const matchingPaths = state.trajectories.filter((t) => t.clusterId === clusterId);
    let bestPct = 0;
    let bestPath: Trajectory | undefined = matchingPaths.find((t) => t.id === trajectory?.id) ?? matchingPaths[0];
    let bestVerified = 0;
    let bestSlots = 0;
    for (const candidate of matchingPaths) {
      const f = forecastFor(curriculum, candidate);
      const pct = f.slots > 0 ? Math.round((f.verified / f.slots) * 100) : 0;
      if (pct > bestPct || (pct === bestPct && candidate.id === trajectory?.id)) {
        bestPct = pct;
        bestPath = candidate;
        bestVerified = f.verified;
        bestSlots = f.slots;
      }
    }
    if (bestPath && bestSlots === 0) {
      const f = forecastFor(curriculum, bestPath);
      bestVerified = f.verified;
      bestSlots = f.slots;
    }
    return {
      clusterId,
      slug,
      shortLabel: cluster.display_name,
      won: isWon,
      isActive: trajectory?.clusterId === clusterId,
      bestPath,
      verified: bestVerified,
      slots: bestSlots,
      progressPct: isWon ? 100 : bestPct
    };
  });

  const selectedTrophy = selectedClusterId
    ? verticalTrophies.find((t) => t.clusterId === selectedClusterId) ?? null
    : null;

  const difficulty = state.difficulty ?? 'standard';
  const dealCurve = trajectory ? buildDealCurve(curriculum, trajectory, difficulty) : [];
  const ghost = trajectory ? state.personalBests?.[trajectory.id] : undefined;
  const sixAxis = computeSixAxis(curriculum, state, trajectory);
  const activeDebts = trajectory ? deriveDealDebts(curriculum, trajectory.sessions, 4) : [];
  const activeAcvPct = acvProtectedPct(activeDebts, difficulty);
  const digest = dossierDigest(state);
  const seller = loadSellerProfile();

  const openPath = (pathId: string) => {
    update((current) => ({ ...current, activeTrajectoryId: pathId }));
    router.push('/path');
  };

  const dailyRepsCard = (
    <section
      aria-label="Daily reps"
      className="flex flex-col gap-3 rounded-panel border border-hairline bg-paper p-4 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="t-label">Daily reps</p>
        {repsOpen && due > 0 && (
          <span className="rounded-full bg-profit-soft px-2 py-0.5 t-chip font-medium tabular-nums text-profit-ink">
            {due} due
          </span>
        )}
      </div>
      {repsOpen ? (
        <Link
          href="/reps"
          className={due > 0 ? 'btn-primary btn-small w-full justify-center' : 'btn-quiet btn-small w-full justify-center'}
        >
          Daily reps{due > 0 ? ` (${due})` : ''}
        </Link>
      ) : (
        <span className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-hairline bg-deep/40 px-4 t-small font-normal text-slate">
          <Lock className="h-3.5 w-3.5 stroke-1" aria-hidden="true" />
          Daily reps
        </span>
      )}
    </section>
  );

  return (
    <AppShell state={state} trajectory={trajectory} railExtra={dailyRepsCard}>
      <WorkspacePage>
        <PageShellHeader title="Skills" />
        <div className="lg:hidden">{dailyRepsCard}</div>

        <div className="flex flex-col gap-4">
          {/* Apex Band: President's Club */}
          <section
            aria-label="President's Club"
            className="vault-parchment-wash flex flex-wrap items-center justify-between gap-4 rounded-card border border-award-vault-gold-soft px-5 py-4"
          >
            <div className="flex items-center gap-3">
              <img
                src={publicAsset(PRESIDENTS_CLUB_CUP)}
                alt=""
                className={`h-16 w-16 shrink-0 object-contain mix-blend-multiply transition duration-bar ease-settle ${AWARD_STATE_CLASS[awardState(ladder.filledSegments, ladder.qualified)]}`}
              />
              <div>
                <p className="t-small font-medium text-ink">President&apos;s Club</p>
                <p className="t-chip font-normal text-award-vault-gold">{ladder.statusLine}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <SegmentedProgressBar
                total={3}
                completed={ladder.filledSegments}
                variant="gold"
                className="w-28"
              />
              <span className="t-chip font-medium tabular-nums text-award-vault-gold">
                {ladder.filledSegments} / 3
              </span>
              {ladder.qualified && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-7 items-center gap-1 rounded-tile border border-award-vault-gold-soft bg-paper px-3 t-chip font-medium text-ink transition hover:bg-deep/40"
                >
                  <Share2 className="h-3 w-3 text-slate" strokeWidth={1.5} aria-hidden="true" />
                  Export card
                </button>
              )}
            </div>
          </section>

          {/* Symmetrical Trophy Shelf (5 AI Verticals) */}
          <section aria-label="Vertical trophies" className="flex flex-col gap-3">
            <div className="cascade grid grid-cols-2 gap-3 sm:grid-cols-5">
              {verticalTrophies.map((t) => {
                const stateClass = AWARD_STATE_CLASS[awardState(t.progressPct, t.won)];
                const isSelected = selectedClusterId === t.clusterId;
                const borderClass =
                  isSelected || t.isActive
                    ? 'border border-ink shadow-sm'
                    : t.won
                      ? 'border border-hairline shadow-sm hover:border-rule-strong'
                      : 'border border-dashed border-hairline hover:border-rule-strong';
                return (
                  <button
                    key={t.clusterId}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedClusterId(isSelected ? null : t.clusterId)}
                    className={`group relative flex flex-col items-center justify-center overflow-hidden rounded-panel bg-paper px-3 pb-4 pt-3 text-center transition duration-bar ease-settle active:scale-press ${borderClass}`}
                  >
                    <img
                      src={publicAsset(STACK_TROPHY[t.clusterId])}
                      alt=""
                      className={`h-16 w-16 object-contain mix-blend-multiply sm:h-24 sm:w-24 transition duration-bar ease-settle ${stateClass} ${
                        t.won ? '' : 'group-hover:opacity-100'
                      }`}
                    />
                    <div className="mt-2 flex items-center justify-center gap-1.5">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${SLUG_DOT_CLASS[t.slug]}`} aria-hidden="true" />
                      <span className={`line-clamp-1 t-chip ${t.won || t.isActive || isSelected ? 'font-medium text-ink' : 'font-normal text-slate'}`}>
                        {t.shortLabel}
                      </span>
                    </div>
                    <span className="sr-only">
                      {t.won ? 'Won' : t.progressPct > 0 ? `${t.progressPct}% verified` : 'Not started'}
                    </span>
                    {!t.won && t.progressPct > 0 && (
                      <div className="absolute inset-x-3 bottom-0 h-0.5 overflow-hidden rounded-full bg-deep">
                        <div className="h-full bg-scale-ink transition-[width] duration-bar ease-out" style={{ width: `${t.progressPct}%` }} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedTrophy && (
              <div
                aria-label={`${selectedTrophy.shortLabel} details`}
                className="flex animate-rise flex-wrap items-center justify-between gap-3 rounded-panel border border-hairline bg-paper px-5 py-3 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${SLUG_DOT_CLASS[selectedTrophy.slug]}`} aria-hidden="true" />
                  <span className="t-small font-medium text-ink">{selectedTrophy.shortLabel}</span>
                  <span className="t-chip font-normal text-slate">
                    {selectedTrophy.won
                      ? `Won · ${selectedTrophy.verified} / ${selectedTrophy.slots} signals`
                      : selectedTrophy.bestPath
                        ? `${selectedTrophy.verified} / ${selectedTrophy.slots} signals verified`
                        : 'Not started'}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {selectedTrophy.bestPath ? (
                    selectedTrophy.isActive ? (
                      <Link href="/path" className="t-chip font-medium text-ink hover:underline">
                        Continue deal →
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openPath(selectedTrophy.bestPath!.id)}
                        className="t-chip font-medium text-ink hover:underline"
                      >
                        Open deal →
                      </button>
                    )
                  ) : (
                    <Link href="/start" className="t-chip font-medium text-ink hover:underline">
                      Start track →
                    </Link>
                  )}
                  <button
                    type="button"
                    aria-label="Close details"
                    onClick={() => setSelectedClusterId(null)}
                    className="grid h-7 w-7 place-items-center rounded-full text-slate transition hover:bg-deep hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Silent Skills Accordion */}
          <section
            aria-label="Skill competencies"
            className="divide-y divide-hairline overflow-hidden rounded-card border border-hairline bg-paper shadow-sm"
          >
            {curriculum.families.map((family) => {
              const done = family.skills.filter((s) => (mastery[s.id] ?? 1) >= 3).length;
              const total = family.skills.length;
              const anyUnlocked = family.skills.some((s) => isUnlocked(s));
              const locked = !anyUnlocked;
              const isOpen = activeExpandedId === family.id;
              const unlockTier = locked
                ? Math.min(
                    ...family.skills.flatMap((s) => whereTaught(curriculum, s.id, trajectory).map(({ tier }) => tier)),
                    4
                  )
                : null;

              return (
                <div key={family.id}>
                  <button
                    type="button"
                    disabled={locked}
                    aria-expanded={!locked ? isOpen : undefined}
                    onClick={() => setExpandedId(isOpen ? null : family.id)}
                    className="flex h-14 w-full items-center gap-4 px-5 text-left transition-colors duration-quick ease-settle hover:bg-deep/40 disabled:cursor-default disabled:hover:bg-paper"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-tile border border-hairline bg-deep/40 text-slate">
                      <Glyph name={family.glyph} className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <span className={`w-44 shrink-0 t-small font-medium ${locked ? 'text-slate' : 'text-ink'}`}>
                      {family.display_name}
                    </span>
                    <SegmentedProgressBar
                      total={total}
                      completed={done}
                      variant="accent"
                      className="flex-1"
                    />
                    {locked ? (
                      <span className="inline-flex shrink-0 items-center gap-1.5 t-chip font-normal text-slate">
                        {unlockTier ? `Pillar 0${unlockTier}` : ''}
                        <Lock className="h-3.5 w-3.5 text-slate/60" strokeWidth={1.5} aria-hidden="true" />
                      </span>
                    ) : (
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate transition-transform duration-quick ease-settle ${
                          isOpen ? 'rotate-180 text-ink' : ''
                        }`}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  {isOpen && !locked && (
                    <div className="flex animate-rise items-start gap-4 border-t border-hairline px-5 py-3">
                      {/* The family's plate: a sketch until every skill in it is proven (2026-12-09). Too fine to read at row size, so it lives here. */}
                      <img
                        src={publicAsset(FAMILY_PLATE[family.id])}
                        alt=""
                        className={`h-20 w-20 shrink-0 object-contain mix-blend-multiply transition duration-bar ease-settle ${
                          AWARD_STATE_CLASS[awardState(1, total > 0 && done === total)]
                        }`}
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        {/* Every skill shows (blueprint audit 2026-12-09): what is left to earn is visible, a skill not yet reached is a dashed ring. */}
                        {family.skills.map((skill) => {
                          const level = mastery[skill.id] ?? 1;
                          const proven = level >= 3;
                          const reached = isUnlocked(skill);
                          const isSkillOpen = openSkillId === skill.id;
                          const firstUnlocked = whereTaught(curriculum, skill.id, trajectory).find(
                            ({ tier }) => trajectory && tierUnlocked(trajectory, tier, state.reviewer)
                          );
                          return (
                            <div key={skill.id} className="flex flex-col">
                              <div className="flex items-center justify-between gap-3 py-0.5">
                                <button
                                  type="button"
                                  disabled={!reached}
                                  aria-expanded={reached ? isSkillOpen : undefined}
                                  onClick={() => setOpenSkillId(isSkillOpen ? null : skill.id)}
                                  className="flex min-w-0 items-center gap-2 text-left transition-colors hover:text-ink disabled:cursor-default"
                                >
                                  {proven ? (
                                    <Check className="h-3.5 w-3.5 shrink-0 text-profit-ink" strokeWidth={1.75} aria-hidden="true" />
                                  ) : reached ? (
                                    <Circle className="h-3.5 w-3.5 shrink-0 text-slate/60" strokeWidth={1.5} aria-hidden="true" />
                                  ) : (
                                    <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-dashed border-slate/60" aria-hidden="true" />
                                  )}
                                  <span className={`t-small font-normal ${proven ? 'text-charcoal' : reached ? 'text-ink' : 'text-slate'}`}>
                                    {skill.label}
                                  </span>
                                </button>
                                <div className="flex shrink-0 items-center gap-2">
                                  {level >= 2 && <MasteryBadge level={level} />}
                                  {!proven && firstUnlocked && (
                                    <Link
                                      href={`/room/${firstUnlocked.tier}/drill-${firstUnlocked.drillIndex + 1}`}
                                      className="t-chip font-medium text-scale-ink hover:underline"
                                    >
                                      Practice →
                                    </Link>
                                  )}
                                </div>
                              </div>
                              {isSkillOpen && reached && (
                                <div className="mt-1.5 flex animate-rise flex-col gap-2 rounded-panel bg-deep/50 px-4 py-3">
                                  <div>
                                    <span className="t-label text-profit-ink">Strong move</span>
                                    <p className="t-small text-ink">{skill.talk_track.strong}</p>
                                  </div>
                                  <div>
                                    <span className="t-label text-slate">Weak move</span>
                                    <p className="t-small text-slate">{skill.talk_track.weak}</p>
                                  </div>
                                  <div>
                                    <span className="t-label text-slate">Proof</span>
                                    <p className="t-small text-charcoal">{skill.talk_track.proof}</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          {trajectory && dealCurve.length > 0 && (
            <DealEquityChart
              curve={dealCurve}
              ghost={ghost}
              pathLabel={trajectoryLabel(trajectory)}
            />
          )}

          <SixAxisDiagnostic summary={sixAxis} hasActivity={repsOpen} />

          <ProofDossier
            seller={seller}
            digest={digest}
            wonCount={wonClusterSet.size}
            totalClusters={CLUSTER_IDS.length}
            presidentsStatus={ladder.statusLine}
            sixAxis={sixAxis}
            acvProtectedPct={activeAcvPct}
            soundOn={state.sound !== false}
          />
        </div>
      </WorkspacePage>
    </AppShell>
  );
}

