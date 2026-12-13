/**
 * The one Veto badge (outside audit 2026-12-06: the veto read as a pill on the landing room, a grey eyebrow on Path
 * and bare red text on the case file). Every surface that marks the veto holder renders this, so it never wraps.
 */
export function VetoBadge() {
  return <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-leak-soft px-2 py-0.5 text-small font-medium text-leak-ink">Veto</span>;
}
