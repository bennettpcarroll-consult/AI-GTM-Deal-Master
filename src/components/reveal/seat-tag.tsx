import { VetoBadge } from '@/components/veto-badge';

/** What a seat carries from the Deal page and the huddle into the room (2026-12-15): who can stop it, who is new. */
export interface SeatTagInfo {
  veto?: boolean;
  fresh?: boolean;
}

/** The seat's carried tag: the one Veto badge, or "New" for someone who was not at the last table. */
export function SeatTag({ tag, newLabel }: { tag?: SeatTagInfo; newLabel: string }) {
  if (tag?.veto) return <VetoBadge />;
  if (tag?.fresh) {
    return (
      <span data-seat-new="" className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-hairline bg-paper px-2 py-0.5 text-small font-medium text-charcoal">
        {newLabel}
      </span>
    );
  }
  return null;
}
