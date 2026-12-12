'use client';

import { useEffect, useRef, useState } from 'react';
import { UserRound } from 'lucide-react';
import { publicAsset } from '@/lib/logos';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';

export function RolePortrait({
  assignment,
  size = 'lg',
  posture = 'open',
  ringClass = 'ring-1 ring-rule-strong'
}: {
  assignment: ArchetypeAssignment;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  posture?: 'open' | 'leaning_in' | 'guarded';
  ringClass?: string;
}) {
  const sizeClass =
    size === 'xl' ? 'h-16 w-16' : size === 'lg' ? 'h-12 w-12' : size === 'md' ? 'h-9 w-9' : size === 'sm' ? 'h-7 w-7' : 'h-6 w-6';
  const frameClass = size === 'lg' || size === 'xl' ? 'rounded-t-full rounded-b-tile' : 'rounded-tile';
  const postureClass =
    posture === 'leaning_in'
      ? 'portrait-leaning'
      : posture === 'guarded'
        ? 'portrait-guarded'
        : '';
  // Base-path aware, so the QA build under a sub-path finds the same files (audit 2026-12-05, P0: blank portraits).
  const src = publicAsset(assignment.src ?? `/avatars/cast-${String(assignment.avatarIndex).padStart(2, '0')}.webp`);
  const [imgError, setImgError] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setImgError(false);
    const node = img.current;
    if (!node) return;
    // A prerendered image can fail before React hydrates and attaches onError; verify via decode()
    // so newly mounted client <img> nodes are never unmounted before their network fetch begins.
    let cancelled = false;
    if (node.complete && node.naturalWidth === 0 && node.currentSrc) {
      if (typeof node.decode === 'function') {
        node.decode().then(
          () => {
            if (!cancelled) setImgError(false);
          },
          () => {
            if (!cancelled && node.complete && node.naturalWidth === 0) setImgError(true);
          }
        );
      }
    }
    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center text-ink transition-all duration-rise ease-out ${frameClass} ${sizeClass} ${ringClass} ${postureClass}`}
      style={{ background: assignment.wash }}
      aria-hidden="true"
    >
      {imgError ? (
        <UserRound className="h-1/2 w-1/2 text-slate" strokeWidth={1.5} />
      ) : (
        <img
          ref={img}
          src={src}
          alt=""
          className={`h-full w-full object-cover ${frameClass}`}
          loading="eager"
          decoding="sync"
          onLoad={() => setImgError(false)}
          onError={() => setImgError(true)}
        />
      )}
    </span>
  );
}
