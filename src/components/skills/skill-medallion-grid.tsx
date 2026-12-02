'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Check, Circle, Lock, Star, X } from 'lucide-react';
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
  strongFor
}: {
  curriculum: Curriculum;
  state: AppState;
  trajectory: Trajectory | undefined;
  mastery: Record<string, 1 | 2 | 3 | 4>;
  accent: string;
  strongFor: (skillId: string) => string | undefined;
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

  const selectedLevel = selected ? (mastery[selected.id] ?? 1) : 1;
  const selectedPlaces = selected ? whereTaught(curriculum, selected.id, trajectory) : [];

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        {curriculum.families.map((family) => {
          const earned = family.skills.filter((skill) => (mastery[skill.id] ?? 1) > 1).length;
          return (
            <section
              key={family.id}
              aria-label={family.display_name}
              className="flex flex-col gap-3 rounded-card border border-hairline bg-paper p-5 shadow-sm"
            >
              <header className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 t-label">
                  <span style={{ color: accent }}>
                    <Glyph name={family.glyph} className="h-4 w-4" />
                  </span>
                  {family.display_name}
                </h2>
                <span className="t-chip font-bold tabular-nums text-slate">
                  {earned}/{family.skills.length}
                </span>
              </header>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {family.skills.map((skill) => {
                  const level = mastery[skill.id] ?? 1;
                  const places = whereTaught(curriculum, skill.id, trajectory);
                  const unlocked =
                    level > 1 ||
                    state.reviewer ||
                    (trajectory ? places.some(({ tier }) => tierUnlocked(trajectory, tier, state.reviewer)) : false);

                  if (!unlocked) {
                    return (
                      <div
                        key={skill.id}
                        aria-disabled="true"
                        className="flex items-center gap-2 rounded-tile border border-dashed border-rule-strong bg-deep/60 p-3 opacity-50"
                      >
                        <Lock className="h-3.5 w-3.5 shrink-0 text-slate" aria-hidden="true" />
                        <span className="t-small leading-snug text-slate">{skill.label}</span>
                      </div>
                    );
                  }

                  const certified = level === 4;
                  const proven = level === 3;
                  const practiced = level === 2;

                  const tileStyle = certified
                    ? { background: COLOR.crestInk, borderColor: COLOR.crestInk }
                    : proven
                      ? { background: COLOR.provenPaper }
                      : undefined;

                  return (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => setSelected(skill)}
                      style={tileStyle}
                      className={`flex items-start gap-2 rounded-tile border p-3 text-left transition ${
                        certified
                          ? 'text-white shadow-sm hover:opacity-90'
                          : proven
                            ? 'border-profit/40 text-ink shadow-sm hover:border-profit'
                            : 'border-hairline bg-paper text-ink hover:border-rule-strong'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0" aria-hidden="true">
                        {certified ? (
                          <Star className="h-4 w-4" style={{ color: COLOR.crestGold }} fill={COLOR.crestGold} />
                        ) : proven ? (
                          <Check className="h-4 w-4 text-profit-ink" strokeWidth={2.5} />
                        ) : (
                          <Circle className="h-4 w-4 text-slate" strokeWidth={2} />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block t-small font-semibold leading-snug ${certified ? 'text-white' : 'text-ink'}`}>
                          {skill.label}
                        </span>
                        {(certified || proven || practiced) && (
                          <span
                            className={`mt-0.5 block t-chip ${
                              certified ? 'text-white/80' : proven ? 'text-profit-ink' : 'text-slate'
                            }`}
                          >
                            {certified ? 'Certified' : proven ? 'Proven' : 'Practiced'}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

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
