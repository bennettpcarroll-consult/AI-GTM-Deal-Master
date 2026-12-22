import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '@/lib/curriculum/load';
import { chooseMove, currentBeat, meetingSpeakers, roomDone, setUpRoom, type RoomState } from '@/lib/deal-room';
import { afterDwellMs, afterScene, isLiving, LIVING } from '@/lib/living';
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

  it('keeps the recording in memory: no upload, no storage, and no other screen opens it', () => {
    const source = readFileSync(join(process.cwd(), 'src/components/room/say-it.tsx'), 'utf8');
    expect(source).not.toMatch(/fetch\(|sendBeacon|XMLHttpRequest|localStorage|indexedDB|persistence/);
    const files = readdirSync(join(process.cwd(), 'src'), { recursive: true }).map(String).filter((file) => /\.tsx?$/.test(file));
    const opens = files.filter((file) => /['"`]\/living|living=1/.test(readFileSync(join(process.cwd(), 'src', file), 'utf8')));
    expect(opens.sort()).toEqual(['app/challenge/page.tsx', 'app/living/page.tsx']);
  });
});
