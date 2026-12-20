/**
 * The proof phrase in the buyer's own words (Tactical Boardroom wave 2, docs/room-redesign-spec.md 4.5).
 *
 * When a reply verifies a signal, the words that proved it are underlined in the quote on the table. An authored arc
 * names them (`proof_span`, validated as an exact substring of the reply). Anything else falls back to the first
 * sentence that carries a number (a figure, a date, a count), because a number in the buyer's mouth is the proof our
 * grader asks for. No number and no authored span: nothing is underlined, never a guess on the wrong words.
 */

const NUMBER_WORDS =
  'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|half|percent|dozen|first|second|third|fourth|fifth|tenth|eleventh|twelfth|thirteenth|fourteenth|fifteenth|sixteenth|seventeenth|eighteenth|nineteenth|twentieth|thirtieth|quarter|Q[1-4]';
const NUMERIC = new RegExp(`\\d|[$€£%]|\\b(?:${NUMBER_WORDS})s?\\b`, 'i');
/** A date is a number too: months and weekdays, capitalised so "may" the verb never counts. */
const DATED = /\b(?:January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday)\b/;

/** The [start, end) of the proof phrase in `text`, or null when there is none to show. */
export function proofSpan(text: string, authored?: string | null): [number, number] | null {
  if (authored) {
    const at = text.indexOf(authored);
    if (at >= 0) return [at, at + authored.length];
  }
  const sentence = /[^.?!]+(?:[.?!]+|$)/g;
  for (let match = sentence.exec(text); match; match = sentence.exec(text)) {
    if (!NUMERIC.test(match[0]) && !DATED.test(match[0])) continue;
    const lead = match[0].length - match[0].trimStart().length;
    const body = match[0].trim().replace(/[.?!]+$/, '');
    if (!body) continue;
    const start = match.index + lead;
    return [start, start + body.length];
  }
  return null;
}
