'use client';

import { useEffect, useState } from 'react';
import { Building2, Coins, Compass, Cpu, Layers, Radio, Scale, Shield } from 'lucide-react';
import type { ArchetypeAssignment, RoleArchetype } from '@/lib/role-archetypes';

const EMBLEM: Record<RoleArchetype, typeof Coins> = {
  finance: Coins,
  risk: Shield,
  legal: Scale,
  tech: Cpu,
  ops: Layers,
  innovation: Compass,
  executive: Building2,
  gtm: Radio
};

export function RolePortrait({
  assignment,
  size = 'lg',
  posture = 'open',
  ringClass = 'ring-1 ring-rule-strong'
}: {
  assignment: ArchetypeAssignment;
  size?: 'sm' | 'md' | 'lg';
  posture?: 'open' | 'leaning_in' | 'guarded';
  ringClass?: string;
}) {
  const Emblem = EMBLEM[assignment.archetype];
  const sizeClass = size === 'lg' ? 'h-12 w-12' : size === 'md' ? 'h-9 w-9' : 'h-7 w-7';
  const frameClass = size === 'lg' ? 'rounded-t-full rounded-b-tile' : 'rounded-tile';
  const postureClass =
    posture === 'leaning_in'
      ? 'portrait-leaning'
      : posture === 'guarded'
        ? 'portrait-guarded'
        : '';
  const src = assignment.src ?? `/avatars/cast-${String(assignment.avatarIndex).padStart(2, '0')}.webp`;
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const initials = (assignment.archetype || '?').slice(0, 2).toUpperCase();

  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center text-ink transition-all duration-rise ease-out ${frameClass} ${sizeClass} ${ringClass} ${postureClass}`}
      style={{ background: assignment.wash }}
      aria-hidden="true"
    >
      {imgError ? (
        <span className="t-chip font-bold tracking-wide text-ink">{initials}</span>
      ) : (
        <img
          src={src}
          alt=""
          className={`h-full w-full object-cover ${frameClass}`}
          loading="eager"
          onError={() => setImgError(true)}
        />
      )}
      {size !== 'sm' && (
        <span className="absolute -bottom-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-paper text-ink ring-1 ring-hairline">
          <Emblem className="h-2.5 w-2.5" strokeWidth={2.25} />
        </span>
      )}
    </span>
  );
}
