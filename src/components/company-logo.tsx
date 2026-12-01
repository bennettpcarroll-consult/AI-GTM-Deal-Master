'use client';

import { useState } from 'react';
import { IconTile } from '@/components/glyph';
import { isDarkSurface, logoForSeat, tileIcon } from '@/lib/logos';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/**
 * The company mark in the 48px seat tile. SVG when the pack has a symbol, the padded PNG when the
 * icon file is a lockup or raster-only. A missing file, or one that fails to load, keeps the initial.
 */
export function CompanyMark({ id, name, tint, color }: { id: string; name: string; tint: string; color: string }) {
  const logo = logoForSeat(id);
  const path = logo ? tileIcon(logo, isDarkSurface(tint)) : null;
  const src = path ? `${BASE}${path}` : null;
  const [broken, setBroken] = useState<string | null>(null);

  if (!src || broken === src) {
    return (
      <IconTile tint={tint} color={color}>
        <span className="t-item">{name.slice(0, 1)}</span>
      </IconTile>
    );
  }

  return (
    <IconTile tint={tint} color={color} decorative={false}>
      <img src={src} alt={name} width={48} height={48} className="h-12 w-12 object-contain" onError={() => setBroken(src)} />
    </IconTile>
  );
}
