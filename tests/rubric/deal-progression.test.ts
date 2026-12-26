import { describe, expect, it } from 'vitest';
import { awayFrom, firstHeard, isNamedIn } from '../../src/lib/attendance';
import { dealBrief } from '../../src/lib/brief';
import { firstTable } from '../../src/lib/brief-faces';
import { loadCompetition } from '../../src/lib/competition';
import { coachRead } from '../../src/lib/coach-read';
import { arcFor, dealAccount, loadCurriculum } from '../../src/lib/curriculum/load';
import type { Tier } from '../../src/lib/curriculum/schema';
import { buildDealCatalog } from '../../src/lib/deal-catalog';
import { dealEconomics, deskStamp, deskVerdict, overLimitLine, PROCUREMENT } from '../../src/lib/deal-economics';
import { carryFrom, championOf, chooseMove, committeeSeats, currentBeat, meetingSpeakers, meetingTargets, roomDone, seated, seatPostureFor, setUpRoom, type MoveKind, type RoomContext, type RoomInput, type RoomState } from '../../src/lib/deal-room';
import { allPaths, type PathKey } from '../../src/lib/paths';
import type { Trajectory } from '../../src/lib/store';

/**
 * Deal progression (system audit, 2026-12-23). Every other dialogue gate looks inside one deal, so 66 deals could open on
 * the same "you have twenty minutes" and pass. This one reads the twelve meetings of every deal as one story, and reads
 * every deal beside the others.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);
const MEETINGS = Array.from({ length: 12 }, (_, index) => index + 1);
/** The most accounts one buyer line may be said in (was 58 before every account got its own wording). Lower it, never raise it. */
const SHARED_BY_MAX = 22;
/** Meetings where a colleague sits in before their own first line, because the scene has one buyer. Lower it, never raise it. */
const EARLY_MAX = 6;

const deal = (path: PathKey): Trajectory => ({ id: path.where, clusterId: path.clusterId, verticalId: path.verticalId, ...(path.seatId ? { seatId: path.seatId } : {}), createdAt: '2026-12-23T00:00:00.000Z', sessions: [], drills: {}, boss: {} });
const open = (path: PathKey, meeting: number, more: Partial<RoomInput> = {}) => setUpRoom(curriculum, { ...path, tier: Math.ceil(meeting / 3) as Tier, mode: 'drill', drillIndex: (meeting - 1) % 3, ...more });
const play = (rc: RoomContext, state: RoomState, kind: MoveKind): RoomState => {
  let rs = state;
  while (!roomDone(rs)) {
    const at = currentBeat(rc, rs)!.moves.findIndex((move) => move.kind === kind);
    rs = chooseMove(rc, rs, at < 0 ? 0 : at).state;
  }
  return rs;
};
const buyerLines = (rs: RoomState) => rs.sim.turns.filter((turn) => turn.speaker === 'buyer').map((turn) => turn.content);

/** Every meeting of every deal, set up and played well once, shared by the checks below. */
const meetings = paths.flatMap((path) => MEETINGS.map((meeting) => {
  const { rc, state, payload } = open(path, meeting);
  return { path, meeting, where: `${path.where} meeting ${meeting}`, rc, state, payload, won: play(rc, state, 'elite') };
}));
/** The account a path plays: seats that sell into the same one share its openings. */
const accountOf = (path: PathKey) => dealAccount(curriculum, path.clusterId, path.verticalId, path.seatId);
const accountId = (path: PathKey) => arcFor(curriculum, path.clusterId, path.verticalId, path.seatId)?.id ?? accountOf(path).scenario.id;

describe('deal progression: how a meeting opens', () => {
  it('opens meetings 1, 4 and 10 in the account’s own words, never another account’s', () => {
    const said = new Map<string, string>();
    for (const { path, meeting, where, state } of meetings) {
      if (![1, 4, 10].includes(meeting)) continue;
      const line = buyerLines(state)[0]!;
      const owner = said.get(line);
      if (owner) expect(owner, `${where} opens on another account's line: "${line}"`).toBe(accountId(path));
      said.set(line, accountId(path));
      // An authored scene may set up more; a phone still has to show the whole line above the moves.
      if (!accountOf(path).signing) expect(line.split(/\s+/).length, `${where}: "${line}"`).toBeLessThanOrEqual(27);
    }
  });

  it('never opens on a clock: a room of enterprise buyers does not start by timing the seller', () => {
    const clock = /\b(?:you have|we have|i have|you(?:'ve| have) got|we(?:'ve| have) got|give you)\b[^.?!]{0,24}\b(?:minutes?|half an hour|an hour)\b/i;
    for (const { where, state } of meetings) expect(buyerLines(state)[0], where).not.toMatch(clock);
  });

  it('never says one buyer line in more than a third of the accounts', () => {
    const owners = new Map<string, Set<string>>();
    for (const { path, won } of meetings) for (const line of buyerLines(won)) owners.set(line, (owners.get(line) ?? new Set()).add(accountId(path)));
    const [line, by] = [...owners].sort((a, b) => b[1].size - a[1].size)[0]!;
    expect(by.size, line).toBeLessThanOrEqual(SHARED_BY_MAX);
  });
});

describe('deal progression: one account, one story', () => {
  it('tells the brief, the room and the money the same signer, volume holder and veto', () => {
    for (const path of paths) {
      const economics = dealEconomics(curriculum, deal(path));
      const account = accountOf(path);
      const arc = arcFor(curriculum, path.clusterId, path.verticalId, path.seatId);
      if (!arc) continue;
      const cast = arc.pillars.flatMap((pillar) => pillar.cast.map((member) => `${member.name}, ${member.role}`));
      expect(cast, `${path.where}: the volume holder is in the cast`).toContain(economics.volumeHolder);
      expect(cast, `${path.where}: the veto is in the cast`).toContain(`${account.veto.name}, ${account.veto.role}`);
      const brief = dealBrief(curriculum, deal(path)).people.map((person) => person.name);
      for (const name of new Set(cast.map((label) => label.split(',')[0]!))) expect(brief, `${path.where}: the brief knows ${name}`).toContain(name);
    }
  });

  it('gives each person of an authored deal one name and one face in all twelve meetings', () => {
    for (const arc of Object.values(curriculum.arcs)) {
      const names = new Map<string, string>();
      for (const member of arc.pillars.flatMap((pillar) => pillar.cast)) {
        expect(names.get(member.id) ?? member.name, `${arc.id}: ${member.id}`).toBe(member.name);
        names.set(member.id, member.name);
      }
      expect(new Set(names.values()).size, arc.id).toBe(names.size);
    }
  });

  it('never lets a buyer send the signature to somebody the money does not', () => {
    const signs = /\b(?:the |our )?(CFO|board|finance director|managing partner|(?:audit|management|executive|investment|risk) committee)\b(?:,)? (?:co-?signs?|signs|must sign|has to sign)\b/gi;
    for (const { path, where, won } of meetings) {
      const economics = dealEconomics(curriculum, deal(path));
      const committee = [...accountOf(path).scenario.deal.buying_committee.map((member) => member.role), ...(arcFor(curriculum, path.clusterId, path.verticalId, path.seatId)?.pillars.flatMap((pillar) => pillar.cast.map((member) => member.role)) ?? [])];
      for (const line of buyerLines(won)) for (const [, title] of line.matchAll(signs)) {
        const known = isNamedIn({ role: title! }, economics.coSigner) || committee.some((role) => isNamedIn({ role }, title!));
        expect(known, `${where}: "${line}" but the ${economics.coSigner} signs`).toBe(true);
      }
    }
  });
});

describe('deal progression: authored deals never borrow the account underneath them', () => {
  const authored = paths.flatMap((path) => {
    const arc = arcFor(curriculum, path.clusterId, path.verticalId, path.seatId);
    return arc ? [{ path, arc, cast: arc.pillars.flatMap((pillar) => pillar.cast) }] : [];
  });

  it('names a signer only once a buyer has: over the limit first, then the term, in the buyers’ own words', () => {
    for (const { path, arc, cast } of authored) {
      const { signing } = arc.account;
      const held: Trajectory['sessions'] = [];
      const says = (meeting: number) => buyerLines(meetings.find((each) => each.path === path && each.meeting === meeting)!.won);
      expect(cast.map((member) => `${member.name}, ${member.role}`), path.where).toContain(signing.over_limit.who);
      const [name, ...role] = signing.over_limit.who.split(', ');
      const first = name!.split(' ')[0]!;
      const verb = signing.over_limit.co_signs ? /\bco-signs\b/ : /\bsigns\b/;
      expect(says(2).some((line) => verb.test(line) && isNamedIn({ name: name!, role: role.join(', ') }, line)), `${path.where}: meeting 2 names ${first}`).toBe(true);
      let named = false;
      for (const meeting of MEETINGS) {
        const { won } = meetings.find((each) => each.path === path && each.meeting === meeting)!;
        held.push({ mode: 'drill', transcript: won.sim.turns } as unknown as Trajectory['sessions'][number]);
        named ||= says(meeting).some((line) => line.includes(signing.term_says));
        const economics = dealEconomics(curriculum, { ...deal(path), sessions: held });
        expect(economics.coSigned, `${path.where} meeting ${meeting}`).toBe(named);
        const over = overLimitLine(economics, curriculum.room.deal_desk);
        if (named) expect(over, `${path.where} meeting ${meeting}`).toBeNull();
        else expect(over, `${path.where} meeting ${meeting}`).toContain(first);
      }
      expect(named, `${path.where}: a buyer names the term's signer by meeting 12`).toBe(true);
    }
  });

  it('prices the deal the same in the picker as in the room, and names its own champion and links', () => {
    for (const card of buildDealCatalog(curriculum, loadCompetition())) {
      const path = { clusterId: card.clusterId, verticalId: card.verticalId, seatId: card.seatId, where: card.key } as PathKey;
      expect(card.yearOneK, card.key).toBe(dealEconomics(curriculum, deal(path)).yearOneK);
    }
    for (const { path, cast } of authored) {
      const { rc } = open(path, 7);
      expect(cast.map((member) => `${member.name}, ${member.role}`), path.where).toContain(championOf(rc));
      const { people } = dealBrief(curriculum, deal(path));
      for (const person of people) if (person.link) expect(people.map((other) => other.role), `${path.where}: ${person.name}`).toContain(person.link.to);
    }
  });
});

describe('deal progression: who is in the room', () => {
  it('prepares you for the people who really sit in meeting 1, on every path', () => {
    for (const path of paths) {
      const { rc, state, payload } = open(path, 1);
      const chairs = seated(committeeSeats(rc.arc, payload.personas, meetingSpeakers(rc, state), rc.away)).map((seat) => seat.key);
      const brief = dealBrief(curriculum, deal(path));
      const table = firstTable(curriculum, deal(path), brief);
      const listed = brief.people.filter((person) => table.has(person.name)).map((person) => (rc.arc ? `${person.name}, ${person.role}` : person.role));
      expect([...listed].sort(), path.where).toEqual([...chairs].sort());
    }
  });

  it('seats nobody before the meeting they first speak in: a person who joins later has not been sitting there', () => {
    let early = 0;
    for (const { where, meeting, rc, state, payload } of meetings) {
      if (!rc.arc) continue;
      const heard = firstHeard(rc.arc.arc.pillars);
      const chairs = seated(committeeSeats(rc.arc, payload.personas, meetingSpeakers(rc, state), rc.away)).map((seat) => seat.key);
      const speaking = meetingSpeakers(rc, state);
      const unmet = Object.values(rc.arc.cast).filter((member) => !speaking.some((who) => who === member.role || who.startsWith(`${member.name},`)) && (heard.get(member.id) ?? 0) > meeting && chairs.includes(`${member.name}, ${member.role}`));
      // Meeting 2 of some deals is one buyer's scene, and a table is never one buyer alone: one colleague sits in there.
      if (unmet.length > 0) expect([meeting, unmet.length, chairs.length], where).toEqual([2, 1, 2]);
      early += unmet.length;
    }
    expect(early, 'only ever falls').toBeLessThanOrEqual(EARLY_MAX);
  });


  it('never seats somebody the others talk about as absent, and never hands them a line', () => {
    let away = 0;
    for (const { where, rc, state, payload, won } of meetings) {
      away += rc.away.length;
      const chairs = seated(committeeSeats(rc.arc, payload.personas, meetingSpeakers(rc, state), rc.away)).map((seat) => seat.key);
      for (const label of rc.away) {
        expect(chairs, `${where}: ${label} is away`).not.toContain(label);
        expect(won.sim.turns.map((turn) => turn.speakerRole), `${where}: ${label} is away`).not.toContain(label);
      }
      expect(chairs.length, `${where}: somebody besides one buyer`).toBeGreaterThan(1);
      expect(chairs.length, where).toBeLessThanOrEqual(5);
    }
    expect(away, 'the rule still finds people').toBeGreaterThan(0);
  });

  it('knows a person by name, title and short title', () => {
    const cfo = { name: 'Marcus Lee', role: 'Chief Financial Officer' };
    for (const line of ['Marcus signs above that.', 'Ask the CFO.', 'The Chief Financial Officer will want it.']) expect(isNamedIn(cfo, line), line).toBe(true);
    expect(isNamedIn(cfo, 'The CIO will want it.')).toBe(false);
    expect(awayFrom([cfo], () => true, ['Marcus signs above that.'])).toEqual([]);
  });

  it('never sets an authored scene with a person who is away in it', () => {
    for (const { where, rc } of meetings) {
      if (!rc.arc) continue;
      for (const label of rc.away) {
        const first = label.split(' ')[0]!;
        expect(rc.arc.setting, `${where}: ${label} is away`).not.toMatch(new RegExp(`\\b${first}\\b[^.]{0,30}\\b(?:is in|joins|sits|is here|walks in)\\b`));
      }
    }
  });
});

describe('deal progression: money, memory and mood', () => {
  it('lets the desk approve only a deal that has cleared its gates', () => {
    for (const stage of [0, 1, 2, 3, 4]) {
      const verdict = deskVerdict({ passed: true, sized: true, stage, walkedOutBy: null });
      expect(verdict, `stage ${stage}`).toBe(stage >= PROCUREMENT ? 'approved' : 'sized');
      if (stage < PROCUREMENT) expect(deskStamp(verdict, false), `stage ${stage}`).toBeNull();
    }
    expect(deskVerdict({ passed: false, sized: true, stage: 4, walkedOutBy: null })).not.toBe('approved');
  });

  it('opens a lost meeting on how it was lost, and the next meeting on what was won', () => {
    for (const { path, meeting, where, state } of meetings) {
      const tier = Math.ceil(meeting / 3);
      const ids = curriculum.rubrics[tier as Tier].drills.map((drill) => drill.id);
      for (const walkedOut of [true, false]) {
        const lost = { tier, mode: 'drill', drillId: ids[(meeting - 1) % 3]!, passed: false, ...(walkedOut ? { walkedOut: true as const } : {}), transcript: [], cold: [] };
        const carry = carryFrom([lost], tier, ids, (meeting - 1) % 3);
        expect(carry?.repair, where).toBe(walkedOut ? 'walked_out' : 'no_step');
        const held = open(path, meeting, { attempt: 1, carry });
        // One line, because the table shows one: how it was lost. Answer it, and the opening comes as planned.
        const again = buyerLines(held.state);
        expect(again, where).toHaveLength(1);
        expect(curriculum.room.repair[walkedOut ? 'walked_out' : 'no_step'].map((set) => set.line), where).toContain(again[0]);
        const answered = chooseMove(held.rc, held.state, 0).state;
        expect(buyerLines(answered), `${where}: the opening follows`).toContain(buyerLines(state)[0]);
      }
    }
  });

  it('moves people one at a time: a miss cools who it answered, never the whole room', () => {
    for (const { where, rc, state, payload, won } of meetings) {
      const beat = currentBeat(rc, state)!;
      const { state: next } = chooseMove(rc, state, beat.moves.findIndex((move) => move.kind === 'weak'));
      if (next.walkedOut) continue;
      const chairs = seated(committeeSeats(rc.arc, payload.personas, meetingSpeakers(rc, state), rc.away)).map((seat) => seat.key);
      expect(chairs.map((key) => seatPostureFor(next, key)), `${where}: somebody is still open`).toContain('open');
      expect(won.warm?.length ?? 0, `${where}: a strong meeting wins somebody over`).toBeGreaterThan(0);
    }
  });

  it('coaches for the meeting that comes next', () => {
    for (const { path, meeting, where, won } of meetings) {
      if (meeting === 12) continue;
      const upcoming = meetingTargets(curriculum, path, meeting + 1);
      expect(upcoming.length, where).toBeGreaterThan(0);
      const read = coachRead(curriculum, { passed: true, walkedOut: false, picks: won.picks, transcript: won.sim.turns, targets: won.sim.targetSignals, won: new Set(), needs: ['paper_process'], upcoming, missedBeats: [] });
      const moves = upcoming.map((signal) => curriculum.skills.find((skill) => skill.signal === signal)!.talk_track.move);
      expect(moves, where).toContain(read?.next);
    }
  });
});
