'use client';

import { useState } from 'react';
import { companyInitial, logoFor, publicAsset, tileMark } from '@/lib/logos';

/**
 * The 48px company mark on "Who do you sell for?". It sits directly on the card's
 * paper, with no tile, fill or border. A missing or broken file falls back to the
 * company's initial on a neutral deep tile. The mark stays aria-hidden because the
 * row already says the name; the alt text is the company name for when the image is shown.
 */
export function CompanyMark({ name, src, onError, size = 'mark' }: { name: string; src?: string; onError?: () => void; size?: 'mark' | 'tile' }) {
  const box = size === 'tile' ? 'h-7 w-7' : 'h-12 w-12';
  if (!src) {
    return (
      <span className={`grid ${box} shrink-0 place-items-center rounded-panel bg-deep text-body font-medium text-ink`} aria-hidden="true">
        {companyInitial(name)}
      </span>
    );
  }
  return <img src={src} alt={name} width={48} height={48} className={`${box} shrink-0 object-contain`} aria-hidden="true" onError={onError} />;
}

/** `tile` draws the mark inside setup's shared 48px ChoiceTile, the same box as every category and industry glyph. */
export function CompanyLogo({ id, name, size = 'mark' }: { id: string; name: string; size?: 'mark' | 'tile' }) {
  const logo = logoFor(id, name);
  // Onboarding is paper, a light surface, so the primary mark is the one that reads.
  const mark = logo ? tileMark(logo, false) : undefined;
  const [failed, setFailed] = useState(false);
  const src = mark && !failed ? publicAsset(mark.src) : undefined;
  return <CompanyMark name={name} src={src} size={size} onError={src ? () => setFailed(true) : undefined} />;
}
