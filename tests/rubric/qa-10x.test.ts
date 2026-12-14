import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkReport, cluster, DIMENSIONS, findingSchema, PERSONAS, renderLedger, reportSchema, scoreLedger, tripwires, type Report } from '../../src/lib/qa-10x';
import { appRoutes, BET_EXAMPLE, BRIEFS, EXAMPLE, loadGuardrails, renderBlocks } from '../../scripts/qa-10x-briefs';

/**
 * 10x audit loop (docs/qa-method.md, section 6). The briefs, the guardrails and the intake share one source, so an
 * outside run returns rows Claude can verify, and the patterns rejected last time are caught on intake, not in review.
 */
const ROOT = process.cwd();
const guardrails = loadGuardrails(ROOT);
const routes = appRoutes(ROOT).filter((r) => !r.forwards).map((r) => r.route);
const pack = new Set(['390-room-1-drill-1-after-move.png', '1440-path.png', '1440-room-1-drill-1-debrief.png']);
const base = EXAMPLE.findings[0] as Record<string, unknown>;
const row = (patch: Record<string, unknown>) => ({ ...base, ...patch });
const run = (findings: unknown[], reviewer: 'A' | 'B' | 'C' = 'B'): ReturnType<typeof checkReport> =>
  checkReport({ ...EXAMPLE, reviewer, findings } as Report, { routes, pack, guardrails });

describe('10x briefs', () => {
  it('every generated block is up to date (run pnpm qa:briefs)', () => {
    for (const file of BRIEFS) {
      const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(renderBlocks(text, ROOT), file).toBe(text);
    }
  });

  it('both briefs carry the whole framework and every guardrail', () => {
    for (const file of BRIEFS.slice(1)) {
      const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
      for (const g of guardrails) expect(text, `${file} ${g.id}`).toContain(`| ${g.id} |`);
      expect(text).toContain('Challenge lane');
      expect(text).toContain('"id": "R6-A-001"');
    }
  });

  it('guardrails are numbered in order, sourced, and their tripwires compile', () => {
    guardrails.forEach((g, i) => {
      expect(g.id).toBe(`G${String(i + 1).padStart(2, '0')}`);
      expect(g.decided.length).toBeGreaterThan(20);
      expect(g.source).toBeTruthy();
      expect(g.tripwires.length).toBeGreaterThan(0);
      for (const t of g.tripwires) expect(() => new RegExp(t, 'i')).not.toThrow();
    });
  });

  it('the schema example passes intake clean', () => {
    const report = reportSchema.parse(EXAMPLE);
    for (const finding of report.findings) expect(findingSchema.safeParse(finding).success).toBe(true);
    const { rows, invalid } = run(report.findings, 'A');
    expect(invalid).toEqual([]);
    expect(rows.map((r) => [r.void, r.trips])).toEqual([[undefined, []]]);
  });
});

describe('10x intake catches what was rejected before', () => {
  it('voids rows that cite code the reviewer cannot see', () => {
    const { rows } = run([row({ id: 'R6-B-001', proposed: 'Wrap the hero in src/components/hero-room.tsx with a new stage.' })]);
    expect(rows[0].void).toMatch(/names code/);
  });

  it('voids rows on pages that do not exist', () => {
    const { rows } = run([row({ id: 'R6-B-002', surface: '/arena' })]);
    expect(rows[0].void).toMatch(/no such route/);
  });

  it('voids rows with no checkable evidence', () => {
    const { rows } = run([row({ id: 'R6-B-003', evidence: [{ type: 'screenshot', ref: 'my notes' }] })]);
    expect(rows[0].void).toMatch(/evidence/);
  });

  it('flags re-proposed decisions by guardrail', () => {
    const cases: [string, string][] = [
      ['Use framer-motion springs for the option entry.', 'G01'],
      ['Swap the gradient for a solid black CTA.', 'G02'],
      ['Add a countdown timer to each beat.', 'G07'],
      ['Add a tooltip explaining each signal.', 'G06'],
      ['Let the learner type a free-text reply.', 'G08']
    ];
    for (const [proposed, id] of cases) expect(tripwires(proposed, guardrails), proposed).toContain(id);
  });

  it('a challenge needs its guardrail id and its case, and then is not flagged', () => {
    const bare = run([row({ id: 'R6-A-004', kind: 'challenge', proposed: 'Add a countdown timer to each beat.' })], 'A');
    expect(bare.rows[0].void).toMatch(/challenge/);
    const argued = run([row({ id: 'R6-A-005', kind: 'challenge', guardrail: 'challenge:G07', challenge_case: 'Measured: 40% skip reading; Duolingo timed practice; trial on one path.', proposed: 'Add a countdown timer to each beat.' })], 'A');
    expect(argued.rows[0].void).toBeUndefined();
    expect(argued.rows[0].trips).not.toContain('G07');
  });

  it('rejects malformed rows at the schema, with a reason', () => {
    const { invalid } = run([{ id: 'R6-B-009', surface: '/path' }]);
    expect(invalid[0].reason).toMatch(/persona|dimension/);
  });
});

describe('10x ledger and scoreboard', () => {
  it('clusters the same finding from both reviewers and scores the filled ledger', () => {
    const a = run([row({ id: 'R6-A-001' })], 'A');
    const b = run([row({ id: 'R6-B-001' }), row({ id: 'R6-B-002', surface: '/arena' }), row({ id: 'R6-B-003', dimension: 'D3', title: 'Path header repeats the seat name', proposed: 'Drop the seat suffix from the header; the switcher names it.' })]);
    const reports = [{ ...EXAMPLE, reviewer: 'A' as const }, { ...EXAMPLE, reviewer: 'B' as const, findings: [{}, {}, {}] }];
    const ledger = renderLedger({ round: 6, date: '2026-12-10', reports, rows: [...a.rows, ...b.rows], invalid: [], guardrails });
    expect(ledger).toMatch(/\| C01 \| R6-A-001 R6-B-001 \|.*\| both \|/);
    const filled = ledger
      .replace(/(\| C01 \|.*\| both \|) +\| +\|/, '$1 adopt | PR 999 |')
      .replace(/(\| C02 \|.*\|) +\| +\| +\|$/m, '$1  | reject: G13 |  |');
    const score = scoreLedger(filled, 6, '2026-12-10');
    expect(score.reviewers.A).toMatchObject({ rows: 1, adopted: 1, adoptRate: 100 });
    expect(score.reviewers.B).toMatchObject({ rows: 3, adopted: 1, rejected: 1, guardrailRejects: 1, void: 1, adoptRate: 33, voidRate: 33 });
  });

  it('the scoreboard holds one valid entry per run', () => {
    const board = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'qa', '10x', 'scoreboard.json'), 'utf8')) as { runs: { round: number; reviewers: Record<string, { adoptRate: number }> }[] };
    const rounds = board.runs.map((r) => r.round);
    expect(new Set(rounds).size).toBe(rounds.length);
    for (const runEntry of board.runs) for (const s of Object.values(runEntry.reviewers)) expect(s.adoptRate).toBeGreaterThanOrEqual(0);
  });
});

/**
 * Three-model flywheel (docs/flywheel/README.md, Benney 2026-12-13): Grok, Antigravity and Claude's sealed read go
 * through one intake. Bets carry their thesis, synergy, trial and kill metric; convergence across models is counted.
 */
describe('three-model flywheel', () => {
  const bet = BET_EXAMPLE.findings[0] as Record<string, unknown>;

  it('the way of working and the round task exist, and the task carries every dimension, persona and the bet lane', () => {
    const readme = fs.readFileSync(path.join(ROOT, 'docs', 'flywheel', 'README.md'), 'utf8');
    for (const part of ['Tension rules', 'Convergence matrix', 'Surface registry', 'kill_metric']) expect(readme, part).toContain(part);
    const task = fs.readFileSync(path.join(ROOT, 'docs', 'flywheel', 'round-7.md'), 'utf8');
    for (const id of [...Object.keys(DIMENSIONS), ...Object.keys(PERSONAS)]) expect(task, id).toContain(`| ${id} |`);
    for (const part of ['Kill a darling', 'Steelman', 'blind spot', '"id": "R7-B-001"', '"kind": "bet"']) expect(task, part).toContain(part);
  });

  it('Round 8 splits the lanes and keeps every dimension, persona and the bet lane', () => {
    const task = fs.readFileSync(path.join(ROOT, 'docs', 'flywheel', 'round-8.md'), 'utf8');
    for (const id of [...Object.keys(DIMENSIONS), ...Object.keys(PERSONAS)]) expect(task, id).toContain(`| ${id} |`);
    for (const part of ['One question, one answer', 'Reviewer A: Grok (the felt experience', 'Reviewer B: Antigravity (structure', 'Kill a darling', 'Steelman', 'blind spot', 'Subtract first', '`R8-A-001`', '"kind": "bet"']) expect(task, part).toContain(part);
  });

  it('Round 9 asks for one thread through the deal, lanes split, every dimension, persona and the bet lane', () => {
    const task = fs.readFileSync(path.join(ROOT, 'docs', 'flywheel', 'round-9.md'), 'utf8');
    for (const id of [...Object.keys(DIMENSIONS), ...Object.keys(PERSONAS)]) expect(task, id).toContain(`| ${id} |`);
    for (const part of ['One thread', 'Reviewer A: Grok (the journey', 'Reviewer B: Antigravity (the information architecture', 'Kill a darling', 'Steelman', 'blind spot', 'Subtract first', '`R9-A-001`', '"kind": "bet"', 'Add an industry']) expect(task, part).toContain(part);
  });

  it('Round 10 asks for one system and mission control, lanes split, cross-examination, every dimension, persona and the bet lane', () => {
    const task = fs.readFileSync(path.join(ROOT, 'docs', 'flywheel', 'round-10.md'), 'utf8');
    for (const id of [...Object.keys(DIMENSIONS), ...Object.keys(PERSONAS)]) expect(task, id).toContain(`| ${id} |`);
    for (const part of ['One system', 'Mission control', 'Reviewer A: Grok (the eye', 'Reviewer B: Antigravity (the system', 'Cross-examination', 'Kill a darling', 'Steelman', 'blind spot', 'Subtract first', '`R10-A-001`', '"kind": "bet"']) expect(task, part).toContain(part);
  });

  it('Round 11 asks for a conversation, not a quiz, and reads the seams: lanes split, every dimension, persona and the bet lane', () => {
    const task = fs.readFileSync(path.join(ROOT, 'docs', 'flywheel', 'round-11.md'), 'utf8');
    for (const id of [...Object.keys(DIMENSIONS), ...Object.keys(PERSONAS)]) expect(task, id).toContain(`| ${id} |`);
    for (const part of ['a conversation, not a quiz', 'One exchange', 'The return trip', 'Read the seams', 'Reviewer A: Grok (the felt conversation', 'Reviewer B: Antigravity (the turn underneath', 'Cross-examination', 'Kill a darling', 'Steelman', 'blind spot', 'Subtract first', '`R11-A-001`', '"kind": "bet"', '3.5s']) expect(task, part).toContain(part);
  });

  it('Round 14 asks for real deal mechanics and tension: three reviewers, lanes split, every dimension, persona and the bet lane', () => {
    const task = fs.readFileSync(path.join(ROOT, 'docs', 'flywheel', 'round-14.md'), 'utf8');
    for (const id of [...Object.keys(DIMENSIONS), ...Object.keys(PERSONAS)]) expect(task, id).toContain(`| ${id} |`);
    for (const part of ['real deal mechanics, real tension', 'three reviewers', 'The deal\'s economics', 'The one number', 'The stages', 'Who knows what', 'Documents and messages', 'The deal desk', 'Reviewer A: Gemini Tasks (the deal as a CRO feels it, no repo)', 'Reviewer B: Grok (the deal engine underneath, with the repo)', 'Deal mechanics over pixels', 'Hard numbers, honestly labelled', 'Kill a darling', 'Steelman', 'blind spot', 'Subtract first', '`R14-A-001`', '`R14-B-001`', '"kind": "bet"', 'Sim · $840k ACV', 'G08, G09']) expect(task, part).toContain(part);
  });

  it('Round 13 asks for Deal and Skills as two tabs that feed each other: two reviewers, lanes split, every dimension, persona and the bet lane', () => {
    const task = fs.readFileSync(path.join(ROOT, 'docs', 'flywheel', 'round-13.md'), 'utf8');
    for (const id of [...Object.keys(DIMENSIONS), ...Object.keys(PERSONAS)]) expect(task, id).toContain(`| ${id} |`);
    for (const part of ['two tabs that feed each other', 'two reviewers', 'Two tabs, two jobs', 'What a module is', 'The wire', 'Is it true', 'Fact-check', 'Reviewer A: Grok (the market as a veteran sells it', 'Reviewer C: Claude (the content and the wiring underneath', 'Market truth over pixels', 'Kill a darling', 'Steelman', 'blind spot', 'Subtract first', '`R13-A-001`', '`R13-C-001`', '"kind": "bet"', 'Practice →']) expect(task, part).toContain(part);
  });

  it('Round 12 asks for one deal end to end, anchored in MEDDPICC: two reviewers, lanes split, every dimension, persona and the bet lane', () => {
    const task = fs.readFileSync(path.join(ROOT, 'docs', 'flywheel', 'round-12.md'), 'utf8');
    for (const id of [...Object.keys(DIMENSIONS), ...Object.keys(PERSONAS)]) expect(task, id).toContain(`| ${id} |`);
    for (const part of ['one deal, end to end', 'two reviewers', 'MEDDPICC', 'Where deal flow is lost', 'The Frankenstein list', 'The pillar seam', 'Reviewer A: Grok (the deal as a seller lives it', 'Reviewer C: Claude (the deal model underneath', 'Deal flow over pixels', 'Kill a darling', 'Steelman', 'blind spot', 'Subtract first', '`R12-A-001`', '`R12-C-001`', '"kind": "bet"', '6/22']) expect(task, part).toContain(part);
  });

  it('Round 14 is synthesized: three reads, the synthesis and a ledger with a verdict on every row', () => {
    for (const file of ['round-14-gemini.md', 'round-14-grok.md', 'round-14-claude.md', 'round-14-synthesis.md']) expect(fs.existsSync(path.join(ROOT, 'docs', 'flywheel', file)), file).toBe(true);
    const ledger = fs.readFileSync(path.join(ROOT, 'docs', 'qa', '2026-12-14-round-14-10x.md'), 'utf8');
    const rows = ledger.split('\n').filter((line) => /^\| C\d+ \| R14-/.test(line));
    expect(rows.length).toBeGreaterThan(40);
    for (const row of rows) expect(row, row.slice(0, 40)).toMatch(/\| (adopt|adapt|queue|reject)[^|]*\|/);
  });

  it('Round 13 is synthesized: two reads, the synthesis and a ledger with a verdict on every row', () => {
    for (const file of ['round-13-grok.md', 'round-13-claude.md', 'round-13-synthesis.md']) expect(fs.existsSync(path.join(ROOT, 'docs', 'flywheel', file)), file).toBe(true);
    const ledger = fs.readFileSync(path.join(ROOT, 'docs', 'qa', '2026-12-14-round-13-10x.md'), 'utf8');
    const rows = ledger.split('\n').filter((line) => /^\| C\d+ \| R13-/.test(line));
    expect(rows.length).toBeGreaterThan(35);
    for (const row of rows) expect(row, row.slice(0, 40)).toMatch(/\| (adopt|adapt|queue|reject)[^|]*\|/);
  });

  it('Round 12 is synthesized: two reads, the synthesis and a ledger with a verdict on every row', () => {
    for (const file of ['round-12-grok.md', 'round-12-claude.md', 'round-12-synthesis.md']) expect(fs.existsSync(path.join(ROOT, 'docs', 'flywheel', file)), file).toBe(true);
    const ledger = fs.readFileSync(path.join(ROOT, 'docs', 'qa', '2026-12-14-round-12-10x.md'), 'utf8');
    const rows = ledger.split('\n').filter((line) => /^\| C\d+ \| R12-/.test(line));
    expect(rows.length).toBeGreaterThan(35);
    for (const row of rows) expect(row, row.slice(0, 40)).toMatch(/\| (adopt|adapt|queue|reject)[^|]*\|/);
  });

  it('Round 11 is synthesized: three reads, the synthesis and a ledger with a verdict on every row', () => {
    for (const file of ['round-11-grok.md', 'round-11-antigravity.md', 'round-11-claude.md', 'round-11-synthesis.md']) expect(fs.existsSync(path.join(ROOT, 'docs', 'flywheel', file)), file).toBe(true);
    const ledger = fs.readFileSync(path.join(ROOT, 'docs', 'qa', '2026-12-13-round-11-10x.md'), 'utf8');
    const rows = ledger.split('\n').filter((line) => /^\| C\d+ \| R11-/.test(line));
    expect(rows.length).toBeGreaterThan(40);
    for (const row of rows) expect(row, row.slice(0, 40)).toMatch(/\| (adopt|adapt|queue|reject)[^|]*\|/);
  });

  it('Round 8 is synthesized: three reads, the synthesis and a ledger with a verdict on every row', () => {
    for (const file of ['round-8-grok.md', 'round-8-antigravity.md', 'round-8-claude.md', 'round-8-synthesis.md']) expect(fs.existsSync(path.join(ROOT, 'docs', 'flywheel', file)), file).toBe(true);
    const ledger = fs.readFileSync(path.join(ROOT, 'docs', 'qa', '2026-12-13-round-8-10x.md'), 'utf8');
    const rows = ledger.split('\n').filter((line) => /^\| C\d+ \| R8-/.test(line));
    expect(rows.length).toBeGreaterThan(40);
    for (const row of rows) expect(row, row.slice(0, 40)).toMatch(/\| (adopt|adapt|queue|reject)[^|]*\|/);
  });

  it('Round 9 is synthesized: three reads, the synthesis and a ledger with a verdict on every row', () => {
    for (const file of ['round-9-grok.md', 'round-9-antigravity.md', 'round-9-claude.md', 'round-9-synthesis.md']) expect(fs.existsSync(path.join(ROOT, 'docs', 'flywheel', file)), file).toBe(true);
    const ledger = fs.readFileSync(path.join(ROOT, 'docs', 'qa', '2026-12-13-round-9-10x.md'), 'utf8');
    const rows = ledger.split('\n').filter((line) => /^\| C\d+ \| R9-/.test(line));
    expect(rows.length).toBeGreaterThan(40);
    for (const row of rows) expect(row, row.slice(0, 40)).toMatch(/\| (adopt|adapt|queue|reject)[^|]*\|/);
  });

  it('Round 10 is synthesized: three reads, the synthesis and a ledger with a verdict on every row', () => {
    for (const file of ['round-10-grok.md', 'round-10-antigravity.md', 'round-10-claude.md', 'round-10-synthesis.md']) expect(fs.existsSync(path.join(ROOT, 'docs', 'flywheel', file)), file).toBe(true);
    const ledger = fs.readFileSync(path.join(ROOT, 'docs', 'qa', '2026-12-13-round-10-10x.md'), 'utf8');
    const rows = ledger.split('\n').filter((line) => /^\| C\d+ \| R10-/.test(line));
    expect(rows.length).toBeGreaterThan(40);
    for (const row of rows) expect(row, row.slice(0, 40)).toMatch(/\| (adopt|adapt|queue|reject)[^|]*\|/);
  });

  it('the bet example parses and passes intake clean, code pointer included', () => {
    const report = reportSchema.parse(BET_EXAMPLE);
    const { rows, invalid } = checkReport(report, { routes, pack, guardrails });
    expect(invalid).toEqual([]);
    expect(rows.map((r) => [r.void, r.trips])).toEqual([[undefined, []]]);
  });

  it('voids a bet without its four parts, and a guardrail-crossing bet without its case', () => {
    const { bet: _drop, ...bare } = bet;
    expect(run([{ ...bare, id: 'R7-C-001' }], 'C').rows[0].void).toMatch(/bet without/);
    const crossing = run([{ ...bet, id: 'R7-C-002', guardrail: 'challenge:G07' }], 'C');
    expect(crossing.rows[0].void).toMatch(/reverses a guardrail/);
  });

  it('still voids code named in the finding text, even with a code pointer allowed', () => {
    const { rows } = run([{ ...bet, id: 'R7-B-002', proposed: 'Move the opening line into src/components/room-session.tsx state.' }]);
    expect(rows[0].void).toMatch(/names code/);
  });

  it('counts how many models filed a cluster and ranks all three first', () => {
    const rows = [
      ...run([row({ id: 'R7-A-001' })], 'A').rows,
      ...run([row({ id: 'R7-B-001' }), row({ id: 'R7-B-002', dimension: 'D3', title: 'Path header repeats the seat name', proposed: 'Drop the seat suffix from the header; the switcher names it.' })], 'B').rows,
      ...run([row({ id: 'R7-C-001' })], 'C').rows
    ];
    const clusters = cluster(rows);
    expect(clusters[0].models).toBe(3);
    const reports = (['A', 'B', 'C'] as const).map((reviewer) => ({ ...EXAMPLE, reviewer }));
    const ledger = renderLedger({ round: 7, date: '2026-12-14', reports, rows, invalid: [], guardrails });
    expect(ledger).toMatch(/\| C01 \| R7-A-001 R7-B-001 R7-C-001 \|.*\| all three \|/);
    const filled = ledger.replace(/(\| C01 \|.*\| all three \|) +\| +\|/, '$1 adopt | PR 999 |').replace(/(\| C02 \|.*\|) +\| +\| +\|$/m, '$1  | queue |  |');
    const score = scoreLedger(filled, 7, '2026-12-14');
    expect(Object.keys(score.reviewers).sort()).toEqual(['A', 'B', 'C']);
    expect(score.reviewers.C).toMatchObject({ rows: 1, adopted: 1 });
  });

  it('reads the evidence forms Round 7 returned: quote text, a url type and a flat metric', () => {
    const grokStyle = {
      ...bet,
      id: 'R7-A-001',
      evidence: [
        { type: 'quote', text: 'TRUST Lost Meeting ended' },
        { type: 'url', ref: 'https://dealmaster.tech/brief/' },
        { type: 'metric', name: 'LCP', value: 7949, unit: 'ms', tool: 'Lighthouse' }
      ]
    };
    const { rows, invalid } = run([grokStyle], 'A');
    expect(invalid).toEqual([]);
    expect(rows[0].void).toBeUndefined();
  });

  it('the round 7 reads and synthesis are kept, and every ledger row has a verdict', () => {
    for (const file of ['round-7-grok.md', 'round-7-antigravity.md', 'round-7-claude.md', 'round-7-synthesis.md']) expect(fs.existsSync(path.join(ROOT, 'docs', 'flywheel', file)), file).toBe(true);
    const ledger = fs.readFileSync(path.join(ROOT, 'docs', 'qa', '2026-12-13-round-7-10x.md'), 'utf8');
    expect(() => scoreLedger(ledger, 7, '2026-12-13')).not.toThrow();
  });
});
