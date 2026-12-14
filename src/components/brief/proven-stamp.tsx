import { Check } from 'lucide-react';
import type { Trajectory } from '@/lib/store';

/**
 * A brief section's proof: once the pillar that tests it is passed, it says so with the buyer's own words from that
 * pillar. Before that it shows nothing (a default state shows nothing), because the section is already open.
 */
export function ProvenStamp({ trajectory, tier }: { trajectory?: Trajectory; tier: number }) {
  if (!trajectory || trajectory.boss[String(tier)]?.passed !== true) return null;
  const quote = pillarQuote(trajectory, tier);
  return (
    <div className="flex flex-col gap-1">
      <span className="inline-flex items-center gap-1 self-start whitespace-nowrap rounded-full bg-profit-soft px-2 py-0.5 text-small font-medium text-profit-ink">
        <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" /> Proven by meeting {tier * 3}
      </span>
      {quote && (
        <p className="flex flex-col gap-0.5 border-l-2 border-l-profit pl-3">
          <span className="t-small italic text-ink">“{quote.content}”</span>
          <span className="text-small font-medium text-slate">{quote.speakerRole}</span>
        </p>
      )}
    </div>
  );
}

/** The buyer's verbatim proof from a passed pillar, a line with a number first. */
function pillarQuote(trajectory: Trajectory, tier: number): { content: string; speakerRole: string } | undefined {
  const turns = trajectory.sessions
    .filter((session) => session.tier === tier && session.mode === 'drill' && session.passed)
    .flatMap((session) => session.transcript.filter((turn) => turn.speaker === 'buyer' && turn.reveal === 'verbatim'));
  return turns.find((turn) => /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|twenty|hundred|thousand|million|percent)\b/i.test(turn.content)) ?? turns[0];
}
