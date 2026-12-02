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
 * Lifelike editorial ink-and-wash bust SVGs (6 distinct silhouettes).
 * Natural head/jawline proportions, subtle facial expression, varied hairstyles,
 * eyewear, and tailored collars—zero clip-art stick figures.
 */
function EditorialBust({ variant }: { variant: PortraitVariant }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
      {/* Tailored shoulders & collars */}
      {variant === 0 && (
        <path
          d="M7 39c1.6-6.2 6.2-9.2 13-9.2s11.4 3 13 9.2M14.5 30l5.5 5 5.5-5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {variant === 1 && (
        <path
          d="M6.5 39c1.8-6.4 6.5-9.4 13.5-9.4s11.7 3 13.5 9.4M15.5 29.8c1.5 2 7.5 2 9 0"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      {variant === 2 && (
        <path
          d="M7.5 39c1.5-6 6-9 12.5-9s11 3 12.5 9M16 29.8l4 3.2 4-3.2M20 33v6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {variant === 3 && (
        <path
          d="M7 39c1.6-6 6.2-8.8 13-8.8s11.4 2.8 13 8.8M15 30.2v3.6c0 1.4 2.2 2.2 5 2.2s5-.8 5-2.2v-3.6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      {variant === 4 && (
        <path
          d="M7 39c1.6-6.2 6-9.2 13-9.2s11.4 3 13 9.2M13.5 30.5l4.5 6.5M26.5 30.5l-4.5 6.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      {variant === 5 && (
        <path
          d="M7.5 39c1.5-6 6-9 12.5-9s11 3 12.5 9M16 30.5c1.2 1.2 6.8 1.2 8 0"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}

      {/* Neck */}
      <path d="M17.5 24.8v4.2M22.5 24.8v4.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />

      {/* Natural jawline & head contour */}
      <path
        d="M13.5 16.5c0-4.2 2.8-7.2 6.5-7.2s6.5 3 6.5 7.2c0 4.4-2.8 8.3-6.5 8.3s-6.5-3.9-6.5-8.3Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />

      {/* Subtle eyes & calm expression */}
      <circle cx="17.5" cy="17.2" r="0.9" fill="currentColor" />
      <circle cx="22.5" cy="17.2" r="0.9" fill="currentColor" />
      <path d="M18.3 21.2c1 .7 2.4.7 3.4 0" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />

      {/* 6 distinct hairstyles */}
      {variant === 0 && (
        <path
          d="M13.3 15.8c.2-4.4 3-7.3 6.8-7.3 3.8 0 6.5 2.7 6.6 6.8-1.6-1.6-4-2.3-6.8-2-2.6.2-4.8 1-6.6 2.5Z"
          fill="currentColor"
        />
      )}
      {variant === 1 && (
        <path
          d="M13 16.5c0-4.8 3.1-8 7-8s7 3.2 7 8c-1.5-2.6-3.9-3.8-7-3.8s-5.5 1.2-7 3.8Z"
          fill="currentColor"
        />
      )}
      {variant === 2 && (
        <path
          d="M12.5 17.5c-.5-4.8 2.6-9 7.5-9s8 4.2 7.5 9c-.8-2.4-2.2-4-4.2-4.5-1.4-.4-5.2-.4-6.6 0-2 .5-3.4 2.1-4.2 4.5Z"
          fill="currentColor"
        />
      )}
      {variant === 3 && (
        <path
          d="M13 18.8c-.4-5.5 2.6-10 7-10s7.4 4.5 7 10c-1-3.4-3-5.2-7-5.2s-6 1.8-7 5.2Z"
          fill="currentColor"
        />
      )}
      {variant === 4 && (
        <path
          d="M13.5 14.5c.6-3.8 3.2-6.2 6.5-6.2 3.3 0 5.9 2.4 6.5 6.2-1.8-1.2-4-1.6-6.5-1.6s-4.7.4-6.5 1.6Z"
          fill="currentColor"
        />
      )}
      {variant === 5 && (
        <>
          <circle cx="20" cy="7.5" r="2.6" fill="currentColor" />
          <path
            d="M13.3 15.8c.4-4.2 3.1-7 6.7-7s6.3 2.8 6.7 7c-1.6-1.8-4-2.6-6.7-2.6s-5.1.8-6.7 2.6Z"
            fill="currentColor"
          />
        </>
      )}

      {/* Eyewear on variants 1 (round) and 4 (rectangular) */}
      {variant === 1 && (
        <g stroke="currentColor" strokeWidth="1.15">
          <circle cx="17.2" cy="17.2" r="1.9" />
          <circle cx="22.8" cy="17.2" r="1.9" />
          <path d="M19.1 17.2h1.8" />
        </g>
      )}
      {variant === 4 && (
        <g stroke="currentColor" strokeWidth="1.15">
          <rect x="15.1" y="15.6" width="3.8" height="2.8" rx="0.6" />
          <rect x="21.1" y="15.6" width="3.8" height="2.8" rx="0.6" />
          <path d="M18.9 17h2.2" />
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
