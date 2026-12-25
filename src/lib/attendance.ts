import type { Arc } from './curriculum/schema';

/**
 * Who is in the room (deal progression audit, 2026-12-23). A meeting seats the people who speak in it, and anyone else on
 * the committee nobody talks about. Somebody the others discuss as absent ("Marcus signs above that") is not sitting there
 * in silence while they do it: they are away, so they hold no seat and raise no objection.
 */

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The short title people really say for a chief's long one: Chief Information Security Officer is the CISO. */
const shortTitle = (title: string) => /^Chief(?: \w+)+? Officer\b/i.exec(title)?.[0].replace(/(\w)\w*\s*/g, '$1').toUpperCase();

/** The ways a line can name this person: their first name when they have one, their title, and its short form. */
export function spokenAs(person: { name?: string; role: string }): string[] {
  const title = person.role.replace(/\s*\([^)]*\)/g, '');
  // Two people can hold one short title only in different businesses ("CIO, Retail Banking"), so the head of the title counts too.
  const head = title.includes(',') ? title.split(',')[0]! : null;
  return [...new Set([person.name?.split(' ')[0], title, head, shortTitle(title)].filter((word): word is string => Boolean(word)))];
}

export function isNamedIn(person: { name?: string; role: string }, line: string): boolean {
  return spokenAs(person).some((word) => new RegExp(`(?<![\\w-])${escape(word)}(?:'s|s'|’s)?(?![\\w-])`, /^[A-Z]{3,4}$/.test(word) ? '' : 'i').test(line));
}

/** Everyone on the committee who has no line in this meeting and is spoken about in it. */
export function awayFrom<T extends { name?: string; role: string }>(committee: readonly T[], speaks: (person: T) => boolean, lines: readonly string[]): T[] {
  return committee.filter((person) => !speaks(person) && lines.some((line) => isNamedIn(person, line)));
}

type Scene = { beats: Arc['pillars'][number]['drills'][number]['beats']; cast: Record<string, { id: string; name: string; role: string }> };

/** The meeting each person of an authored deal first speaks in, 1 to 12. Somebody with no line at all is left out. */
export function firstHeard(pillars: readonly { drills: readonly { beats: Scene['beats'] }[] }[]): Map<string, number> {
  const first = new Map<string, number>();
  pillars.flatMap((pillar) => pillar.drills).forEach((drill, index) => {
    for (const beat of drill.beats) for (const id of [beat.speaker, ...beat.options.map((option) => option.reply_by)]) if (id && !first.has(id)) first.set(id, index + 1);
  });
  return first;
}

/**
 * The people an authored scene leaves out: no beat or reply is theirs, and the others name them, or you have not met them
 * yet (`later`). "Eleni joins" in meeting 3 cannot follow two meetings with Eleni sitting there in silence. `joined` says
 * somebody outside the scene cuts in, so they hold a chair too.
 */
export function awayFromScene(scene: Scene, later: (id: string) => boolean = () => false, joined = false): string[] {
  const voices = new Set(scene.beats.flatMap((beat) => [beat.speaker, ...beat.options.flatMap((option) => (option.reply_by ? [option.reply_by] : []))]));
  const lines = scene.beats.flatMap((beat) => [beat.line, ...beat.options.flatMap((option) => [option.text, option.reply])]);
  const people = Object.values(scene.cast);
  const named = awayFrom(people, (person) => voices.has(person.id), lines);
  const unmet = people.filter((person) => !named.includes(person) && !voices.has(person.id) && later(person.id));
  // A table is never one buyer alone: where only the speaker would be left, one colleague nobody talks about sits in.
  if (people.length - named.length - unmet.length + (joined ? 1 : 0) < 2) unmet.shift();
  return people.filter((person) => named.includes(person) || unmet.includes(person)).map((person) => `${person.name}, ${person.role}`);
}
