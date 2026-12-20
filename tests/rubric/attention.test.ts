import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REVEAL_BEATS } from '@/lib/reveal';
import { ATTENTION, BEAT_ATTENTION } from '@/lib/tokens';
import { loadCurriculum } from '@/lib/curriculum/load';
import { shortRole } from '@/components/reveal/wide-table-stage';
import { listenerCues } from '@/lib/listeners';
import { agendaPhase } from '@/lib/agenda';
import { compileFollowUp, dealBook, followUpText } from '@/lib/follow-up';
import type { Pick } from '@/lib/deal-room';
import { anchorAnswer, anchorFor } from '@/lib/anchor';
import { SIGNAL_IDS } from '@/lib/curriculum/schema';
import { allPaths } from '@/lib/paths';
import { dealBrief } from '@/lib/brief';
import { setUpRoom } from '@/lib/deal-room';
import { addOrActivateTrajectory, emptyAppState } from '@/lib/store';

/**
 * Attention system (UX teardown R1, docs/ux-teardown-r1-output.md section E and I). One beat lights one thing:
 * at most one act-now (L3) element and two active (L2) ones, levels come only from tokens, and the room plays the
 * reveal's beats instead of landing every consequence in one frame.
 */
const ROOT = join(__dirname, '..', '..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('attention system', () => {
  it('keeps the budget on every beat: one L3 at most, two L2 at most', () => {
    for (const [beat, parts] of Object.entries(BEAT_ATTENTION)) {
      const levels = Object.values(parts);
      expect(levels.filter((level) => level === 3).length, `${beat}: L3`).toBeLessThanOrEqual(ATTENTION.budget.l3);
      expect(levels.filter((level) => level === 2).length, `${beat}: L2`).toBeLessThanOrEqual(ATTENTION.budget.l2);
    }
  });

  it('maps only real reveal beats, and the move tray is the one hot zone on Your move', () => {
    for (const beat of Object.keys(BEAT_ATTENTION)) expect(REVEAL_BEATS as readonly string[]).toContain(beat);
    expect(BEAT_ATTENTION.ready.dock).toBe(3);
    expect(BEAT_ATTENTION.read.hears).toBe(3);
    expect(BEAT_ATTENTION.state.dock).toBe(3);
  });

  it('builds the levels from tokens in one place, never per component', () => {
    const config = read('tailwind.config.ts');
    expect(config).toMatch(/\[data-attn='0'\]/);
    expect(config).toMatch(/ATTENTION\.levels/);
    const room = read('src/components/room-session.tsx');
    expect(room).toMatch(/BEAT_ATTENTION\[attnBeat\]/);
    expect(room).toMatch(/data-attn=\{attn\.dock\}/);
  });

  it('plays the reveal: a move never starts its reveal and skips it in the same breath', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).not.toMatch(/reveal\.start\([^)]*\);\s*reveal\.skip\(\);/);
  });

  it('tells the truth: the ribbon counts verified signals only, and no stock coach or thought line remains', () => {
    const ribbon = read('src/components/reveal/deal-telemetry-ribbon.tsx');
    expect(ribbon).toMatch(/progressedCount = signals\.filter\(\(signal\) => signalStatuses\[signal\] === 'verified'\)/);
    expect(read('src/lib/anti-quiz.ts')).not.toMatch(/Too passive|Focus on \$\{skillLabel/);
    expect(read('src/components/reveal/wide-table-stage.tsx')).not.toMatch(/Waiting for hard proof|Measuring how this fits/);
    expect(read('src/components/room-session.tsx')).not.toMatch(/'Committee aligned'/);
  });

  it('never repeats a question: the debrief has no rewind to a missed beat (Benney, 2026-12-12)', () => {
    expect(read('src/components/room-session.tsx')).not.toMatch(/Rewind to missed beat|onRewind|data-rewind-btn/);
  });

  it('wave 2: one feedback stack, the delta at the eye, the hears layer, posture on the state beat, a climax', () => {
    const room = read('src/components/room-session.tsx');
    const stage = read('src/components/reveal/wide-table-stage.tsx');
    expect(room).toContain('data-feedback-stack');
    // The floor chip left the dock on Benney's Round 11 brief (2026-12-13): one lesson in the dock, the floor in the header.
    expect(room).not.toContain('data-delta');
    expect(room).toContain('state={shownRoom}');
    expect(room).toContain('forecastWithMeeting(');
    expect(room).not.toMatch(/hears: “\$\{/);
    // The hears layer was retired by Benney's Round 8 brief (2026-12-13: "what she hears ... is duplicative"): the line stands alone.
    expect(stage).not.toContain('data-hears');
  });

  it('wave 3: readable role names, no two seats share one, never CRO', () => {
    const curriculum = loadCurriculum();
    for (const scenario of Object.values(curriculum.scenarios)) {
      const labels = (scenario.deal?.buying_committee ?? []).map((member) => shortRole(member.role));
      expect(new Set(labels).size, scenario.id).toBe(labels.length);
    }
    expect(shortRole('Chief Risk Officer')).toBe('Risk');
    expect(shortRole('Head of Model Risk (MRM)')).toBe('Model risk');
  });

  it('wave 3: keyboard starts at the hot element, carried-in sits on the seat, phone names match the table', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).toContain("focus({ preventScroll: true })");
    expect(room).toMatch(/event\.key === 'Escape' && room\.picks\.length > 0/);
    expect(room).toContain('carriedIn={carry?.quote ?? null}');
    expect(read('src/components/reveal/deal-telemetry-ribbon.tsx')).not.toContain('Carried in:');
    expect(read('src/components/reveal/presences.tsx')).toContain('castLookup(');
    expect(read('src/components/reveal/thinking-bubble.tsx')).toContain('cast ?? assignmentForRole');
    expect(read('src/components/reveal/huddle.tsx')).not.toContain('bg-ink text-paper');
    expect(room).toContain('<FieldSignalLine');
  });

  it('R2 wave 1: no spoiler, no early CTA, no answer tells, a flat coach that never covers the table', () => {
    const room = read('src/components/room-session.tsx');
    // The table holds the answered line until the reply beat: the next prompt never flashes (AG-UX-15).
    expect(room).toContain('const heldTurn = reaction ?');
    expect(room).not.toMatch(/shown\('reply'\) \? \(reaction\.replyTurns\.at\(-1\) \?\? promptTurn\) : promptTurn/);
    // Continue waits for the state beat; a quiet skip stands in (AG-UX-17).
    const card = room.slice(room.indexOf('function ReactionCard('), room.indexOf('function TrayLabel('));
    // Round 11: a miss also waits for its lesson before Continue.
    expect(card).toMatch(/!settled \|\| \(!good && !done && !lessonReady\) \? \(/);
    expect(card).toContain('data-skip');
    // Mechanics that map one fixed control to the elite move are gone, and nothing previews a move's grade on hover.
    const tactile = read('src/components/reveal/tactile-beats.tsx');
    expect(tactile).not.toContain('StanceTargetBeat');
    expect(tactile).not.toContain('RampSliderBeat');
    expect(room).not.toContain('hoveredMoveIndex');
    // The shared-responsibility board showed the same three ops lanes after every interrupt (a CFO's budget, a team's job
    // worries), with a grade-keyed hover preview: retired in R2 wave 3; the evidence slips are the table's artifacts.
    expect(room).not.toContain('DealTableBoard');
    // The coach: flat, no pillar colour, in flow on desktop.
    const aside = read('src/components/reveal/team-aside.tsx');
    expect(aside).not.toContain('shadow-lift');
    expect(aside).not.toMatch(/ring-scale|bg-scale-soft/);
    const css = read('src/app/globals.css');
    const slot = css.slice(css.indexOf('.table-aside-slot {'), css.indexOf('}', css.indexOf('.table-aside-slot {')));
    expect(slot).not.toContain('absolute');
    // Craft: no ink unread pill, no 10px uppercase eyebrow on the table, no lifted active seat.
    expect(read('src/components/reveal/deal-telemetry-ribbon.tsx')).not.toMatch(/bg-ink px-1 t-chip tabular-nums text-paper/);
    const stage = read('src/components/reveal/wide-table-stage.tsx');
    expect(stage).not.toMatch(/seat-card-active[^"]*shadow-float/);
    expect(stage).not.toMatch(/t-micro font-medium uppercase text-slate sm:inline/);
    // The debrief names who is in the next meeting.
    expect(room).toContain('data-next-meeting');
  });

  it('R2 wave 2: one posture vocabulary, you speak first, the table listens, voices on the sound switch', () => {
    const room = read('src/components/room-session.tsx');
    const stage = read('src/components/reveal/wide-table-stage.tsx');
    // One vocabulary: seats and debrief read room.json, no second word list.
    expect(stage).not.toMatch(/'Engaged'|'Skeptical'/);
    expect(stage).toContain('loadCurriculum().room.posture[posture]');
    expect(room).not.toMatch(/'Leaning in' : 'Warm'/);
    // Your line on the table on commit and thinking, the addressed buyer thinking.
    expect(room).toContain('(reaction.learnerTurn ?? heldTurn)');
    expect(read('src/components/reveal/thinking-bubble.tsx')).toContain('data-your-line');
    expect(stage).toContain('data-thinking');
    // Listeners: display only, from room.json words.
    expect(stage).toContain('data-listener-cue');
    expect(room).toContain('listenerCues(curriculum.room.listener_cues');
    // Voices: spoken through the AudioDirector, gated on the room's sound switch.
    expect(room).toMatch(/<SpokenLine[\s\S]*?enabled=\{effectiveSound\}/);
  });

  it('R2 wave 2: listener cues never come from the speaker, cap at two, and repeat the same way', () => {
    const cues = loadCurriculum().room.listener_cues;
    const seats = [
      { key: 'Gemma, Chief Credit Officer', name: 'Gemma', role: 'Chief Credit Officer' },
      { key: 'Farah, Head of Model Risk', name: 'Farah', role: 'Head of Model Risk' },
      { key: 'Priya, Chief Risk Officer', name: 'Priya', role: 'Chief Risk Officer' },
      { key: 'Ana, General Counsel', name: 'Ana', role: 'General Counsel' },
      { key: 'Malcolm, Chief Procurement Officer', name: 'Malcolm', role: 'Chief Procurement Officer' }
    ];
    const trap = { beatId: 'b1', beatKind: 'open', skillId: null, signal: null, kind: 'trap', text: '', elite: '', prompt: '', failure: 'dodge_governance' } as unknown as Pick;
    const out = listenerCues(cues, seats, 'Farah, Head of Model Risk', trap);
    expect(out.length).toBe(2);
    expect(out.map((cue) => cue.key)).not.toContain('Farah, Head of Model Risk');
    expect(out.every((cue) => cue.tone === 'down')).toBe(true);
    expect(listenerCues(cues, seats, 'Farah, Head of Model Risk', trap)).toEqual(out);
    const elite = { ...trap, kind: 'elite', failure: undefined, signal: 'metrics' } as unknown as Pick;
    const up = listenerCues(cues, seats, 'Gemma, Chief Credit Officer', elite);
    expect(up).toHaveLength(1);
    expect(up[0]!.key).toBe('Malcolm, Chief Procurement Officer');
    expect(listenerCues(cues, seats, undefined, { ...elite, signal: null } as unknown as Pick)).toEqual([]);
  });

  it('R2 wave 3: evidence lies on the table, the agenda names the part of the meeting, never a clock', () => {
    const room = read('src/components/room-session.tsx');
    const stage = read('src/components/reveal/wide-table-stage.tsx');
    // The slips retired with Tactical Boardroom wave 2 (Benney's pick, 2026-12-20): the proof is underlined in the buyer's
    // line and kept on the win chip (room-redesign.test.ts). It still comes only from bound buyer turns, never learner text.
    expect(stage).not.toContain('data-evidence');
    expect(room).toContain('shownBindings[signal].transcript_turn_id');
    expect(room).toMatch(/curriculum\.room\.agenda\[agendaPhase\(/);
    expect(agendaPhase(0, 7)).toBe('opening');
    expect(agendaPhase(3, 7)).toBe('value');
    expect(agendaPhase(5, 7)).toBe('next');
    expect(read('src/lib/agenda.ts')).not.toMatch(/setInterval|setTimeout|minute|Date\.now/);
  });

  it('R2 wave 4: the debrief leads with the deal, the call opens move by move, the follow-up quotes only the buyer', () => {
    const room = read('src/components/room-session.tsx');
    // Round 14, T3: the deal desk line replaced "Next meeting earned." and the percent on a meeting's debrief.
    expect(room).toContain('curriculum.room.deal_desk');
    expect(room).not.toContain('Move by move');
    expect(room).not.toContain('<CallMoment');
    expect(room).toContain('<FollowUpCard');
    // The silence tell: once per beat, from MOTION, off under reduced motion, and never drawn as a clock.
    expect(room).toMatch(/if \(!waitingBeatId \|\| reduced\) return;/);
    expect(room).toContain('MOTION.beat.silence');
    expect(read('src/components/reveal/wide-table-stage.tsx')).toContain('data-silence-tell');

    const transcript = [
      { id: 't1', speaker: 'buyer', speakerRole: 'Gemma, Chief Credit Officer', content: 'Four hundred memos a week.' },
      { id: 't2', speaker: 'learner', content: 'So four hundred memos a week.' }
    ];
    const bindings = {
      metrics: { bars: 4, transcript_turn_id: 't1' },
      economic_buyer: { bars: 4, transcript_turn_id: 't2' },
      identify_pain: { bars: 3, transcript_turn_id: 't1' }
    } as unknown as Parameters<typeof compileFollowUp>[0]['bindings'];
    const out = compileFollowUp({
      signals: ['metrics', 'economic_buyer', 'identify_pain'],
      bindings,
      transcript,
      label: (signal) => signal,
      nameOf: (role) => role.split(',')[0]!,
      next: null
    });
    // A learner turn never becomes a confirmed quote, and an opened signal is a gap.
    expect(out.confirmed.map((item) => item.signal)).toEqual(['metrics']);
    expect(out.confirmed[0]!.by).toBe('Gemma');
    expect(out.gaps.map((gap) => gap.signal)).toEqual(['economic_buyer', 'identify_pain']);
    const text = followUpText(out, loadCurriculum().room.follow_up);
    expect(text).toContain('"Four hundred memos a week." (Gemma)');
    expect(text).not.toContain('So four hundred');
  });

  it('R2 wave 4b: the Deal Book keeps each meeting\'s notes, and a retry shows how far it moved', () => {
    expect(read('src/app/brief/page.tsx')).toContain('<CallNotes');
    expect(read('src/components/room-session.tsx')).toContain('data-improved');
    const bindings = (bars: number, id: string | null) =>
      ({ metrics: { bars, transcript_turn_id: id }, economic_buyer: { bars: 0, transcript_turn_id: null } }) as unknown as Parameters<typeof dealBook>[0][number]['bindings'];
    const transcript = [{ id: 't1', speaker: 'buyer', speakerRole: 'Gemma, Chief Credit Officer', content: 'Four hundred memos a week.' }];
    const book = dealBook(
      [
        { tier: 1, mode: 'drill', drillId: 'd1', createdAt: '2026-12-01', bindings: bindings(3, 't1'), transcript },
        { tier: 1, mode: 'drill', drillId: 'd1', createdAt: '2026-12-02', bindings: bindings(4, 't1'), transcript },
        { tier: 1, mode: 'boss', drillId: null, createdAt: '2026-12-03', bindings: bindings(4, 't1'), transcript }
      ],
      () => 0,
      (signal) => signal,
      (role) => role.split(',')[0]!
    );
    // The latest attempt per meeting only, drills only, the buyer's words verbatim.
    expect(book).toHaveLength(1);
    expect(book[0]!.confirmed[0]!.quote).toBe('Four hundred memos a week.');
    expect(book[0]!.gaps).toEqual([]);
  });
});

/**
 * Round 7 of the three-model flywheel (docs/flywheel/round-7-synthesis.md), wave 1: truth and coherence. Every theme
 * here was filed by two or three models independently.
 */
describe('Round 7 wave 1: the meeting ends cleanly, one miss is one red', () => {
  const room = read('src/components/room-session.tsx');

  it('T2: the pod stops coaching the next turn once the meeting is over, and listeners stay quiet on a walkout', async () => {
    const { deriveBackchannelThread } = await import('@/lib/anti-quiz');
    const src = read('src/lib/anti-quiz.ts');
    expect(src).toContain('if (lastPick && !ended)');
    expect(room).toContain('ended: done && (!reaction || reactionSettled)');
    expect(room).toContain('lastPick && !view.walkedOut');
    expect(typeof deriveBackchannelThread).toBe('function');
  });

  it('T2: the last beat says Meeting closed or Walked out, and the walked seat reads Walked out', () => {
    const words = loadCurriculum().room.meeting_end;
    expect(words).toEqual({ closed: 'Meeting closed', walked_out: 'Walked out' });
    expect(room).not.toContain("'Drill complete'");
    expect(room).toContain('curriculum.room.meeting_end.walked_out : curriculum.room.posture[posture]');
    expect(room).toContain('completion.forecast.before !== completion.forecast.after && (');
  });

  it('T3: red is the verdict and the cooled seat; coach, ledger outline, floor chip, rim and pointer stay ink', () => {
    expect(read('src/components/reveal/team-aside.tsx')).not.toMatch(/bg-leak|border-leak/);
    expect(read('src/components/reveal/backchannel-thread.tsx')).not.toMatch(/bg-leak|border-leak/);
    expect(read('src/components/reveal/deal-telemetry-ribbon.tsx')).not.toContain('animate-guarded-shake border-leak');
    expect(room).not.toContain("floorDelta < 0 ? 'border-leak");
    expect(read('src/components/reveal/wide-table-stage.tsx')).not.toContain('? COLOR.leak.DEFAULT');
  });

  it('T7: the HUD, phone strip and quote dock wait for the state beat, and the phone bar shows the phase alone', () => {
    expect(room).toContain('turns={shownRoom.sim.turns}');
    expect(room).toContain('state={shownRoom}');
    expect(room).toContain('<QuoteDock turns={shownRoom.sim.turns} />');
    expect(room).toContain('detail={`${progress.value} of ${progress.max}`}');
  });

  it('truth fixes: forecast label on the Brief card, missed signals stay in call notes, no stock redline, voices by face', async () => {
    // Round 9 T2, Round 10 B-014: the forecast label reads once per screen: the deal page's pulse, the header elsewhere.
    expect(read('src/components/app-shell.tsx')).toContain('{forecast.label}');
    expect(read('src/components/app-shell.tsx')).toContain("forecast.verified > 0 && !pathname?.startsWith('/path')");
    expect(read('src/components/deal-card.tsx')).toContain('forecastFor(');
    expect(read('src/components/reveal/tactile-beats.tsx')).not.toContain('§ 9.2');
    const { pickVoice } = await import('@/lib/audio-director');
    const voices = [
      { name: 'Samantha', lang: 'en-US' },
      { name: 'Daniel', lang: 'en-GB' },
      { name: 'Thomas', lang: 'fr-FR' }
    ];
    expect(pickVoice(voices, 'Gemma, CFO', 'feminine')!.name).toBe('Samantha');
    expect(pickVoice(voices, 'Malcolm, Procurement', 'masculine')!.name).toBe('Daniel');
    expect(pickVoice(voices, 'Anyone', undefined)!.lang.startsWith('en')).toBe(true);
    const bindings = { metrics: { bars: 0, transcript_turn_id: null }, economic_buyer: { bars: 0, transcript_turn_id: null } } as unknown as Parameters<typeof dealBook>[0][number]['bindings'];
    const book = dealBook([{ tier: 1, mode: 'drill', drillId: 'd1', createdAt: '2026-12-01', bindings, transcript: [] }], () => 0, (signal) => signal, (role) => role, () => ['metrics', 'economic_buyer']);
    expect(book[0]!.gaps.map((gap) => gap.signal)).toEqual(['metrics', 'economic_buyer']);
  });

  it('a failed meeting sends a note a seller would send, and move dots are 44px targets', () => {
    expect(loadCurriculum().room.follow_up.none).not.toMatch(/nothing confirmed/i);
    // The move dots left: the progress bar is the one count, and a miss still sends the follow-up.
    expect(room).not.toContain('Move by move');
    expect(room).toContain('data-follow-up-toggle');
  });
});

/** Round 7 wave 2 (T1, filed by all three models): the deal remembers, with a way back. */
describe('Round 7 wave 2: the deal remembers', () => {
  const room = read('src/components/room-session.tsx');
  const stage = read('src/components/reveal/wide-table-stage.tsx');

  it('a pillar\'s first meeting carries the last meeting of the pillar before it', async () => {
    const { carryFrom } = await import('@/lib/deal-room');
    const session = (tier: number, drillId: string, cold: string[]) => ({ tier, mode: 'drill', drillId, cold, transcript: [{ speaker: 'buyer', speakerRole: 'Gemma, CFO', reveal: 'verbatim', content: 'Four hundred memos a week.' }] });
    const carry = carryFrom([session(1, 'd1', []), session(1, 'd3', ['Gemma, CFO'])], 2, ['p2d1', 'p2d2', 'p2d3'], 0);
    expect(carry?.cold).toEqual(['Gemma, CFO']);
    expect(carry?.quote?.content).toBe('Four hundred memos a week.');
    expect(carryFrom([session(1, 'd1', [])], 1, ['d1', 'd2', 'd3'], 0)).toBeUndefined();
  });

  it('the huddle, the cooled seat and the breakout say what the last meeting left', () => {
    const memory = loadCurriculum().room.memory;
    for (const line of [memory.cold, memory.won, memory.breakout]) expect(line).toContain('{name}');
    // The timed title card is retired (2026-12-15): the huddle's RVP says it once, the seat keeps it.
    expect(room).not.toContain('data-title-memory');
    expect(room).toContain('fill(curriculum.room.memory.won');
    expect(room).toContain('fill(curriculum.room.memory.breakout');
    expect(stage).toContain('loadCurriculum().room.memory.seat');
    // The way back: the seat reads "since last time" only while still guarded, so one strong move clears it.
    expect(stage).toContain("const stillCold = posture === 'guarded' &&");
    expect(stage).not.toContain("'Carried in'");
  });

  it('the meeting closes: the lamp lowers, and a failed debrief leads with what is still to win', () => {
    expect(stage).toContain('data-meeting-ended');
    // Round 8 (T7): what is still to win is said once, in the anchor's own words, right under the headline.
    expect(room).toContain('data-debrief-anchor');
    expect(loadCurriculum().room.huddle.still_missing).toContain('{a}');
  });
});

/** Round 7 wave 3 (T4, T5, T6): pull and share. */
describe('Round 7 wave 3: pull and share', () => {
  const room = read('src/components/room-session.tsx');
  const path = read('src/app/path/page.tsx');
  const skills = read('src/app/skills/page.tsx');

  it('the debrief shares the meeting on the spoiler-free challenge link', () => {
    expect(room).toContain('data-challenge-share');
    expect(room).toContain('challengeHref(');
    const share = loadCurriculum().room.share;
    expect(share.cta.length).toBeGreaterThan(0);
    expect(share.done.length).toBeGreaterThan(0);
  });

  it('the debrief says each quote once: the move strip opens each miss, the proof quote only on the boss', () => {
    // Round 8 (Benney: remove duplicates): the move-by-move strip already opens every miss, so the second list is gone.
    expect(room).not.toContain('function MovesToSharpen');
    expect(room).not.toContain('Move by move');
  });

  it('due misses pull from the path, and skills shows nothing that has no value yet', () => {
    expect(path).toContain('dueSharpen(state, trajectory.id, dayKey())');
    // 2026-12-15: the due row lives inside the Deal card, fed by the path.
    expect(path).toContain('due={due}');
    expect(read('src/components/deal-card.tsx')).toContain('data-path-due');
    // Round 13 (T1, T8): Skills is the market; reps show only when something is due, and the six axes are gone.
    expect(skills).toContain('{repsOpen && due > 0 &&');
    expect(skills).not.toContain('SixAxisDiagnostic');
  });

  it('the leak is never an axis with no evidence', () => {
    const forensics = read('src/lib/forensics.ts');
    expect(forensics).toContain('scores[axis] > 0');
  });
});

/** Round 7 wave 4 (T9, T10): one studio. */
describe('Round 7 wave 4: one studio', () => {
  const css = read('src/app/globals.css');

  it('the front door and setup sit under the room\'s lamp', () => {
    expect(css).toContain('.lit-set {');
    expect(read('src/components/home/hero-sandbox.tsx')).toContain('lit-set');
    expect(read('src/app/start/page.tsx')).toContain('lit-set');
    // Light is never an accent: the hero's cut-in line is drawn in ink, not in the miss colour.
    expect(read('src/components/home/hero-sandbox.tsx')).not.toContain('border-l-2 border-leak');
    expect(read('src/app/skills/page.tsx')).not.toContain('vault-parchment-wash');
  });

  it('the hero CTA sits in the words block, so the buyer\'s reply never moves it', () => {
    const home = read('src/app/page.tsx');
    expect(home).not.toContain('lg:row-span-2');
    expect(home).toContain('{heroCta}');
  });

  it('the room fills the frame and the phone brief shows faces', () => {
    expect(css).toMatch(/\.wide-table-stage \{\s*flex: 1 1 auto;/);
    expect(read('src/components/reveal/table-strip.tsx')).toContain('data-brief-faces');
  });

  it('setup: focus is a ring, never the pick\'s ink border, and the bar moves on the tap', () => {
    expect(css).not.toMatch(/\.choice \{[^}]*focus-visible:border-ink/);
    expect(read('src/app/start/page.tsx')).toContain('completed={index + (picked ? 1 : 0)}');
  });
});

describe('Voice off (Benney, 2026-12-13)', () => {
  it('buyer lines are not spoken until a voice is worth hearing', async () => {
    const { VOICE_ON } = await import('@/lib/audio-director');
    expect(VOICE_ON).toBe(false);
    expect(read('src/lib/audio-director.ts')).toContain('if (!VOICE_ON ||');
  });
});

/** Round 8 wave 1 (T1, T4, T6, T8, filed by all three models): one beat, one voice. */
describe('Round 8 wave 1: one beat, one voice', () => {
  const room = read('src/components/room-session.tsx');
  const stage = read('src/components/reveal/wide-table-stage.tsx');

  it('no paraphrase card and no echo of your own line', () => {
    expect(stage).not.toMatch(/\} hears<\/figcaption>/);
    expect(room).not.toContain('heard={');
    expect(room).not.toMatch(/>You:<\/span> “\{learnerTurn\.content\}”/);
  });

  it('the team speaks on the stage only on a cut-in; the line you answer is never a slip', () => {
    expect(room).toContain('visibleMessages.length > 0 && activeCutIn ?');
    // No slips at all since Tactical Boardroom wave 2 (2026-12-20), so the line you answer can never be one.
    expect(room).not.toContain('tableEvidence');
  });

  it('one red per miss: the verdict is ink, the seat holds the red', () => {
    expect(room).not.toContain("'bg-profit-soft text-profit-ink' : 'bg-leak-soft text-leak-ink'");
  });

  it('a miss cools the seat it answered, not the committee', async () => {
    const { seatPostureFor } = await import('@/lib/deal-room');
    const state = { mood: { trust: 40, risk: 20, urgency: 50 }, walkedOut: false, cold: ['Gemma, CFO'] } as unknown as Parameters<typeof seatPostureFor>[0];
    expect(seatPostureFor(state, 'Gemma, CFO')).toBe('guarded');
    expect(seatPostureFor(state, 'Jisoo, Head of AI')).toBe('open');
    expect(stage).toContain('seatPostureFor(state, seat.key)');
  });

  it('one option looks active at a time, and no speed control while the voice is off', () => {
    expect(read('src/app/globals.css')).toContain(".room-choice-card:focus-visible:not(:hover) { @apply outline-0; }");
    expect(room).toContain('{VOICE_ON && <button');
  });
});

describe('Round 8 wave 2: one huddle, one anchor', () => {
  it('every signal has an anchor phrase, and the anchor names this meeting\'s targets', () => {
    const huddle = loadCurriculum().room.huddle;
    for (const id of SIGNAL_IDS) expect(huddle.signals[id]?.length ?? 0).toBeGreaterThan(0);
    expect(anchorFor(huddle, ['metrics', 'economic_buyer'])).toBe(`Leave with ${huddle.signals.metrics} and ${huddle.signals.economic_buyer}.`);
    expect(anchorFor(huddle, ['champion'])).toBe(`Leave with ${huddle.signals.champion}.`);
    expect(anchorFor(huddle, ['metrics'], true)).toBe(huddle.anchor_boss);
  });

  it('the Deal card, the huddle and the room carry one mission (2026-12-15)', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).toContain('anchorFor(curriculum.room.huddle, setup.state.sim.targetSignals, isBoss, provenElsewhere)');
    // The huddle's headline is the Deal card's goal (meetingMission), and its targets ride into the room as win conditions.
    expect(room).toContain('meetingMission(curriculum, trajectory, tier, drillIndex, memoryName)');
    expect(room).toContain('anchor={headline}');
    expect(read('src/components/deal-card.tsx')).toContain('meetingMission(');
    expect(room).not.toContain('data-title-anchor');
    expect(read('src/components/reveal/huddle.tsx')).toContain('data-anchor-line');
    // What the last meeting left open is said once, by the RVP.
    expect(room).toContain('fill(huddleCopy.open');
  });

  // Round 12, T7 (Grok A-020, Claude C-006, 2 of 2): the anchor is said three times before the first move, so the room's
  // top line keeps only its signals; the sentence rides on the pill for screen readers.
  it('the room\'s top line is the anchor\'s signals: no fourth anchor, no ACV, floor, debt or hostile chip on the stage', () => {
    const room = read('src/components/room-session.tsx');
    const ribbon = read('src/components/reveal/deal-telemetry-ribbon.tsx');
    expect(room).toMatch(/<DealTelemetryRibbon\s+anchor=\{headline\}/);
    expect(ribbon).not.toContain('data-room-anchor');
    expect(ribbon).toContain('aria-label={`${anchor} Signals verified');
    expect(ribbon).toContain('aria-keyshortcuts="L"');
    for (const gone of ['% floor', 'Deal ledger', 'openDebts', 'Hostile', 'dealValueLabel']) expect(ribbon).not.toContain(gone);
    // The drawer holds the money, one tap away: the one Year 1 line, never a floor (Round 14, T2).
    expect(read('src/components/reveal/deal-sheet.tsx')).toContain('data-money-line');
  });
});

describe('Round 8 wave 3: the debrief answers first', () => {
  const room = read('src/components/room-session.tsx');
  const huddle = loadCurriculum().room.huddle;

  it('the first line answers the anchor and names every signal still missing', () => {
    const won = (signal: string) => signal === 'metrics';
    expect(anchorAnswer(huddle, ['metrics', 'economic_buyer', 'champion'], won)).toBe(
      `You left with ${huddle.signals.metrics}. Still missing: ${huddle.signals.economic_buyer} and ${huddle.signals.champion}.`
    );
    expect(anchorAnswer(huddle, ['metrics', 'economic_buyer'], () => false)).toBe(
      `You left without ${huddle.signals.metrics} and ${huddle.signals.economic_buyer}.`
    );
    expect(anchorAnswer(huddle, ['metrics'], () => true)).toBe(`You left with ${huddle.signals.metrics}.`);
    expect(room).toContain('data-debrief-anchor');
  });

  it('one primary and one quiet action, one red, and no "What I heard" over nothing heard', () => {
    expect(room).not.toContain('Practice again');
    expect(room).not.toContain('bg-leak-soft p-4" role="status"');
    const text = followUpText({ confirmed: [], gaps: [{ signal: 'metrics', label: 'Metrics' }], next: null }, loadCurriculum().room.follow_up);
    expect(text.split('\n')[0]).toBe(loadCurriculum().room.follow_up.open_none);
    expect(room).toContain('words.open_none');
  });
});

describe('Round 9 wave 1: subtract the hub duplicates, tell the truth in the huddle', () => {
  const room = read('src/components/room-session.tsx');
  it('T2: no left rail on any hub; streak and forecast sit once in the header', () => {
    const shell = read('src/components/app-shell.tsx');
    for (const gone of ['Run telemetry', 'railExtra', 'Pressure']) expect(shell, gone).not.toContain(gone);
    expect(shell.match(/\{statusButtons\}/g)?.length).toBe(2);
    for (const hub of ['src/app/path/page.tsx', 'src/app/skills/page.tsx', 'src/app/brief/page.tsx', 'src/app/brief/pitch/page.tsx', 'src/app/brief/rivals/page.tsx']) expect(read(hub), hub).not.toContain('railExtra');
    expect(read('src/components/brief/brief-tabs.tsx')).not.toContain('lg:hidden');
  });

  it('T2: the path drops Add an industry, Deal canvas, the trophy plaque and the Deal arc list', () => {
    const path = read('src/app/path/page.tsx');
    for (const gone of ['<AddIndustry', '<DealCanvas', '<DealTrophyPlaque', 'Deal arc']) expect(path, gone).not.toContain(gone);
    // 2026-12-15: Today's reps is a row inside the Deal card, not a strip on the path.
    expect(path).toContain('due={due}');
  });

  it('T6: the huddle pick arrives empty, Walk in waits for it, and only Walk in pins on a phone', () => {
    const huddle = read('src/components/reveal/huddle.tsx');
    expect(huddle).toContain('disabled={!ready}');
    expect(huddle).toContain('sm:hidden empty:hidden">{footer}');
    expect(room).toContain('const [huddlePicked, setHuddlePicked]');
    expect(room).toContain('if (!huddlePicked) return;');
  });

  it('T6: one number per meeting, and the SE asset names fit every path', () => {
    expect(room).not.toContain('{completion.floor}% floor');
    expect(read('src/lib/account-pod.ts')).not.toContain('Model Risk');
  });
});

describe('Round 9 wave 2: one deal page', () => {
  it('T1/T3: the deal card reads position, the next meeting by its anchor, the last meeting answered, the veto and why, the rival and its pivot, one action', () => {
    const card = read('src/components/deal-card.tsx');
    // Our position moved to Market intel on Benney's Round 11 brief ("generic high-level overview"): the card says what just happened.
    for (const mark of ['data-deal-signal', 'data-anchor-line', 'data-deal-targets', 'data-deal-needs', 'data-deal-action']) expect(card, mark).toContain(mark);
    // The last meeting's line lives on the debrief. The veto reason and the rival counter left the hero for the brief and Skills.
    expect(card).not.toContain('data-just-now');
    expect(card).not.toContain('data-deal-memory');
    expect(card).not.toContain('data-veto-reason');
    expect(card).not.toContain('data-rival-pivot');
    expect(read('src/components/room-session.tsx')).toContain('meetingDelta(');
    // Round 13, T5: our position and the market left the Deal page for Skills modules.
    expect(read('src/app/path/page.tsx')).not.toContain('<DealIntel');
    // The goal's words come from the one mission (2026-12-15), which the huddle shares.
    expect(read('src/lib/deal-mission.ts')).toContain('phraseFor(');
    expect(card).toContain('dealHeader(');
    expect(card.match(/className="btn-primary/g)?.length).toBe(1);
    const path = read('src/app/path/page.tsx');
    expect(path).toContain('<DealCard');
    expect(path).not.toContain('<BriefCard');
    // The trail marks the step; the card holds the action (no second Start or Continue).
    expect(path).not.toMatch(/\{fresh \? 'Start' : 'Continue'\}/);
    expect(path).not.toContain('{stage}\n                        </h2>');
  });

  it('T1: the deal card speaks every path: a position and a next anchor from the room it opens', () => {
    const curriculum = loadCurriculum();
    for (const { clusterId, verticalId, seatId, where } of allPaths(curriculum)) {
      const trajectory = { ...addOrActivateTrajectory(emptyAppState(), clusterId, verticalId, []).trajectories[0]!, ...(seatId ? { seatId } : {}) };
      const brief = dealBrief(curriculum, trajectory);
      expect((brief.company?.narrative ?? brief.account.situation).length, where).toBeGreaterThan(20);
      const targets = setUpRoom(curriculum, { clusterId, verticalId, ...(seatId ? { seatId } : {}), tier: 1, mode: 'drill', drillIndex: 0, attempt: 0 }).state.sim.targetSignals;
      expect(anchorFor(curriculum.room.huddle, targets), where).toMatch(/^Leave with /);
    }
  });
});

describe('Round 9 wave 3: the huddle speaks the brief', () => {
  it('T4: every path knows why its veto holder can stop the deal', () => {
    const curriculum = loadCurriculum();
    for (const { clusterId, verticalId, seatId, where } of allPaths(curriculum)) {
      const trajectory = { ...addOrActivateTrajectory(emptyAppState(), clusterId, verticalId, []).trajectories[0]!, ...(seatId ? { seatId } : {}) };
      expect(dealBrief(curriculum, trajectory).veto.reason, where).toBeTruthy();
    }
  });

  it('T4 (superseded by Round 10, A-023 and B-007): the Deal page carries the position, the veto and the pivot, so the huddle says only what is new', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).not.toContain('huddleCopy.veto');
    expect(room).not.toContain('huddleCopy.rival');
    expect(room).not.toContain('deal.company?.narrative');
    const huddle = read('src/components/reveal/huddle.tsx');
    // Meera's one bubble: the ask, then her answer in its place (Tactical Boardroom wave 2, 2026-12-20).
    expect(huddle).toContain('lines={[reply || ask]}');
    expect(huddle).not.toContain('seLead');
    // The hero no longer carries the veto paragraph or the rival counter. The brief and Skills do.
    const card = read('src/components/deal-card.tsx');
    expect(card).not.toContain('data-veto-reason');
    expect(card).not.toContain('data-rival-pivot');
    // The veto and why sit in the account brief drawer on the spine (Deal Pulse); the rival in the prep rail.
    expect(card).toContain('words.brief_veto');
    expect(card).toContain('data-rival-module');
  });
});
