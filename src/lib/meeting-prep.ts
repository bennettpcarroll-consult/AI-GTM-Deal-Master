import { firstQuote, guards, prepReach, type RoomContext } from './deal-room';
import { SIGNAL_DOMAINS, type ListenerDomain } from './listeners';
import type { SignalId } from './curriculum/ids';
import { sessionMeeting } from './deal-life';
import type { SessionRecord } from './store';

/**
 * The huddle's prep (Benney, 2026-12-26: "the pre-huddle meeting prep activation feels a bit repetitive"). Twelve meetings,
 * twelve different jobs (`room_lines.json` `prep.jobs`), each with one piece of work per person's job at the table. The two
 * on offer are for two people in this meeting, someone who comes in guarded first, and each says why them, from this deal:
 * how they come in, what they last said, or what they are measured on. Before this, eight labels served all 87 deals.
 */
export interface PrepOption {
  id: string;
  /** The job at the buyer's table this answers: the people who guard it have less to ask (deal-room.ts, `withPrep`). */
  covers: ListenerDomain;
  /** Who it is for, as the transcript names them. Null when nobody in the meeting guards that job. */
  who: string | null;
  title: string;
  /** The SE's one line on what they will bring: the reply in the huddle, the peek in the room. */
  line: string;
  /** Why this person, from the deal so far. */
  anchor: string;
  /** This work is the cost sheet, so its rows come with it. */
  sheet: boolean;
}

export interface PrepDeal {
  /** The meetings held before this one, oldest first. */
  sessions: readonly SessionRecord[];
  /** The Year 1 commit once the volume is proven ("A$336k"), else null. */
  yearOne: string | null;
  /** Who the deal is played against, by name. */
  rival: string | null;
  /** The quote the RVP already reads out in this huddle, so it is not said twice. */
  said?: string;
  nameFor: (role: string) => string;
}

const DOMAINS: readonly ListenerDomain[] = ['risk', 'money', 'tech', 'business'];

/** The two jobs worth preparing for: two different people, a guarded one first, then whoever else has a question or a stake today. */
export function prepDomains(rc: RoomContext, targets: readonly SignalId[], meeting: number): [ListenerDomain, ListenerDomain] {
  const asked = new Set(targets.map((signal) => SIGNAL_DOMAINS[signal]));
  const ranked = DOMAINS.map((domain, index) => {
    const { ready } = prepReach(rc, domain);
    const own = ready !== null && guards(rc, ready) === domain;
    const score =
      (ready && rc.guarded?.includes(ready) ? 16 : 0) +
      (own ? 8 : ready ? 1 : 0) +
      (ready && rc.silent.includes(ready) ? 1 : 0) +
      (asked.has(domain) ? 2 : 0) +
      // The deal turns to somebody else from one meeting to the next.
      ((index + meeting) % DOMAINS.length);
    return { domain, ready, score };
  }).sort((a, b) => b.score - a.score);
  const first = ranked[0]!;
  const second = ranked.find((each) => each !== first && each.ready !== null && each.ready !== first.ready) ?? ranked[1]!;
  return [first.domain, second.domain].sort((a, b) => DOMAINS.indexOf(a) - DOMAINS.indexOf(b)) as [ListenerDomain, ListenerDomain];
}

const QUOTE_MAX = 16;
const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_all, key: string) => String(values[key] ?? ''));

/** What this person has proved so far in words short enough to read at a glance, newest first. */
function wordsOf(who: string, deal: PrepDeal): { n: number; quote: string }[] {
  return [...deal.sessions].reverse().flatMap((session) =>
    session.mode !== 'drill'
      ? []
      : session.transcript
          .filter((turn) => turn.speaker === 'buyer' && turn.speakerRole === who && turn.reveal === 'verbatim')
          .map((turn) => ({ n: sessionMeeting(session), quote: firstQuote(turn.content) }))
          .filter(({ quote }) => quote !== deal.said && quote.split(/\s+/).length <= QUOTE_MAX)
  );
}

/** "Weeks to launch" reads on inside a sentence, "SLA breaches" keeps its capitals. */
const inSentence = (text: string) => (/^[A-Z][a-z]/.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text);

const firstName = (deal: PrepDeal, who: string) => deal.nameFor(who).split(' ')[0]!;

function anchorFor(rc: RoomContext, who: string | null, meeting: number, deal: PrepDeal): string {
  const words = rc.curriculum.room.prep.anchor;
  if (!who) return words.nobody;
  const name = firstName(deal, who);
  if (rc.guarded?.includes(who)) return fill(words.guarded, { name });
  if (meeting === 1) return fill(words.first, { name, role: who.split(', ').slice(1).join(', ') || who });
  const said = wordsOf(who, deal);
  // Something they said last time is news.
  if (said[0]?.n === meeting - 1) return fill(words.said, { name, ...said[0] });
  const spoke = deal.sessions.filter((session) => session.transcript.some((turn) => turn.speakerRole === who)).map(sessionMeeting).at(-1);
  // An authored deal has its own cast: the committee underneath it belongs to other people.
  const member = rc.arc ? undefined : rc.vertical.buying_committee.find((each) => each.role === who);
  // After that their words, their silence, who they listen to and what they are measured on take turns, so no line sits still.
  const lines = [
    ...said.slice(0, 3).map((each) => fill(words.said, { name, ...each })),
    ...(spoke === meeting - 1 ? [] : [fill(spoke === undefined ? words.unheard : words.silent, { name, n: spoke ?? 0 })]),
    ...(member ? [fill(words.link, { name, why: member.link.why.replace(/\.$/, '') }), ...member.kpis.map((kpi) => fill(words.measured, { name, kpi: inSentence(kpi) }))] : [])
  ];
  if (lines.length === 0) return fill(words.recent, { name });
  return lines[meeting % lines.length]!;
}

/** What the SE asks before a meeting. */
export function prepAsk(rc: RoomContext, meeting: number, rival: string | null): string {
  const { jobs, unnamed } = rc.curriculum.room.prep;
  return fill(jobs[meeting - 1]!.ask, { rival: rival ?? unnamed.rival });
}

/** The two pieces of work on offer before a meeting (1 to 12). */
export function prepOptions(rc: RoomContext, targets: readonly SignalId[], meeting: number, deal: PrepDeal): [PrepOption, PrepOption] {
  const { jobs, unnamed } = rc.curriculum.room.prep;
  const job = jobs[meeting - 1]!;
  const [first, second] = prepDomains(rc, targets, meeting).map((covers): PrepOption => {
    const who = prepReach(rc, covers).ready;
    const work = job.work[covers];
    return {
      id: `prep-${meeting}-${covers}`,
      covers,
      who,
      title: fill(work.title, { name: who ? firstName(deal, who) : unnamed.name, amount: deal.yearOne ?? unnamed.amount }),
      line: work.line,
      anchor: anchorFor(rc, who, meeting, deal),
      sheet: covers === 'money' && job.sheet === true
    };
  });
  return [first!, second!];
}

/** The cost sheet's wrong row is caught once a deal: not again in a later meeting that brings the sheet back. */
export function sheetCaught(rc: RoomContext, picks: Record<string, string> | undefined, meeting: number): boolean {
  return rc.curriculum.room.prep.jobs.some((job, index) => job.sheet && index + 1 < meeting && Object.values(picks ?? {}).includes(`prep-${index + 1}-money`));
}

/** The newest proof from the last meeting, in the buyer's words, leaving out a line that is read out somewhere else. */
export function lastWords(sessions: readonly SessionRecord[], said?: string): { meeting: number; speakerRole: string; content: string } | null {
  const last = sessions.filter((session) => session.mode === 'drill').at(-1);
  const proof = (last?.transcript ?? []).filter((turn) => turn.speaker === 'buyer' && turn.reveal === 'verbatim').map((turn) => ({ meeting: sessionMeeting(last!), speakerRole: turn.speakerRole, content: firstQuote(turn.content) }));
  return proof.reverse().find(({ content }) => content !== said) ?? null;
}
