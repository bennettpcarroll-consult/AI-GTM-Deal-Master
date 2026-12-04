'use client';

import { useEffect, useState } from 'react';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';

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
        <span className="t-chip font-medium tracking-wide text-ink">{initials}</span>
      ) : (
        <img
          src={src}
          alt=""
          className={`h-full w-full object-cover ${frameClass}`}
          loading="eager"
          onError={() => setImgError(true)}
        />
      )}
    </span>
  );
}
