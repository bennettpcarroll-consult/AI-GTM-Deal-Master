'use client';

import { useState } from 'react';
import { IconTile } from '@/components/glyph';
import { companyInitial, isDarkSurface, logoFor, publicAsset, tileMark } from '@/lib/logos';

/**
 * The 48px company tile on "Who do you sell for?". The mark sits inside the existing
 * IconTile (object-contain, pack padding in the file). A missing or broken file falls
 * back to the company's initial. The tile stays aria-hidden because the row already
 * says the name; the alt text is the company name for when the image is shown.
 */
export function CompanyMark({
  name,
  src,
  tint,
  color,
  onError
}: {
  name: string;
  src?: string;
  tint: string;
  color: string;
  onError?: () => void;
}) {
  if (!src) {
    return (
      <IconTile tint={tint} color={color}>
        <span className="t-item">{companyInitial(name)}</span>
      </IconTile>
    );
  }
  return (
    <IconTile tint={tint} color={color} className="overflow-hidden">
      <img src={src} alt={name} width={48} height={48} className="h-12 w-12 object-contain" onError={onError} />
    </IconTile>
  );
}

export function CompanyLogo({ id, name, tint, color }: { id: string; name: string; tint: string; color: string }) {
  const logo = logoFor(id, name);
  const mark = logo ? tileMark(logo, isDarkSurface(tint)) : undefined;
  const [failed, setFailed] = useState(false);
  const src = mark && !failed ? publicAsset(mark.src) : undefined;
  return <CompanyMark name={name} tint={tint} color={color} src={src} onError={src ? () => setFailed(true) : undefined} />;
}
