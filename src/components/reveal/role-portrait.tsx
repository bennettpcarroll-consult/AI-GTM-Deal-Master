'use client';

import { Building2, Coins, Compass, Cpu, Layers, Radio, Scale, Shield } from 'lucide-react';
import type { ArchetypeAssignment, PortraitVariant, RoleArchetype } from '@/lib/role-archetypes';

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

/**
 * Minimal ink-and-wash editorial bust SVG (Notion Faces × Monocle spot art).
 * Deliberately gender-neutral, zero skin-tone or demographic clichés.
 * 3 distinct silhouettes (variant 0, 1, 2) ensure no two seats at the same table look identical.
 */
function EditorialBust({ variant }: { variant: PortraitVariant }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className="h-full w-full" aria-hidden="true">
      {/* Shoulders & collar */}
      {variant === 0 && (
        <path
          d="M7 35c1.5-5.5 5.5-8 11-8s9.5 2.5 11 8M13.5 27.5l4.5 4 4.5-4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {variant === 1 && (
        <path
          d="M6.5 35c1.5-5.5 5.8-8.2 11.5-8.2S28 29.5 29.5 35M14 27.2c1.2 1.8 6.8 1.8 8 0"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
      {variant === 2 && (
        <path
          d="M7 35c1.5-5.5 5.5-8 11-8s9.5 2.5 11 8M15 27.2v4.5M21 27.2v4.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}

      {/* Head */}
      <circle cx="18" cy="15.5" r="6.2" stroke="currentColor" strokeWidth="1.6" />

      {/* Hairline silhouette */}
      {variant === 0 && (
        <path
          d="M11.8 14.5c.4-3.8 3.2-6.2 6.4-6.2 3.3 0 5.8 2.2 6 5.8-1.6-1.4-3.8-2-6.2-1.8-2.4.2-4.4.9-6.2 2.2Z"
          fill="currentColor"
        />
      )}
      {variant === 1 && (
        <path
          d="M11.6 15.2c0-4.2 2.8-7 6.4-7s6.4 2.8 6.4 7c-1.4-2.2-3.6-3.2-6.4-3.2s-5 1-6.4 3.2Z"
          fill="currentColor"
        />
      )}
      {variant === 2 && (
        <path
          d="M12 14.8c.5-3.9 3-6.4 6.2-6.4 2.8 0 5.4 1.8 5.8 5.2-1.2-1.8-3.2-2.6-5.6-2.4-2.8.2-4.6 1.4-6.4 3.6Z"
          fill="currentColor"
        />
      )}

      {/* Minimal glasses on variant 1 */}
      {variant === 1 && (
        <g stroke="currentColor" strokeWidth="1.25">
          <circle cx="15.4" cy="15.8" r="1.6" />
          <circle cx="20.6" cy="15.8" r="1.6" />
          <path d="M17 15.8h2" />
        </g>
      )}
    </svg>
  );
}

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

  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center text-ink transition-all duration-rise ease-out ${frameClass} ${sizeClass} ${ringClass} ${postureClass}`}
      style={{ background: assignment.wash }}
      aria-hidden="true"
    >
      <EditorialBust variant={assignment.variant} />
      {size !== 'sm' && (
        <span className="absolute -bottom-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-paper text-ink ring-1 ring-hairline">
          <Emblem className="h-2.5 w-2.5" strokeWidth={2.25} />
        </span>
      )}
    </span>
  );
}
