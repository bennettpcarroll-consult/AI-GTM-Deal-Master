import { z } from 'zod';
import { overlap } from './curriculum/similarity';

/**
 * 10x audit intake (docs/qa-method.md, section 6; docs/qa/10x/framework.md). Outside reviewers return one JSON block
 * in this shape. Intake validates it, voids rows with no real evidence, flags guardrail hits, clusters duplicates
 * across reviewers and renders the ledger Claude fills with verdicts. Pure logic: the CLI is scripts/qa-intake.ts.
 */

export const DIMENSIONS = {
  D1: 'Speed',
  D2: 'Interaction craft and motion',
  D3: 'Information design and density',
  D4: 'Learning design',
  D5: 'Visual system',
  D6: 'Intuitive flow',
  D7: 'Trust and sourcing',
  D8: 'Access and resilience',
  D9: 'Polish and finish',
  /** Three-model flywheel (2026-12-13): does the room feel alive and pull you back, without a timer, gauge or confetti. */
  D10: 'Aliveness and engagement'
} as const;

export const PERSONAS = {
  P1: 'Web performance engineer',
  P2: 'Motion and interaction designer',
  P3: 'Learning designer',
  P4: 'Information designer',
  P5: 'SaaS product leader',
  P6: 'Enterprise AE (the learner)',
  P7: 'Principal product designer',
  P8: 'Game and narrative designer',
  P9: 'Platform strategist'
} as const;

const dimension = z.enum(Object.keys(DIMENSIONS) as [keyof typeof DIMENSIONS, ...(keyof typeof DIMENSIONS)[]]);
const persona = z.enum(Object.keys(PERSONAS) as [keyof typeof PERSONAS, ...(keyof typeof PERSONAS)[]]);
const words = (max: number) => z.string().min(1).refine((s) => s.trim().split(/\s+/).length <= max, `at most ${max} words`);

/**
 * Round 7 (Grok): a reviewer wrote a quote as `{ type: "quote", text }` and a live URL as `{ type: "url", ref }`. Both are
 * evidence the framework allows, so intake reads them rather than voiding the row: `text` becomes `ref`, a URL stays a URL,
 * and a metric written flat (`name`, `value`, `unit`, `tool` beside `type`) is read as the metric object.
 */
const evidenceShape = (raw: unknown) => {
  if (!raw || typeof raw !== 'object') return raw;
  const e = raw as Record<string, unknown>;
  const flatMetric = e.type === 'metric' && !e.metric && e.value !== undefined ? { name: e.name, value: e.value, unit: e.unit, tool: e.tool } : undefined;
  return { ...e, ref: e.ref ?? e.text ?? e.quote ?? e.url ?? e.tool, quote: e.quote ?? (e.type === 'quote' ? e.text : undefined), metric: e.metric ?? flatMetric };
};

export const evidenceSchema = z.preprocess(evidenceShape, z.object({
  /** screenshot: a screen pack file name or the reviewer's own capture of the live site. url: a page on the live or QA site. metric: a measured number. quote: exact on-screen text. */
  type: z.enum(['screenshot', 'url', 'metric', 'quote']),
  /** A pack file name (1440-path.png), the reviewer's capture file name, or a URL on the live or QA site or a measuring tool. */
  ref: z.string().min(1),
  metric: z.object({ name: z.string(), value: z.number(), unit: z.string(), tool: z.string() }).optional(),
  quote: z.string().optional()
}));

export const findingSchema = z.object({
  id: z.string().regex(/^R\d+-[ABC]-\d{3}$/, 'id like R7-A-001'),
  surface: z.string().regex(/^\//, 'a route, starting with /'),
  state: z.string().optional(),
  viewport: z.enum(['390', '1440', 'both', 'other']),
  persona,
  dimension,
  kind: z.enum(['fix', 'upgrade', 'challenge', 'bet']),
  title: words(12),
  evidence: z.array(evidenceSchema).min(1),
  current: words(30),
  proposed: words(45),
  benchmark: z.string().optional(),
  impact: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  effort: z.enum(['S', 'M', 'L']),
  scope: z.enum(['this surface', 'every surface of this kind', 'every path']),
  guardrail: z.string().regex(/^(clear|challenge:G\d{2})$/, 'clear or challenge:G07'),
  challenge_case: z.string().optional(),
  /** A bold platform bet (docs/flywheel/README.md, section 5): the thesis, what it connects, the smallest trial and the number that would kill it. */
  bet: z
    .object({ thesis: words(40), synergy: words(40), trial: words(40), kill_metric: words(25) })
    .optional(),
  /** A reviewer with repo access may point at code here, and only here; the finding itself still describes the screen. */
  code_ref: z.string().optional(),
  confidence: z.enum(['High', 'Medium', 'Low'])
});

export const scoreSchema = z.object({
  surface: z.string().regex(/^\//),
  dimension,
  score: z.number().min(1).max(5),
  why: words(25),
  benchmark: z.string().min(1)
});

export const reportSchema = z.object({
  /** A is Grok (live play), B is Antigravity (repo and screen pack), C is Claude's sealed read. */
  reviewer: z.enum(['A', 'B', 'C']),
  round: z.number().int(),
  site: z.string().url(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  scorecard: z.array(scoreSchema),
  findings: z.array(z.unknown()),
  not_tested: z.array(z.object({ item: z.string(), reason: z.string() })).default([])
});

export type Finding = z.infer<typeof findingSchema>;
export type Report = z.infer<typeof reportSchema>;
export interface Guardrail { id: string; decided: string; source: string; tripwires: string[] }

/** Text that points at code the reviewer cannot see. Gemini wrote specs against imagined files; such rows are void. */
const IMAGINED = /\b(src|app|components|lib|styles)\/[\w/.-]+|\.(tsx?|jsx?|css|json)\b|tailwind\.config|globals\.css|use[A-Z]\w+\(|<[A-Z]\w+[\s/>]/;
const EVIDENCE_HOSTS = /^https:\/\/(dealmaster\.tech|bennettpcarroll-consult\.github\.io|pagespeed\.web\.dev|www\.webpagetest\.org|web\.dev)\b/;

export interface Checked {
  finding: Finding;
  reviewer: 'A' | 'B' | 'C';
  void?: string;
  trips: string[];
}

/** First fenced json block in a Markdown report. */
export function extractJson(markdown: string): unknown {
  const block = markdown.match(/```json\s*([\s\S]*?)```/);
  if (!block) throw new Error('No ```json block found. The return schema asks for exactly one.');
  return JSON.parse(block[1]);
}

export function routeExists(surface: string, routes: string[]): boolean {
  const clean = surface.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  return routes.some((pattern) => new RegExp(`^${pattern.replace(/\[[^\]]+\]/g, '[^/]+')}$`).test(clean));
}

export function tripwires(text: string, guardrails: Guardrail[]): string[] {
  const lower = text.toLowerCase();
  return guardrails.filter((g) => g.tripwires.some((t) => new RegExp(t, 'i').test(lower))).map((g) => g.id);
}

export interface Invalid { reviewer: 'A' | 'B' | 'C'; index: number; id: string; reason: string }

export function checkReport(report: Report, ctx: { routes: string[]; pack: Set<string>; guardrails: Guardrail[] }): { rows: Checked[]; invalid: Invalid[] } {
  const rows: Checked[] = [];
  const invalid: Invalid[] = [];
  report.findings.forEach((raw, index) => {
    const parsed = findingSchema.safeParse(raw);
    if (!parsed.success) {
      const id = typeof raw === 'object' && raw && 'id' in raw ? String((raw as { id: unknown }).id) : `#${index + 1}`;
      invalid.push({ reviewer: report.reviewer, index, id, reason: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') });
      return;
    }
    const finding = parsed.data;
    const text = [finding.title, finding.current, finding.proposed, finding.challenge_case ?? ''].join(' ');
    let reason: string | undefined;
    if (!routeExists(finding.surface, ctx.routes)) reason = `no such route ${finding.surface}`;
    else if (IMAGINED.test(text)) reason = 'names code or files (cite the live screen instead)';
    else if (!finding.evidence.some((e) => realEvidence(e, ctx.pack))) reason = 'no checkable evidence (pack screen, live URL or measured metric)';
    else if (finding.kind === 'challenge' && (!finding.guardrail.startsWith('challenge:') || !finding.challenge_case)) reason = 'challenge without a guardrail id and case';
    else if (finding.kind === 'bet' && !finding.bet) reason = 'bet without its thesis, synergy, trial and kill metric';
    else if (finding.kind === 'bet' && finding.guardrail.startsWith('challenge:') && !finding.challenge_case) reason = 'bet that reverses a guardrail without its case';
    const trips = tripwires(text, ctx.guardrails).filter((id) => finding.guardrail !== `challenge:${id}`);
    rows.push({ finding, reviewer: report.reviewer, void: reason, trips });
  });
  return { rows, invalid };
}

function realEvidence(e: z.infer<typeof evidenceSchema>, pack: Set<string>): boolean {
  if (e.type === 'metric') return Boolean(e.metric && Number.isFinite(e.metric.value) && e.metric.tool);
  if (e.type === 'quote') return Boolean(e.quote && (pack.has(e.ref) || EVIDENCE_HOSTS.test(e.ref)));
  // A screenshot is a pack file, a capture the reviewer attached (an image file name), or a page on the live site.
  return pack.has(e.ref) || EVIDENCE_HOSTS.test(e.ref) || /\.(png|jpe?g|webp|gif)$/i.test(e.ref);
}

/** `models` is how many different reviewers filed it independently: the convergence that licenses a bold change. */
export interface Cluster { id: string; rows: Checked[]; both: boolean; models: number }

/** Same surface and dimension, and the title plus proposal share at least half their content words. */
export function cluster(rows: Checked[]): Cluster[] {
  const live = rows.filter((r) => !r.void);
  const clusters: Cluster[] = [];
  for (const row of live) {
    const text = `${row.finding.title} ${row.finding.proposed}`;
    const home = clusters.find((c) => {
      const lead = c.rows[0].finding;
      return lead.surface === row.finding.surface && lead.dimension === row.finding.dimension && overlap(`${lead.title} ${lead.proposed}`, text) >= 0.5;
    });
    if (home) home.rows.push(row);
    else clusters.push({ id: '', rows: [row], both: false, models: 1 });
  }
  clusters.forEach((c, i) => {
    c.id = `C${String(i + 1).padStart(2, '0')}`;
    c.models = new Set(c.rows.map((r) => r.reviewer)).size;
    c.both = c.models > 1;
  });
  // Strongest first: both reviewers, then impact over effort.
  const weight = (c: Cluster) => (c.models - 1) * 10 + Math.max(...c.rows.map((r) => r.finding.impact)) * 2 - ({ S: 0, M: 1, L: 2 } as const)[c.rows[0].finding.effort];
  return clusters.sort((a, b) => weight(b) - weight(a));
}

const cell = (s: string) => s.replace(/\|/g, '/').replace(/\n/g, ' ');

export function renderLedger(input: { round: number; date: string; reports: Report[]; rows: Checked[]; invalid: Invalid[]; guardrails: Guardrail[] }): string {
  const { round, date, reports, rows, invalid } = input;
  const clusters = cluster(rows);
  const out: string[] = [];
  out.push(`# 10x audit, round ${round} (${date})`, '');
  out.push('Drafted by `pnpm qa:intake`. Claude fills **Verdict** for every cluster: `adopt`, `adapt` (what changed), `queue` (debt, with a ratchet), `reject: <reason>` (guardrail Gxx, not reproduced, adds words, already shipped, out of scope), or for a challenge `ask` (goes to Benney). Then `pnpm qa:intake --score` writes the adopt rate to the scoreboard.', '');
  out.push('## Intake', '', '| Reviewer | Rows | Schema invalid | Void (evidence) | Guardrail flags | Challenges | Bets | In a cluster with another reviewer |', '| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of reports) {
    const mine = rows.filter((x) => x.reviewer === r.reviewer);
    const shared = clusters.filter((c) => c.both).flatMap((c) => c.rows).filter((x) => x.reviewer === r.reviewer).length;
    out.push(`| ${r.reviewer} | ${r.findings.length} | ${invalid.filter((i) => i.reviewer === r.reviewer).length} | ${mine.filter((x) => x.void).length} | ${mine.filter((x) => !x.void && x.trips.length).length} | ${mine.filter((x) => !x.void && x.finding.kind === 'challenge').length} | ${mine.filter((x) => !x.void && x.finding.kind === 'bet').length} | ${shared} |`);
  }
  out.push('', '## Clusters', '', '| Cluster | Rows | Surface | Dim | Impact / effort | Title | Proposed | Flags | Verdict | PR / gate |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const c of clusters) {
    const lead = c.rows[0].finding;
    const flags = [...new Set(c.rows.flatMap((r) => r.trips))];
    const challenge = c.rows.find((r) => r.finding.kind === 'challenge');
    const bet = c.rows.some((r) => r.finding.kind === 'bet');
    const converged = c.models === 3 ? 'all three' : c.both ? 'both' : '';
    const auto = [challenge ? `challenge ${challenge.finding.guardrail.slice(10)}` : flags.length ? `guardrail ${flags.join(' ')}` : '', bet ? 'bet' : '', converged].filter(Boolean).join(', ');
    out.push(`| ${c.id} | ${c.rows.map((r) => r.finding.id).join(' ')} | \`${lead.surface}\` | ${lead.dimension} | ${lead.impact} / ${lead.effort} | ${cell(lead.title)} | ${cell(lead.proposed)} | ${auto} |  |  |`);
  }
  const voided = rows.filter((r) => r.void);
  if (voided.length || invalid.length) {
    out.push('', '## Void', '', 'Not triaged. Each reason goes back into the next brief.', '', '| Row | Reason |', '| --- | --- |');
    for (const r of voided) out.push(`| ${r.finding.id} | ${r.void} |`);
    for (const i of invalid) out.push(`| ${i.id} (${i.reviewer}) | schema: ${cell(i.reason)} |`);
  }
  out.push('', '## Scorecard', '', '| Surface | Dim | ' + reports.map((r) => `Reviewer ${r.reviewer}`).join(' | ') + ' |', '| --- | --- | ' + reports.map(() => '---').join(' | ') + ' |');
  const keys = [...new Set(reports.flatMap((r) => r.scorecard.map((s) => `${s.surface} ${s.dimension}`)))].sort();
  for (const key of keys) {
    const [surface, dim] = key.split(' ');
    out.push(`| \`${surface}\` | ${dim} | ` + reports.map((r) => r.scorecard.find((s) => s.surface === surface && s.dimension === dim)?.score ?? '').join(' | ') + ' |');
  }
  const untested = reports.flatMap((r) => r.not_tested.map((n) => `| ${r.reviewer} | ${cell(n.item)} | ${cell(n.reason)} |`));
  if (untested.length) out.push('', '## Not tested', '', '| Reviewer | Item | Reason |', '| --- | --- | --- |', ...untested);
  return out.join('\n') + '\n';
}

export interface Score { round: number; date: string; reviewers: Record<string, { rows: number; void: number; adopted: number; queued: number; rejected: number; guardrailRejects: number; asked: number; adoptRate: number; voidRate: number }> }

/** Reads verdicts back out of a filled ledger. A cluster's verdict counts once per row in it, for each reviewer. */
export function scoreLedger(markdown: string, round: number, date: string): Score {
  const reviewers: Score['reviewers'] = {};
  const bump = (who: string) => (reviewers[who] ??= { rows: 0, void: 0, adopted: 0, queued: 0, rejected: 0, guardrailRejects: 0, asked: 0, adoptRate: 0, voidRate: 0 });
  const section = (name: string) => markdown.split(/\n## /).find((s) => s.startsWith(name)) ?? '';
  for (const line of section('Clusters').split('\n').filter((l) => /^\| C\d+/.test(l))) {
    const cells = line.split('|').map((c) => c.trim());
    const ids = cells[2].split(/\s+/);
    const verdict = cells[9].toLowerCase();
    if (!verdict) throw new Error(`Cluster ${cells[1]} has no verdict.`);
    for (const id of ids) {
      const s = bump(id.split('-')[1]);
      s.rows += 1;
      if (/^(adopt|adapt)/.test(verdict)) s.adopted += 1;
      else if (verdict.startsWith('queue')) s.queued += 1;
      else if (verdict.startsWith('ask')) s.asked += 1;
      else {
        s.rejected += 1;
        if (/\bg\d{2}\b/.test(verdict)) s.guardrailRejects += 1;
      }
    }
  }
  for (const line of section('Void').split('\n').filter((l) => /^\| .*(R\d+-[ABC]|\([ABC]\))/.test(l))) {
    const s = bump((line.match(/R\d+-([ABC])/) ?? line.match(/\(([ABC])\)/))![1]);
    s.rows += 1;
    s.void += 1;
  }
  for (const s of Object.values(reviewers)) {
    s.adoptRate = s.rows ? Math.round((100 * (s.adopted + s.queued)) / s.rows) : 0;
    s.voidRate = s.rows ? Math.round((100 * s.void) / s.rows) : 0;
  }
  return { round, date, reviewers };
}
