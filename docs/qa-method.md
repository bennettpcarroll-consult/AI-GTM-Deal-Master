# QA method: outside reviewers to fixes to gates

Benney runs independent agentic QA reviewers (so far Grok as Reviewer A, Gemini as Reviewer B) against the QA site and hands their reports to Claude (Benney, 2026-11-30: "consistently refine this collaborative QA methodology to consistently up level"). This page is the loop. Each round leaves three things behind: fixes on every path, a CI gate for every recurring theme, and a sharper brief for the next round.

Round ledgers live in `docs/qa/`. The reviewer briefs live in the project files (`qa/grok-qa-brief.md`, `qa/gemini-qa-brief.md`) and share sections 7 to 9 word for word.

## 1. Shared findings schema

Both reviewers return one Markdown file with the same parts. A finding is one issue, one row.

| Column | Rule |
| --- | --- |
| ID | `A-001` (Reviewer A), `B-001` (Reviewer B). Never reuse an ID across rounds; prefix the round when citing later (`R1/A-028`). |
| Run | The run from the brief's slice table. |
| Path | `category / company / industry`, then `P<pillar> D<drill> T<turn>` or the route (`/brief`). Exact, so it can be replayed. |
| Step | `S1` to `S8`, `ST1` to `ST10`, `U1` to `U8`. |
| Severity | `P0` teaches something false or blocks progress, `P1` confuses or costs trust, `P2` friction or weak content, `P3` polish. Nothing else goes here. |
| Theme | One of the theme codes in section 3, or `new`. This is what turns a finding into a gate. |
| Scope | `this path`, `this company (all industries)`, `this industry (all companies)`, `every path`. The reviewer's best guess of how far the bug reaches. |
| Expected / Actual | One sentence each. |
| Quote | Exact on-screen text. Empty only for non-text issues. |
| Evidence | Screenshot file name, or "page text". |
| Source | For a real-world fact claim: a URL, or `unverified`. |
| Suggestion | The smallest change. Say what it replaces; never add a screen or a paragraph. |
| Confidence | High, Medium or Low. |

Items that could not be tested go in their own table (part 7f, "Not tested"), with the reason and what would make them testable. They are never findings and never carry a severity.

## 2. Triage (Claude, every round)

1. **Merge and dedupe.** Put both tables in one ledger (`docs/qa/<date>-round-<n>.md`). Cluster rows that describe the same defect, across reviewers and runs. A finding both reviewers raised independently is strong evidence; note it.
2. **Verify, never trust.** Reviewers do not read the source. Reproduce each finding in code or by driving the built app (Playwright against `pnpm build` with `STATIC_EXPORT=1`). Look for the root cause, which is often not the reviewer's guess (R1/B-010 looked like missing namespacing; the cause was placement credit).
3. **Filter against decisions.** Check project memory and `AGENTS.md` before adopting a suggestion. Outside feedback is input, not a spec (Benney, 2026-11-28). Decisions already taken are listed in each brief's "By design" section so reviewers stop re-filing them.
4. **Verdict per cluster:** `fixed` (with the PR), `gated` (with the test), `queued` (on the debt list, usually with a ratchet), `rejected` (with the reason: by design, not reproduced, harness artefact, adds clutter, out of scope).
5. **Generalise before fixing.** Ask which other companies, industries and pillars have the same class of bug, and fix it on all of them. A fix that lands on one run only is not done.

## 3. Findings to gates

Every theme that recurs, or that both reviewers found, becomes a deterministic check in `tests/rubric/`. A gate is written so it would have failed on the build the reviewers tested, and it runs on every path (`allPaths`), every seat and every industry the seat can play.

| Theme | What it catches | Gate |
| --- | --- | --- |
| `T1 ownership` | Rival proof shown as the seller's own field signal or briefing card | `company-path.test.ts` (own proof only, every seat x industry) |
| `T2 company-blind copy` | Shared copy that names a company, product or billing unit (DBUs, EDP, "you're on LangChain") | `qa-themes.test.ts` (shared lines never take a company's side) |
| `T3 contradicts the company` | A line wrong for how the company sells (per resolution for Wonderful, token price for self-hosted Mistral) | `qa-themes.test.ts` plus each seat's `never` list in `competition.json` |
| `T4 buyer contradiction` | A default reply still answering a buyer line or move the deal rewrote ("The hours are the problem") | `qa-themes.test.ts` (the buyer never contradicts what was just said) |
| `T5 path repetition` | The same objection, buyer line or distractor in more than one drill of a path | `qa-themes.test.ts`: objections once per path (hard), buyer lines and distractors (ratchet in `qa-ratchet.json`) |
| `T6 grading truth` | A pass or a badge that the play does not support | `qa-themes.test.ts` (no pass with a signal open), `skills.test.ts` (no Proven after a miss on that skill) |
| `T7 earned reward` | Competition giving away brief sections before they unlock | `qa-themes.test.ts` (brief is earned) |
| `T8 onboarding truth` | Onboarding promising a person, company or industry the deal does not deliver (veto holder, Harvey x Healthcare) | `qa-themes.test.ts` (industries and veto holder) |
| `T9 dialogue` | Replies that do not answer the exact last line | `dialogue.test.ts` (existing) |
| `T11 product fit` | A company playing an account it does not sell to, or sold with a pricing model or deployment it does not offer (Factory on a fraud-alert BPO deal) | `product-fit.test.ts` (plays, anchors, lexicon, ratchet in `fit-ratchet.json`); see `docs/product-fit.md` |
| `T12 proof per cell` | A company offered in an industry where it has no cited win of its own (Factory in insurance), or where the only proof is a software vendor selling into the industry (a legal-tech vendor counted as a law firm) | `product-fit.test.ts`: unbacked cells must be 0 (hide the industry in `plays.json`), vendor-only (`vendor_customer`) cells on the `adjacent` ratchet |
| `T13 room matches the tab` | The rival tagged "In this deal" on Competition never named in the room | `qa-themes.test.ts`: every company path, every pillar, opens the Competition beat with the seat's `room_line`, which names its rival |
| `T14 the job the company sells` | A company plays an account built for another seller's job (AWS, Azure and Google Cloud cast as GPU renters when their cited enterprise wins are managed AI platforms on the cloud commit) | `qa-themes.test.ts`: every hyperscaler path plays a `managed_ai` account drawn against the commit, and each managed account cites every hyperscaler's own win in that industry where one exists |
| `T10 state` | Progress bleeding across paths, refresh losing a turn | `company-path.test.ts`, `store.test.ts` |
| `T15 text load` to `T21 empty reward` | Engagement (round 4): more reading than the decision needs, the same act again, a tap that decides nothing, a best move found without reading, a deal change nobody can see, no pull to the next step, a reward that does not match the play | `engagement.test.ts` (posture bites, retry reshuffles, "hears" once, right lesson, briefing check) |
| `T22 reveal order` | The reply, the read and the deal state arriving in one frame, or a speaker label with no bubble | `reveal.test.ts` (beat order, skip, reduced motion, scroll anchor, 3,500ms cap, words before the next tap) |
| `T23 letterbox` | An adopted desktop screen (`board`, `stage`, `split`) still sitting in the 560 column: under 70% of the viewport at 1024 and 1280, or short of the 1312 content frame at 1440 and 1920 | `scripts/viewport-check.cjs`. A `column` layout is the rollout measure and is exempt until that screen adopts a layout |
| `T24 progression` | A deal that contradicts itself between meetings, or a line that is fine in one deal and stale across all of them | `deal-progression.test.ts` (openings, signer, attendance, desk, retries, moods, coaching on every path) |

A new theme gets a new code, a row here, a block in `qa-themes.test.ts` (or its own file if large) and a line in the briefs' theme list.

**Ratchets.** When a theme is real but the content fix is large (R1: 1,146 distractors recur across the drills of a path), lock today's number in `tests/rubric/qa-ratchet.json` and fail the build if it rises. Lower the number in the same PR as the content that improves it. `pnpm qa:probe` prints the numbers and the worst lines.

**A finding becomes data where it can.** A company-specific contradiction ("never say per resolution on a Harvey path") is a phrase in that seat's `never` list, not a code change. The gate picks it up on every path.

## 4. Scoring the reviewers

Each ledger ends with a short table per reviewer: rows filed, accepted (fixed, gated or queued), rejected by reason, duplicates of the other reviewer, and unique valid finds. Use it to tune the next brief: move a reviewer's slice toward where it found real defects, add the rejected patterns to "By design", and write a step for any class of bug both reviewers missed.

## 4A. Desk audits (product fit)

Some rounds are research, not play. Round 2 (2026-11-30, product fit) has reviewers check what each company really sells, how it charges, where it runs and which named customer wins prove it, per industry, from primary sources. Briefs live in the project files under `qa/round-2-fit/` with the matrix from `pnpm fit:audit --md`; the slices split by layer (A: Vertical Agents, Harness, Data; B: Foundation Models, Compute and pricing for every company) with six companies both review blind. Triage is the same loop: open every cited page, then fold verified facts into `curriculum/plays.json`, verified wins into `curriculum/field_signals.json`, and real accounts into play scenarios, and lower `fit-ratchet.json`. After the rebuild, a play round asks five yes-or-no questions per path: would this company's seller run this deal, is the signer the product's real buyer, is the price unit how it bills, does the field signal prove the account above it, is the rival one it really meets.

**Desk audit rules learned in round 3 (2026-12-01, fit matrix):**

- Send each reviewer the current account premise per cell, not only the grade. Both reviewers graded a pre-rebuild appendix, so a third of their mismatches were already fixed.
- A proof row counts only if the page names the customer and the company's product. A launch quote ("will use Agent Fabric") is proof of intent, marked as such in the headline; a story credited to a sibling product (Agentforce for MuleSoft, Vibes for Agent Fabric) is not proof.
- Tag a customer that is a software vendor selling into the industry `vendor_customer`. It proves the job, not that the industry buys.
- Pages that render client-side (Palantir's investor site) and partner PDFs often cannot be opened. Find the customer's own release instead, or leave the claim out.
- Every spec field a reviewer corrects is confirmed on the company's own pricing or deployment page before `plays.json` changes, and `verify` stays empty.

## 5. Next round

Before sending the briefs again:

- Update both briefs' "By design" and "Known debt" sections from the ledger, so reviewers do not spend time on settled items.
- Add every fixed finding to the regression list (part 6B of the brief), so the next round re-checks it.
- Keep one overlap run that both reviewers play the same way, to compare their judgement on identical content.
- Change the slices so each round covers new companies and industries.

## 6. 10x runs (from round 6, 2026-12-09)

Rounds 1 to 5 hunted defects. A 10x run hunts the gap to world class, across nine dimensions (speed, interaction craft, information design, learning design, visual system, flow, trust, access, and polish, which every reviewer scores on every surface with a twelve-point stress test run as a principal product designer) with named benchmark products and expert personas. Benney (2026-12-09) wanted Gemini's specs to stop dying on intake: most rows of PRs 209 to 214 re-proposed settled decisions or described pages and files that don't exist. Everything lives in `docs/qa/10x/`.

| File | Job |
| --- | --- |
| `framework.md` | The shared bar: dimensions and 1/3/5 anchors, personas, guardrails, challenge lane, real routes, measured baseline, return schema, system vocabulary |
| `guardrails.json` | "Decided, don't re-propose" (G01 to G17), each with its source and tripwire phrases. One source for the briefs and intake |
| `grok-brief.md` | Reviewer A, the live run: measures (PageSpeed), plays two paths, keyboard, zoom and refresh. D1, D4, D6, D7, D8 |
| `gemini-brief.md` | Reviewer B, the benchmark teardown from the screen pack: D2, D3, D5 and D4 as designed. Both score the same three surfaces (A0/B0) |
| `scoreboard.json` | Adopt rate and void rate per reviewer per run |

**Before a run.** Run `pnpm qa:briefs` (rewrites the generated blocks; `qa-10x.test.ts` fails if they are stale), update the baseline in `framework.md` section 7 from `pnpm perf:probe --browser <url>`, and shoot the screen pack: `pnpm qa:pack <live or local url> <dir>`. Copy the briefs and the pack to the project files under `qa/round-<n>-10x/`. Each brief is one self-contained paste.

**Intake.**

1. `pnpm qa:intake --round <n> --pack <dir> <A report> <B report>` parses each report's single `json` block. Schema failures and void rows (no such route, names code, no checkable evidence, a challenge without its case) are listed with the reason and never triaged. Rows that trip a guardrail are flagged with its id. Rows on the same surface and dimension whose title and proposal share half their content words become one cluster; clusters both reviewers raised are marked `both` and sorted first. The draft lands in `docs/qa/<date>-round-<n>-10x.md`.
2. Claude reproduces every cluster on the built app (`perf:probe` for speed claims, Playwright for the rest) and writes a verdict: `adopt`, `adapt` (say what changed), `queue` (debt, with a ratchet), `reject: <reason>` (cite the guardrail id where one applies), or `ask` for a valid challenge.
3. Challenges go to Benney as one decision card, at most three, ranked by impact. Nothing in the challenge lane is built without his yes.
4. Build the adopted clusters on every path, gate each recurring theme (a theme code in section 3, or a new test), and lower any ratchet the work improves, including `tests/rubric/perf-budget.json` (gzip JS per key route, checked in CI by `perf-probe.cjs --check`).
5. `pnpm qa:intake --score <ledger>` writes each reviewer's adopt and void rate to the scoreboard. Targets: 60% adopted or queued, under 10% void.

**Compounding.** A proposal rejected twice becomes a guardrail with tripwires. Every void reason becomes a line in the next brief. A reviewer under target gets a narrower brief. An adopted challenge retires its guardrail. Then regenerate the briefs.
