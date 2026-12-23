import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '@/lib/curriculum/load';
import { chooseMove, currentBeat, meetingSpeakers, roomDone, setUpRoom, type RoomState } from '@/lib/deal-room';
import { afterDwellMs, afterScene, isLiving, LIVING } from '@/lib/living';
import { PORTRAIT_MANIFEST } from '@/data/cast/cast-registry';
import { carryHead, FIGURE_POSES, FIGURES, figureFits, figurePose, figureSrc, tableOfFigures, type FigureAngle } from '@/lib/figures';
import copy from '../../curriculum/living_meeting.json';

const id = 'foundation_models__banking_fsi__openai';
const setup = () => setUpRoom(loadCurriculum(), { ...LIVING.deal, tier: 1, mode: 'drill', drillIndex: 0, attempt: 0 });

function playMeeting(kindAt: (beatId: string) => 'elite' | 'weak' | 'trap') {
  const { rc, state } = setup();
  let room: RoomState = state;
  const beats: string[] = [];
  while (!roomDone(room)) {
    const beat = currentBeat(rc, room)!;
    beats.push(beat.id);
    const wanted = beat.moves.findIndex((move) => move.kind === kindAt(beat.id));
    room = chooseMove(rc, room, Math.max(0, wanted)).state;
  }
  return { room, beats, speakers: meetingSpeakers(rc, state) };
}

describe('the living meeting trial', () => {
  it('touches one meeting of one deal, and only when its link asks', () => {
    expect(isLiving(id, 1, '?living=1')).toBe(true);
    expect(isLiving(id, 1, '')).toBe(false);
    expect(isLiving(id, 2, '?living=1')).toBe(false);
    expect(isLiving('foundation_models__banking_fsi__anthropic', 1, '?living=1')).toBe(false);
  });

  it('asks for the spoken line once, played strong or soft', () => {
    for (const kind of ['elite', 'weak'] as const) {
      expect(playMeeting(() => kind).beats.filter((beat) => beat === LIVING.sayBeat), kind).toHaveLength(1);
    }
  });

  it('lets the champion carry only what the meeting proved', () => {
    const strong = afterScene(playMeeting(() => 'elite').room, copy.after);
    expect(strong.map((line) => line.content)).toEqual([
      copy.after.open.met, copy.after.metrics.proven, copy.after.veto.proven, copy.after.economic_buyer.proven, copy.after.close.both
    ]);
    const soft = afterScene(playMeeting(() => 'weak').room, copy.after);
    expect(soft[1]!.content).not.toBe(copy.after.metrics.proven);
    expect(soft.at(-1)!.content).toBe(copy.after.close.none);
    const half = afterScene(playMeeting((beat) => (beat.includes('economic_buyer') ? 'weak' : 'elite')).room, copy.after);
    expect(half[1]!.content).toBe(copy.after.metrics.proven);
    expect(half[3]!.content).not.toBe(copy.after.economic_buyer.proven);
    expect(half.at(-1)!.content).toBe(copy.after.close.one);
    const gone = playMeeting(() => 'trap').room;
    expect(gone.walkedOut).toBe(true);
    expect(afterScene(gone, copy.after).at(-1)!.content).toBe(copy.after.close.none);
  });

  it('plays inside 30 seconds in every version', () => {
    const longest = (part: Record<string, string>) => Math.max(...Object.entries(part).filter(([key]) => key !== 'speaker').map(([, line]) => afterDwellMs(line)));
    const { open, metrics, veto, economic_buyer, close } = copy.after;
    expect([open, metrics, veto, economic_buyer, close].reduce((sum, part) => sum + longest(part), 0)).toBeLessThan(30_000);
  });

  it('seats people whose every pose is painted, and lets the body say what the engine knows', () => {
    for (const key of Object.keys(FIGURES)) {
      const [person, angle] = key.split('-') as [string, FigureAngle];
      for (const pose of FIGURE_POSES) {
        const file = join(process.cwd(), 'public', figureSrc(Number(person), angle, pose));
        expect(existsSync(file), file).toBe(true);
        expect(statSync(file).size, file).toBeLessThan(60 * 1024);
      }
    }
    expect(figureFits(14, 'left')).toBe(true);
    expect(figureFits(999, 'left')).toBe(false);
    expect([figurePose('open', false), figurePose('open', true), figurePose('leaning_in', false)]).toEqual(['listening', 'speaking', 'leaning-in']);
    // A cold buyer stays cold while they talk, and a walk-out stands up.
    expect([figurePose('guarded', true), figurePose('checking_out', true), figurePose('gone', true)]).toEqual(['guarded', 'checking-out', 'leaving']);
  });

  it('never lets two people at one table make the same gesture in the same mood', () => {
    const seats = [14, 39, 53, 33].map((person, idx) => ({ person, slot: (['left', 'topLeft', 'topRight', 'right'] as const)[idx]! }));
    for (const pose of FIGURE_POSES) {
      const table = tableOfFigures(seats.map((seat) => ({ ...seat, pose })));
      expect(table.map((seat) => seat.pose), pose).toEqual(seats.map(() => pose));
    }
    // The same person twice stands in for two people who share a gesture: the second holds a quieter pose.
    const twin = { person: 14, slot: 'left' as const };
    expect(tableOfFigures([{ ...twin, pose: 'leaning-in' }, { ...twin, pose: 'leaning-in' }]).map((seat) => seat.pose)).toEqual(['leaning-in', 'listening']);
  });

  it('moves a body from pose to pose: one head travels, and the fade never shows the window through a person', () => {
    expect(carryHead(14, 'side', 'listening', 'listening').transform).toBe('translate(0.00%, 0.00%) rotate(0deg)');
    // Going out and coming in are each other's mirror, so both heads are in one place at every moment of the change.
    const numbers = (value: string) => value.match(/-?[\d.]+/g)!.map(Number);
    const out = numbers(carryHead(33, 'side', 'guarded', 'checking-out').transform);
    expect(out.some((value) => value !== 0)).toBe(true);
    expect(numbers(carryHead(33, 'side', 'checking-out', 'guarded').transform).map((value) => 0 - value)).toEqual(out);
    const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');
    expect(css).toMatch(/\.room-figure-poses img \{[^}]*mix-blend-mode: plus-lighter/);
    expect(readFileSync(join(process.cwd(), 'src/components/reveal/seat-figure.tsx'), 'utf8')).toContain('decode');
  });

  it('seats a whole table or nobody: painted people never sit beside portrait cards', () => {
    const painted = { person: 14, slot: 'left' as const, pose: 'listening' as const };
    expect(tableOfFigures([painted])).toHaveLength(1);
    expect(tableOfFigures([painted, { ...painted, person: 999 }])).toEqual([]);
  });

  it('seats every one of the cast, from the side and from the front, wherever they can sit', () => {
    // Nobody seats these three on the other side of the table, so that angle was never painted.
    const unseated = ['34-side', '41-front', '47-front'];
    const wanted = PORTRAIT_MANIFEST.flatMap(({ id }) => [`${id.replace('cast-', '')}-side`, `${id.replace('cast-', '')}-front`]);
    expect(wanted.filter((key) => !(key in FIGURES)).sort()).toEqual(unseated);
  });

  it('keeps the recording in memory: no upload, no storage, and no other screen opens it', () => {
    const source = readFileSync(join(process.cwd(), 'src/components/room/say-it.tsx'), 'utf8');
    expect(source).not.toMatch(/fetch\(|sendBeacon|XMLHttpRequest|localStorage|indexedDB|persistence/);
    const files = readdirSync(join(process.cwd(), 'src'), { recursive: true }).map(String).filter((file) => /\.tsx?$/.test(file));
    const opens = files.filter((file) => /['"`]\/living|living=1/.test(readFileSync(join(process.cwd(), 'src', file), 'utf8')));
    expect(opens.sort()).toEqual(['app/challenge/page.tsx', 'app/living/page.tsx']);
  });
});
