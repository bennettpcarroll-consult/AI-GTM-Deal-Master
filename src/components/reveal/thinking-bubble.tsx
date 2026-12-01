/** Where the reply will land. Reduced motion says so in words, since the dots would not move. */
export function ThinkingBubble({ role, reduced }: { role: string; reduced: boolean }) {
  const name = role.split(',')[0];
  return (
    <div data-anchor="thinking" className="mt-5 flex flex-col items-start gap-1" aria-hidden="true">
      <span className="t-small font-semibold text-ink">{name}</span>
      <div className="rounded-bubble rounded-tl-xs bg-deep px-4 py-3">
        {reduced ? (
          <p className="t-small text-slate">{name} is replying…</p>
        ) : (
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 animate-pop rounded-full bg-slate" />
            <span className="h-1.5 w-1.5 animate-pop rounded-full bg-slate" />
            <span className="h-1.5 w-1.5 animate-pop rounded-full bg-slate" />
          </span>
        )}
      </div>
    </div>
  );
}

/** The buyer's thought, attached under their reply. One word, then what they heard. No filled pill. */
export function ReadLine({
  turnId,
  by,
  thought,
  verdict,
  good
}: {
  turnId: string;
  by: string;
  thought: string;
  verdict: string;
  good: boolean;
}) {
  return (
    <p data-read-for={turnId} data-anchor="read" className={`mt-2 max-w-bubble border-l-2 pl-3 t-small italic text-charcoal ${good ? 'border-profit' : 'border-leak'}`}>
      <span className="not-italic font-semibold text-ink">{verdict}</span>
      {thought ? ` ${by.split(',')[0]} hears “${thought}”` : ''}
    </p>
  );
}

/** One live region for the whole reveal, so a beat is announced once, in order. */
export function RevealAnnouncer({ text }: { text: string }) {
  return (
    <div className="sr-only" role="status">
      {text}
    </div>
  );
}
