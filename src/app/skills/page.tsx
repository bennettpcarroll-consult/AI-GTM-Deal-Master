'use client';

import { useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { SellerDossierHero, type DisciplineAxis } from '@/components/skills/seller-dossier-hero';
import { SkillMedallionGrid } from '@/components/skills/skill-medallion-grid';
import { Loading } from '@/components/ui';
import { categoryStyle } from '@/lib/brand';
import { briefFor } from '@/lib/brief';
import { loadCurriculum, scenarioFor, seatDealFor } from '@/lib/curriculum/load';
import { dayKey } from '@/lib/engagement';
import { dueSharpen } from '@/lib/sharpen';
import { masteryMap, whereTaught } from '@/lib/skills';
import { tierUnlocked } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

export default function SkillsPage() {
  const { state } = useAppState();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const curriculum = loadCurriculum();
  if (!state) return <Loading />;
  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const catStyle = categoryStyle(trajectory ? curriculum.clusters[trajectory.clusterId]?.stack_order : undefined);
  const mastery = masteryMap(curriculum, state, trajectory);
  const repsOpen = state.trajectories.some((candidate) => candidate.sessions.length > 0);
  const due = trajectory ? dueSharpen(state, trajectory.id, dayKey()).length : 0;
  const brief = trajectory ? briefFor(curriculum, trajectory, undefined, state.reviewer) : null;
  const seatDeal = trajectory ? seatDealFor(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId) : undefined;
  const pathDeal = trajectory ? scenarioFor(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId).deal : undefined;
  const strongFor = (skillId: string) => seatDeal?.rep_overrides?.[skillId]?.strong ?? pathDeal?.rep_overrides?.[skillId]?.strong;
  const pathLabel = trajectory
    ? `${brief?.seat.name ?? curriculum.clusters[trajectory.clusterId]?.display_name ?? ''} × ${curriculum.verticals[trajectory.verticalId]?.display_name ?? ''}`
    : 'Skills';

  const counts = {
    certified: Object.values(mastery).filter((v) => v === 4).length,
    proven: Object.values(mastery).filter((v) => v === 3).length,
    practiced: Object.values(mastery).filter((v) => v === 2).length
  };

  const axes: DisciplineAxis[] = curriculum.families.map((family) => ({
    id: family.id,
    label: family.display_name.replace(' Selling', '').replace('Sales ', ''),
    done: family.skills.filter((skill) => (mastery[skill.id] ?? 1) >= 3).length,
    total: family.skills.length
  }));

  // Smart Default: first pillar that has at least one unlocked, un-proven skill
  const defaultCategory =
    curriculum.families.find((family) =>
      family.skills.some((skill) => {
        if ((mastery[skill.id] ?? 1) >= 3) return false;
        const places = whereTaught(curriculum, skill.id, trajectory);
        return (
          state.reviewer ||
          (trajectory ? places.some(({ tier }) => tierUnlocked(trajectory, tier, state.reviewer)) : false)
        );
      })
    )?.id ?? curriculum.families[0]!.id;

  const activeCategoryId = selectedCategory ?? defaultCategory;

  return (
    <AppShell state={state} trajectory={trajectory}>
      <div className="flex flex-col gap-6">
        <SellerDossierHero
          pathLabel={pathLabel}
          axes={axes}
          counts={counts}
          accent={catStyle.ink}
          repsOpen={repsOpen}
          due={due}
          brief={brief ? { seatName: brief.seat.name, unlocked: brief.unlocked, total: brief.sections.length } : null}
          activeCategoryId={activeCategoryId}
          onSelectCategory={setSelectedCategory}
        />

        <SkillMedallionGrid
          curriculum={curriculum}
          state={state}
          trajectory={trajectory}
          mastery={mastery}
          accent={catStyle.ink}
          strongFor={strongFor}
          activeCategoryId={activeCategoryId}
          onSelectCategory={setSelectedCategory}
        />
      </div>
    </AppShell>
  );
}
