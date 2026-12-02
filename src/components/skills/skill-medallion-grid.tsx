'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Circle, Lock, Star, X } from 'lucide-react';
import { Glyph } from '@/components/glyph';
import { MasteryBadge } from '@/components/ui';
import type { Curriculum } from '@/lib/curriculum/load';
import type { Skill, Tier } from '@/lib/curriculum/schema';
import { whereTaught } from '@/lib/skills';
import { tierUnlocked, type AppState, type Trajectory } from '@/lib/store';
import { COLOR } from '@/lib/tokens';

export function SkillMedallionGrid({
  curriculum,
  state,
  trajectory,
  mastery,
  accent,
  strongFor,
  activeCategoryId,
  onSelectCategory
}: {
  curriculum: Curriculum;
  state: AppState;
  trajectory: Trajectory | undefined;
  mastery: Record<string, 1 | 2 | 3 | 4>;
  accent: string;
  strongFor: (skillId: string) => string | undefined;
  activeCategoryId: string;
  onSelectCategory: (id: string) => void;
}) {
  const [selected, setSelected] = useState<Skill | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const activeFamily =
    curriculum.families.find((f) => f.id === activeCategoryId) ?? curriculum.families[0]!;

  const isUnlocked = (skill: Skill) => {
    const level = mastery[skill.id] ?? 1;
    const places = whereTaught(curriculum, skill.id, trajectory);
    return (
      level > 1 ||
      state.reviewer ||
      (trajectory ? places.some(({ tier }) => tierUnlocked(trajectory, tier, state.reviewer)) : false)
    );
  };

  const openSkills = activeFamily.skills.filter((s) => isUnlocked(s) && (mastery[s.id] ?? 1) < 3);
  const provenSkills = activeFamily.skills.filter((s) => (mastery[s.id] ?? 1) >= 3);
  const lockedSkills = activeFamily.skills.filter((s) => !isUnlocked(s));
  const provenCount = provenSkills.length;

  const selectedLevel = selected ? (mastery[selected.id] ?? 1) : 1;
  const selectedPlaces = selected ? whereTaught(curriculum, selected.id, trajectory) : [];

  return (
    <>
      {/* A. 4-Pillar Selector Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" role="tablist" aria-label="Skill pillars">
        {curriculum.families.map((family) => {
          const active = family.id === activeFamily.id;
          const done = family.skills.filter((skill) => (mastery[skill.id] ?? 1) >= 3).length;
          const total = family.skills.length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;

          return (
            <button
              key={family.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectCategory(family.id)}
              className={`relative flex flex-col gap-2 overflow-hidden rounded-panel border p-3 text-left transition ${
                active
                  ? 'border-ink bg-paper text-ink shadow-sm'
                  : 'border-hairline bg-paper/60 text-slate hover:bg-paper hover:text-ink'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: active ? accent : undefined }}>
                  <Glyph name={family.glyph} className="h-4 w-4" />
                </span>
                <span className="t-chip font-bold tabular-nums">
                  {done}/{total}
                </span>
              </div>
              <span className="t-small font-semibold leading-snug">
                {family.display_name.replace(' Selling', '').replace('Sales ', '')}
              </span>
              <span className="absolute inset-x-0 bottom-0 h-1 bg-deep" aria-hidden="true">
                <span
                  className="block h-full transition-all duration-rise"
                  style={{ width: `${pct}%`, background: active ? accent : COLOR.slate }}
                />
              </span>
            </button>
          );
        })}
      </div>

      {/* B. Single Expanded Pillar Panel */}
      <section
        key={activeFamily.id}
        role="tabpanel"
        aria-label={activeFamily.display_name}
        className="flex animate-rise flex-col gap-5 rounded-card border border-hairline bg-paper p-6 shadow-sm"
      >
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
          <div className="flex items-center gap-2">
            <span style={{ color: accent }}>
              <Glyph name={activeFamily.glyph} className="h-5 w-5" />
            </span>
            <h2 className="t-heading text-ink">{activeFamily.display_name}</h2>
          </div>
          <span className="t-small font-semibold tabular-nums text-slate">
            {provenCount} of {activeFamily.skills.length} proven
          </span>
        </header>

        {/* Up Next / Open Skills */}
        {openSkills.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="t-label">Up next</p>
            <ul className="flex flex-col gap-2">
              {openSkills.map((skill) => {
                const places = whereTaught(curriculum, skill.id, trajectory);
                const firstUnlocked = places.find(
                  ({ tier }) => trajectory && tierUnlocked(trajectory, tier, state.reviewer)
                );
                return (
                  <li
                    key={skill.id}
                    className="flex items-center justify-between gap-3 rounded-tile border border-hairline bg-paper px-4 py-3 transition hover:border-rule-strong"
                  >
                    <button
                      type="button"
                      onClick={() => setSelected(skill)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <Circle className="h-4 w-4 shrink-0 text-slate" strokeWidth={2} aria-hidden="true" />
                      <span className="t-small font-semibold text-ink">{skill.label}</span>
                    </button>
                    {firstUnlocked ? (
                      <Link
                        href={`/room/${firstUnlocked.tier}/drill-${firstUnlocked.drillIndex + 1}`}
                        className="inline-flex shrink-0 items-center gap-1 t-chip font-semibold text-ink hover:underline"
                        style={{ color: accent }}
                      >
                        Practice <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelected(skill)}
                        className="t-chip font-semibold text-slate hover:text-ink"
                      >
                        View
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Proven / Certified Skills */}
        {provenSkills.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="t-label">Proven</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {provenSkills.map((skill) => {
                const certified = (mastery[skill.id] ?? 1) === 4;
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => setSelected(skill)}
                    style={
                      certified
                        ? { background: COLOR.crestInk, borderColor: COLOR.crestInk }
                        : { background: COLOR.provenPaper }
                    }
                    className={`flex items-center gap-2 rounded-tile border px-3 py-2 text-left transition ${
                      certified
                        ? 'text-white hover:opacity-90'
                        : 'border-profit/40 text-ink hover:border-profit'
                    }`}
                  >
                    {certified ? (
                      <Star className="h-4 w-4 shrink-0" style={{ color: COLOR.crestGold }} fill={COLOR.crestGold} />
                    ) : (
                      <Check className="h-4 w-4 shrink-0 text-profit-ink" strokeWidth={2.5} />
                    )}
                    <span className={`flex-1 t-small font-semibold ${certified ? 'text-white' : 'text-ink'}`}>
                      {skill.label}
                    </span>
                    <span className={`t-chip ${certified ? 'text-white/80' : 'text-profit-ink'}`}>
                      {certified ? 'Certified' : 'Proven'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Locked Skills (Collapsed by Default) */}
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
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selected.label}
          onClick={() => setSelected(null)}
        >
          <div
            className="flex w-full max-w-column flex-col gap-4 rounded-card border border-hairline bg-paper p-5 shadow-float"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <h2 className="t-heading text-ink">{selected.label}</h2>
                {selectedLevel > 1 && (
                  <div>
                    <MasteryBadge level={selectedLevel} />
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close skill detail"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate hover:bg-deep"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="t-small text-charcoal">{selected.definition}</p>

            <div className="grid gap-2">
              <div className="rounded-tile bg-profit-soft p-3">
                <p className="t-label text-profit-ink">Strong move</p>
                <p className="mt-1 t-body text-ink">“{strongFor(selected.id) ?? selected.talk_track.strong}”</p>
              </div>
              <div className="rounded-tile bg-deep p-3">
                <p className="t-label">Instead of</p>
                <p className="mt-1 t-body text-charcoal">“{selected.talk_track.weak}”</p>
              </div>
            </div>

            {trajectory && selectedPlaces.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedPlaces.map(({ tier, drillIndex }: { tier: Tier; drillIndex: number }) => {
                  const rubric = curriculum.rubrics[tier];
                  const unlocked = tierUnlocked(trajectory, tier, state.reviewer);
                  const label = rubric.drills[drillIndex]?.title ?? '';
                  return unlocked ? (
                    <Link
                      key={label}
                      href={`/room/${tier}/drill-${drillIndex + 1}`}
                      className="btn-quiet min-h-10 px-3 t-small"
                    >
                      {label}
                    </Link>
                  ) : (
                    <span
                      key={label}
                      className="inline-flex min-h-10 items-center rounded-full border border-dashed border-rule-strong px-3 t-small font-semibold text-slate"
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
