import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * The front door's top rule: one 56px row on the page rail, a hairline beneath, a label at each end.
 * Both ends share the t-small font-medium role, so they sit on one baseline and the right end lands on the same
 * edge as the timeline below. Nothing floats.
 */
export function Masthead({ start, end }: { start: ReactNode; end?: { href: string; label: string } }) {
  return (
    <header className="masthead">
      {start}
      {end && (
        <Link href={end.href} className="masthead-link">
          {end.label}
        </Link>
      )}
    </header>
  );
}
