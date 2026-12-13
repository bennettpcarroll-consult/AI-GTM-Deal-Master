import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCompetition, latestProof, layerPlayers, pickSeat, rivalsFor, seatsFor, staleFacts, type Competition } from '../../src/lib/competition';
import { NEAR_DUPLICATE, overlap } from '../../src/lib/curriculum/similarity';
import { CLUSTER_IDS } from '../../src/lib/curriculum/schema';
import { loadFieldSignals, wordCount } from '../../src/lib/field-signals';
import { emptyAppState, setSeat } from '../../src/lib/store';

/**
 * Competition (Benney, 2026-11-30): Reps became Competition, the central map of competitive dynamics
 * for the learner's layer. Every layer is covered, each seat has its own narrative and a counter per
 * rival it meets, nothing is generic or reused, every claim is cited and fresh, and copy stays brief.
 */
const competition = loadCompetition();
const root = join(__dirname, '..', '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const CAPS = { usp: 14, wins: 14, exposed: 14, narrative: 24, ask: 16, counter: 24, fact: 14, tagline: 5, value: 12 } as const;

describe('competition registry', () => {
  it('covers all five layers, each with at least three seats and named rivals', () => {
    for (const clusterId of CLUSTER_IDS) {
      const seats = seatsFor(competition, clusterId);
      expect(seats.length, clusterId).toBeGreaterThanOrEqual(3);
      for (const seat of seats) expect(rivalsFor(competition, clusterId, seat).length, `${clusterId}/${seat.id}`).toBeGreaterThanOrEqual(2);
    }
  });

  it('names the players Benney asked for, with Wonderful, Sierra and Harvey in Vertical Agents (2026-11-30)', () => {
    const names = (clusterId: (typeof CLUSTER_IDS)[number]) => layerPlayers(competition, clusterId).map((player) => player.name);
    for (const name of ['OpenAI', 'Anthropic', 'Mistral', 'Cohere', 'Open weights']) expect(names('foundation_models')).toContain(name);
    for (const name of ['Wonderful', 'Sierra', 'Harvey']) expect(seatsFor(competition, 'vertical_agents').map((seat) => seat.name)).toContain(name);
  });

  it('gives every seat a tagline, an explicit value proposition and a main rival it has a counter for', () => {
    for (const clusterId of CLUSTER_IDS) {
      for (const seat of seatsFor(competition, clusterId)) {
        const at = `${clusterId}/${seat.id}`;
        expect(seat.tagline, `${at} tagline`).toBeTruthy();
        expect(seat.value, `${at} value`).toBeTruthy();
        expect(wordCount(seat.tagline ?? ''), `${at} tagline`).toBeLessThanOrEqual(CAPS.tagline);
        expect(wordCount(seat.value ?? ''), `${at} value`).toBeLessThanOrEqual(CAPS.value);
        expect(seat.counters?.[seat.rival ?? ''], `${at} rival ${seat.rival} has no counter`).toBeTruthy();
      }
      for (const player of layerPlayers(competition, clusterId).filter((candidate) => !candidate.counters)) {
        expect(player.tagline ?? player.value ?? player.rival, `${player.id} is a rival, not a seat`).toBeUndefined();
      }
    }
  });

  it('wires every counter to a real rival in the same layer, and every rival-only entry is met by a seat', () => {
    for (const clusterId of CLUSTER_IDS) {
      const players = layerPlayers(competition, clusterId);
      const ids = new Set(players.map((player) => player.id));
      expect(ids.size, clusterId).toBe(players.length);
      for (const player of players) {
        // A seat carries both a narrative and counters; a rival-only entry carries neither.
        expect(Boolean(player.narrative), `${player.id} narrative`).toBe(Boolean(player.counters));
        for (const rivalId of Object.keys(player.counters ?? {})) {
          expect(ids.has(rivalId), `${clusterId}/${player.id} counters unknown ${rivalId}`).toBe(true);
          expect(rivalId, `${player.id} counters itself`).not.toBe(player.id);
        }
      }
      for (const player of players.filter((candidate) => !candidate.counters)) {
        expect(players.some((seat) => seat.counters?.[player.id]), `${clusterId}/${player.id} is met by no seat`).toBe(true);
      }
    }
  });

  it('keeps every line brief, with no em dashes', () => {
    for (const [clusterId, players] of Object.entries(competition.layers)) {
      for (const player of players ?? []) {
        const at = `${clusterId}/${player.id}`;
        expect(wordCount(player.usp), `${at} usp`).toBeLessThanOrEqual(CAPS.usp);
        expect(wordCount(player.wins), `${at} wins`).toBeLessThanOrEqual(CAPS.wins);
        expect(wordCount(player.exposed), `${at} exposed`).toBeLessThanOrEqual(CAPS.exposed);
        expect(wordCount(player.ask), `${at} ask`).toBeLessThanOrEqual(CAPS.ask);
        if (player.narrative) expect(wordCount(player.narrative), `${at} narrative`).toBeLessThanOrEqual(CAPS.narrative);
        for (const [rival, line] of Object.entries(player.counters ?? {})) expect(wordCount(line), `${at} vs ${rival}`).toBeLessThanOrEqual(CAPS.counter);
        for (const [rival, line] of Object.entries(player.asks ?? {})) {
          expect(wordCount(line), `${at} asks ${rival}`).toBeLessThanOrEqual(CAPS.ask);
          // A seat-side question is only for a rival this seat meets.
          expect(player.counters?.[rival], `${at} asks ${rival} without a counter`).toBeTruthy();
        }
        for (const fact of player.facts) expect(wordCount(fact.text), `${at} fact`).toBeLessThanOrEqual(CAPS.fact);
      }
    }
    expect(read('curriculum/competition.json')).not.toMatch(/[—–]/);
  });

  it('is never generic: no line is repeated or lightly reworded anywhere in the registry', () => {
    const lines = Object.entries(competition.layers).flatMap(([clusterId, players]) =>
      (players ?? []).flatMap((player) => [
        ...[player.usp, player.wins, player.exposed, player.ask, player.narrative ?? '', player.value ?? ''].filter(Boolean).map((text) => ({ at: `${clusterId}/${player.id}`, text })),
        ...Object.entries(player.counters ?? {}).map(([rival, text]) => ({ at: `${clusterId}/${player.id} vs ${rival}`, text })),
        ...Object.entries(player.asks ?? {}).map(([rival, text]) => ({ at: `${clusterId}/${player.id} asks ${rival}`, text }))
      ])
    );
    const clashes: string[] = [];
    for (let i = 0; i < lines.length; i += 1) {
      for (let j = i + 1; j < lines.length; j += 1) {
        if (overlap(lines[i]!.text, lines[j]!.text) >= NEAR_DUPLICATE) clashes.push(`${lines[i]!.at} ~ ${lines[j]!.at}`);
      }
    }
    expect(clashes).toEqual([]);
  });

  it('cites every seat: at least one dated fact with a source, and customer proof where field signals have it', () => {
    const signals = loadFieldSignals().signals;
    for (const clusterId of CLUSTER_IDS) {
      for (const seat of seatsFor(competition, clusterId)) {
        expect(seat.facts.length, `${clusterId}/${seat.id} facts`).toBeGreaterThanOrEqual(1);
        const hasSignals = signals.some((signal) => signal.cluster === clusterId && signal.vendor === seat.vendor);
        if (hasSignals) expect(latestProof(clusterId, seat, undefined, signals), `${seat.id} proof`).toBeDefined();
      }
    }
    // Every seat whose vendor appears in field signals is wired to it, so proof never silently drops.
    const vendors = new Set(signals.map((signal) => `${signal.cluster}/${signal.vendor}`));
    const wired = new Set(CLUSTER_IDS.flatMap((clusterId) => seatsFor(competition, clusterId).map((seat) => `${clusterId}/${seat.vendor}`)));
    for (const vendor of vendors) expect(wired.has(vendor), `${vendor} has field signals but no seat`).toBe(true);
  });

  it('has nothing stale, and flags old, unchecked and future facts', () => {
    expect(staleFacts(competition, new Date())).toEqual([]);
    const seat = seatsFor(competition, 'foundation_models')[0]!;
    const old = { ...seat, facts: [{ ...seat.facts[0]!, date: '2020-01', checked: '2020-01-01' }, { ...seat.facts[0]!, date: '2030-01' }] };
    const sample: Competition = { ...competition, layers: { foundation_models: [old] } };
    const reasons = staleFacts(sample, new Date('2026-11-30T00:00:00Z')).map((report) => report.reason);
    expect(reasons.some((reason) => reason.includes('months ago'))).toBe(true);
    expect(reasons.some((reason) => reason.includes('last checked'))).toBe(true);
    expect(reasons.some((reason) => reason.includes('future'))).toBe(true);
  });
});

describe('competition tab', () => {
  it('opens on the saved seat per layer and falls back to the first', () => {
    const state = setSeat(emptyAppState(), 'foundation_models', 'anthropic');
    expect(pickSeat(competition, 'foundation_models', state.seats?.foundation_models)?.id).toBe('anthropic');
    expect(pickSeat(competition, 'compute_infra', state.seats?.compute_infra)?.id).toBe(seatsFor(competition, 'compute_infra')[0]!.id);
    expect(pickSeat(competition, 'foundation_models', 'open_weights')?.id).toBe(seatsFor(competition, 'foundation_models')[0]!.id);
  });

  it('lives in the Brief tab as Rivals; daily reps live on Skills and field signals under Rivals', () => {
    const shell = read('src/components/app-shell.tsx');
    // Round 9 (one deal page): Rivals is a Brief tab, and the Brief's pages light the Deal tab.
    expect(shell).toContain("label: 'Deal'");
    expect(shell).toMatch(/also: \['\/brief', '\/competition'/);
    expect(shell).not.toContain("label: 'Competition'");
    expect(shell).not.toContain("label: 'Reps'");
    const skills = read('src/app/skills/page.tsx');
    expect(skills).toContain('href="/reps"');
    expect(skills).not.toContain('href="/signals"');
    expect(read('src/app/brief/rivals/page.tsx')).toContain('href="/signals"');
  });

  it('keeps vendor names out of the component', () => {
    const page = read('src/app/brief/rivals/page.tsx');
    for (const name of ['OpenAI', 'Anthropic', 'Mistral', 'Cohere', 'Snowflake', 'Wonderful']) expect(page).not.toContain(name);
  });
});
