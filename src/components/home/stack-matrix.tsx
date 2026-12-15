'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SurfaceCard } from '@/components/ui';

export interface MatrixCell {
  verticalId: string;
  title: string;
  trap: string;
  rivals: string;
  href: string;
}

export interface MatrixLayer {
  id: string;
  name: string;
  cells: MatrixCell[];
}

/** Five layers, six industries. The active layer is the only one expanded. Data arrives from the server. */
export function StackMatrix({ layers, initialId }: { layers: MatrixLayer[]; initialId: string }) {
  const [active, setActive] = useState(initialId);
  const layer = layers.find((item) => item.id === active) ?? layers[0]!;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-2 overflow-x-auto" role="tablist" aria-label="AI stack">
        {layers.map((item) => {
          const on = item.id === layer.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setActive(item.id)}
              className={`inline-flex min-h-tap shrink-0 items-center whitespace-nowrap rounded-full px-4 t-meta font-medium ${on ? 'bg-ink text-paper' : 'bg-deep text-ink'}`}
            >
              {item.name}
            </button>
          );
        })}
      </div>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {layer.cells.map((cell) => (
          <li key={cell.verticalId}>
            <Link href={cell.href} className="group block h-full">
              <SurfaceCard as="div" variant="interactive" className="flex h-full flex-col gap-2 py-4 transition-colors duration-quick group-hover:bg-deep">
                <span className="flex items-start justify-between gap-3">
                  <span className="t-body font-medium text-ink">{cell.title}</span>
                  <span aria-hidden="true" className="t-meta text-ink">→</span>
                </span>
                <span className="t-meta text-slate">{cell.trap}</span>
                <span className="t-meta text-slate">{cell.rivals}</span>
              </SurfaceCard>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
