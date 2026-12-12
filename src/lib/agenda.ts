/**
 * The meeting's agenda (UX teardown R2, T14 / AG-UX-25, adapted): three parts a real meeting moves through, named in
 * the top bar as the turns pass. Derived from progress only, so it never ticks, counts down or costs anything.
 */
export type AgendaPhase = 'opening' | 'value' | 'next';

export function agendaPhase(value: number, max: number): AgendaPhase {
  if (max <= 0) return 'opening';
  const share = value / max;
  if (share < 1 / 3) return 'opening';
  if (share < 2 / 3) return 'value';
  return 'next';
}
