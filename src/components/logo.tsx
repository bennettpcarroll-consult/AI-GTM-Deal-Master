import { useId } from 'react';

/**
 * The Deal Master mark, "Quota": two ink bars, then a third that breaks out as an arrow in the brand
 * gradient (the same four stops as `.btn-lit`, bottom to top). Drawn on a 64 grid where every edge sits
 * on a multiple of 4, so each edge lands on a whole pixel at 16, 32 and 48px. Bars are 16 wide with
 * 4 gaps; the arrowhead overhangs its shaft by 4 each side. scripts/brand-assets.cjs
 * reads these values to write src/app/icon.svg, favicon.ico, apple-icon.png, the share image and public/brand.
 */
export const MARK_BARS = 'M2 40H14A2 2 0 0 1 16 42V60H0V42A2 2 0 0 1 2 40Z M22 28H34A2 2 0 0 1 36 30V60H20V30A2 2 0 0 1 22 28Z';
export const MARK_ARROW = 'M40 60V24H36L48 4L60 24H56V60Z';
export const MARK_STOPS = [
  ['0', '#e8590c'],
  ['.333', '#d6336c'],
  ['.667', '#7950f2'],
  ['1', '#1098ad']
] as const;

export function Mark({ className = 'h-8 w-8' }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="4">
          {MARK_STOPS.map(([offset, color]) => (
            <stop key={offset} offset={offset} stopColor={color} />
          ))}
        </linearGradient>
      </defs>
      <path fill="#0e1116" d={MARK_BARS} />
      <path fill={`url(#${id})`} d={MARK_ARROW} />
    </svg>
  );
}

/** The product name, written one way everywhere (audit 2026-12-05: the landing said "DealMaster", the app "Deal Master"). */
export const BRAND_NAME = 'Deal Master';

/** Mark plus name: the one lockup for every header that shows the brand. */
export function BrandMark({ className = '', compact = false }: { className?: string; compact?: boolean }) {
  // Inside the app the name sits below the page title (Round 10, A-007): the front door keeps the brand size.
  return (
    <span className={`inline-flex items-center gap-3 text-ink ${className}`}>
      <Mark className="h-8 w-8" />
      <span className={compact ? 't-heading' : 't-brand'}>{BRAND_NAME}</span>
    </span>
  );
}
