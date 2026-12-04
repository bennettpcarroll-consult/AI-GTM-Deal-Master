'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check, ChevronDown, Circle, Lock, Share2, Trophy } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { FactLink } from '@/components/fact-link';
import { FieldSignalCard } from '@/components/field-signal';
import { Glyph } from '@/components/glyph';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { SegmentedProgressBar } from '@/components/segmented-progress-bar';
import { Loading, VendorBadge } from '@/components/ui';
import { briefFor, type BriefSection, type CompanyBrief } from '@/lib/brief';
import { loadCurriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, type Skill } from '@/lib/curriculum/schema';
import { dayKey } from '@/lib/engagement';
import { forecastFor } from '@/lib/forecast';
import { resolvePresidentsClubLadder } from '@/lib/role-archetypes';
import { dueSharpen } from '@/lib/sharpen';
import { masteryMap, whereTaught } from '@/lib/skills';
import { tierUnlocked, type Trajectory } from '@/lib/store';
import type { AiVerticalSlug } from '@/lib/tokens';
import { useAppState } from '@/lib/use-app-state';
import { selectWonTerritories } from '@/state/masterySelectors';

const CLUSTER_TO_SLUG: Record<string, AiVerticalSlug> = {
  compute_cloud: 'compute-cloud',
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
  const { state } = useAppState();
  const [tab, setTab] = useState<'cabinet' | 'brief'>('cabinet');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const curriculum = loadCurriculum();

  if (!state) return <Loading />;

  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const mastery = masteryMap(curriculum, state, trajectory);
  const repsOpen = state.trajectories.some((candidate) => candidate.sessions.length > 0);
  const due = trajectory ? dueSharpen(state, trajectory.id, dayKey()).length : 0;
  const brief = trajectory ? briefFor(curriculum, trajectory, undefined, state.reviewer) : null;
  const pathLabel = trajectory
    ? `${brief?.seat.name ?? curriculum.clusters[trajectory.clusterId]?.display_name ?? ''} × ${curriculum.verticals[trajectory.verticalId]?.short_name ?? ''}`
    : undefined;

  const isUnlocked = (skill: Skill) => {
    const level = mastery[skill.id] ?? 1;
    const places = whereTaught(curriculum, skill.id, trajectory);
    return (
      level > 1 ||
      state.reviewer ||
      (trajectory ? places.some(({ tier }) => tierUnlocked(trajectory, tier, state.reviewer)) : false)
    );
  };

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
    for (const candidate of matchingPaths) {
      const f = forecastFor(curriculum, candidate);
      const pct = f.slots > 0 ? Math.round((f.verified / f.slots) * 100) : 0;
      if (pct > bestPct) bestPct = pct;
    }
    return {
      clusterId,
      slug,
      shortLabel: cluster.display_name,
      won: isWon,
      progressPct: isWon ? 100 : bestPct
    };
  });

  return (
    <AppShell state={state} trajectory={trajectory}>
      <WorkspacePage>
        <PageShellHeader
          title="Skills"
          context={pathLabel}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {brief && (
                <div className="inline-flex rounded-tile border border-hairline bg-paper p-0.5" role="tablist" aria-label="Skills view">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'cabinet'}
                    onClick={() => setTab('cabinet')}
                    className={`rounded-sm px-3 py-1 t-chip font-medium transition ${
                      tab === 'cabinet' ? 'bg-ink text-white' : 'text-slate hover:text-ink'
                    }`}
                  >
                    Cabinet
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'brief'}
                    onClick={() => setTab('brief')}
                    className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1 t-chip font-medium tabular-nums transition ${
                      tab === 'brief' ? 'bg-ink text-white' : 'text-slate hover:text-ink'
                    }`}
                  >
                    {brief.seat.name} Brief ({brief.unlocked}/{brief.sections.length})
                  </button>
                </div>
              )}

              {repsOpen ? (
                <Link
                  href="/reps"
                  className="inline-flex h-8 items-center gap-1.5 rounded-tile border border-hairline bg-paper px-3 t-chip font-medium text-ink transition hover:border-rule-strong hover:bg-deep/40"
                >
                  Daily reps{due > 0 ? ` (${due})` : ''}
                </Link>
              ) : (
                <span className="inline-flex h-8 items-center gap-1.5 rounded-tile border border-hairline bg-deep/40 px-3 t-chip font-normal text-slate">
                  <Lock className="h-3 w-3 stroke-1" aria-hidden="true" />
                  Daily reps
                </span>
              )}
            </div>
          }
        />

        {tab === 'brief' && brief && trajectory ? (
          <IntegratedBriefView brief={brief} trajectory={trajectory} />
        ) : (
          <div className="flex flex-col gap-4">
            {/* Apex Band: President's Club */}
            <section
              aria-label="President's Club"
              className="vault-parchment-wash print-memo flex flex-wrap items-center justify-between gap-4 rounded-card border border-award-vault-gold-soft px-5 py-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-award-vault-edge text-award-vault-gold">
                  <Trophy className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </div>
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
            <section aria-label="Vertical trophies" className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {verticalTrophies.map((t) => (
                <div
                  key={t.clusterId}
                  className={`relative flex flex-col items-center justify-center overflow-hidden rounded-panel px-3 py-4 text-center ${
                    t.won
                      ? 'border border-hairline bg-paper shadow-sm'
                      : 'border border-dashed border-hairline bg-deep/30'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full ${
                      t.won ? 'bg-profit-soft text-scale-ink' : 'text-slate/50'
                    }`}
                  >
                    <Trophy className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <div className="mt-2 flex items-center justify-center gap-1.5">
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${SLUG_DOT_CLASS[t.slug]}`} aria-hidden="true" />
                    <span className={`line-clamp-1 t-chip ${t.won ? 'font-medium text-ink' : 'font-normal text-slate'}`}>
                      {t.shortLabel}
                    </span>
                  </div>
                  {!t.won && t.progressPct > 0 && (
                    <div className="absolute inset-x-3 bottom-0 h-0.5 overflow-hidden rounded-full bg-deep">
                      <div className="h-full bg-scale-ink" style={{ width: `${t.progressPct}%` }} />
                    </div>
                  )}
                </div>
              ))}
            </section>

            {/* Silent Skills Accordion (Inline Dropdown — Zero Right-Side Text, Zero Drawer) */}
            <section
              aria-label="Skill competencies"
              className="divide-y divide-hairline overflow-hidden rounded-card border border-hairline bg-paper shadow-sm"
            >
              {curriculum.families.map((family) => {
                const done = family.skills.filter((s) => (mastery[s.id] ?? 1) >= 3).length;
                const total = family.skills.length;
                const anyUnlocked = family.skills.some((s) => isUnlocked(s));
                const locked = !anyUnlocked;
                const isOpen = expandedId === family.id;

                return (
                  <div key={family.id}>
                    <button
                      type="button"
                      disabled={locked}
                      aria-expanded={!locked ? isOpen : undefined}
                      onClick={() => setExpandedId(isOpen ? null : family.id)}
                      className="flex h-14 w-full items-center gap-4 px-5 text-left transition-colors hover:bg-deep/40 disabled:cursor-default disabled:hover:bg-paper"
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
                        <Lock className="h-3.5 w-3.5 shrink-0 text-slate/60" strokeWidth={1.5} aria-hidden="true" />
                      ) : (
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-slate transition-transform ${
                            isOpen ? 'rotate-180 text-ink' : ''
                          }`}
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      )}
                    </button>

                    {isOpen && !locked && (
                      <div className="space-y-2 border-t border-hairline bg-deep/30 px-5 py-3">
                        {family.skills
                          .filter((s) => isUnlocked(s))
                          .map((skill) => {
                            const proven = (mastery[skill.id] ?? 1) >= 3;
                            const firstUnlocked = whereTaught(curriculum, skill.id, trajectory).find(
                              ({ tier }) => trajectory && tierUnlocked(trajectory, tier, state.reviewer)
                            );
                            return (
                              <div key={skill.id} className="flex items-center justify-between gap-3 py-0.5">
                                <div className="flex items-center gap-2">
                                  {proven ? (
                                    <Check className="h-3.5 w-3.5 shrink-0 text-profit-ink" strokeWidth={1.75} aria-hidden="true" />
                                  ) : (
                                    <Circle className="h-3.5 w-3.5 shrink-0 text-slate/60" strokeWidth={1.5} aria-hidden="true" />
                                  )}
                                  <span className={`t-small ${proven ? 'font-normal text-charcoal' : 'font-normal text-ink'}`}>
                                    {skill.label}
                                  </span>
                                </div>
                                {!proven && firstUnlocked && (
                                  <Link
                                    href={`/room/${firstUnlocked.tier}/drill-${firstUnlocked.drillIndex + 1}`}
                                    className="t-chip font-medium text-scale-ink hover:underline"
                                  >
                                    Practice →
                                  </Link>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          </div>
        )}
      </WorkspacePage>
    </AppShell>
  );
}

function pillarQuote(trajectory: Trajectory, tier: number): { content: string; speakerRole: string } | undefined {
  const turns = trajectory.sessions
    .filter((session) => session.tier === tier && session.mode === 'drill' && session.passed)
    .flatMap((session) => session.transcript.filter((turn) => turn.speaker === 'buyer' && turn.reveal === 'verbatim'));
  return (
    turns.find((turn) =>
      /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|twenty|hundred|thousand|million|percent)\b/i.test(turn.content)
    ) ?? turns[0]
  );
}

function IntegratedBriefView({ brief, trajectory }: { brief: CompanyBrief; trajectory: Trajectory }) {
  const pitchSection = brief.sections.find((s) => s.id === 'pitch');
  const chapters = brief.sections.filter((s) => s.id !== 'pitch');

  return (
    <div className="flex flex-col gap-4">
      {pitchSection && (
        <section className="rounded-card border border-hairline bg-paper p-6 shadow-sm" aria-label="Your pitch">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2">
              <VendorBadge id={brief.seat.id} alt={brief.seat.name} size="sm" />
              <span className="t-label text-slate">Your pitch</span>
            </span>
            <span className="t-chip tabular-nums text-slate">
              {brief.unlocked}/{brief.sections.length} unlocked
            </span>
          </div>
          <p className="mt-3 t-heading font-medium text-ink">{brief.seat.value}</p>
          <div className="mt-4 rounded-tile border-l-2 border-l-scale-ink bg-deep/50 px-4 py-3">
            <p className="t-label text-scale-ink">Own the narrative</p>
            <p className="mt-1 t-body font-normal text-charcoal">{brief.seat.narrative}</p>
          </div>
        </section>
      )}

      <section className="divide-y divide-hairline overflow-hidden rounded-card border border-hairline bg-paper shadow-sm" aria-label="Brief chapters">
        {chapters.map((section) => {
          const won = section.unlockTier > 0 ? pillarQuote(trajectory, section.unlockTier) : undefined;
          if (!section.unlocked) {
            return (
              <div key={section.id} className="flex h-14 items-center justify-between gap-4 px-5">
                <div className="flex items-center gap-3">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-slate/60" strokeWidth={1.5} aria-hidden="true" />
                  <span className="t-small font-medium text-charcoal">{section.title}</span>
                </div>
                <span className="rounded-sm bg-deep px-2 py-0.5 t-chip font-medium text-slate">
                  Pillar 0{section.unlockTier}
                </span>
              </div>
            );
          }

          return (
            <div key={section.id} className="flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="t-label text-slate">{section.title}</h2>
                <span className="t-chip font-medium text-profit-ink">Unlocked</span>
              </div>
              {won && (
                <p className="flex flex-col gap-0.5 border-l-2 border-l-scale-ink pl-3">
                  <span className="t-body italic text-ink">“{won.content}”</span>
                  <span className="t-chip text-slate">{won.speakerRole}</span>
                </p>
              )}
              <BriefChapterBody id={section.id} brief={brief} />
            </div>
          );
        })}
      </section>
    </div>
  );
}

function BriefChapterBody({ id, brief }: { id: BriefSection['id']; brief: CompanyBrief }) {
  const { seat } = brief;
  if (id === 'win') {
    return (
      <dl className="grid gap-3 t-body">
        <div>
          <dt className="t-label text-profit-ink">Where you win</dt>
          <dd className="mt-1 text-charcoal">{seat.wins}</dd>
        </div>
        <div>
          <dt className="t-label text-leak-ink">Where they&apos;ll hit you</dt>
          <dd className="mt-1 text-charcoal">{seat.exposed}</dd>
        </div>
      </dl>
    );
  }
  if (id === 'rivals') {
    return (
      <ul className="flex flex-col gap-3">
        {brief.rivals.map(({ rival, counter }) => (
          <li key={rival.id} className="flex flex-col gap-0.5">
            <span className="t-small font-medium text-ink">{rival.name}</span>
            <span className="t-body text-charcoal">{counter}</span>
          </li>
        ))}
      </ul>
    );
  }
  if (id === 'proof') {
    return (
      <div className="flex flex-col gap-3">
        {brief.facts.map((fact) => (
          <FactLink key={fact.text} fact={fact} />
        ))}
        {brief.proof.map((signal) => (
          <FieldSignalCard key={signal.id} signal={signal} />
        ))}
      </div>
    );
  }
  return (
    <ul className="flex flex-col gap-3">
      {brief.rivals.map(({ rival }) => (
        <li key={rival.id} className="flex flex-col gap-0.5">
          <span className="t-label text-slate">vs {rival.name}</span>
          <span className="t-body italic text-ink">“{rival.ask}”</span>
        </li>
      ))}
    </ul>
  );
}
