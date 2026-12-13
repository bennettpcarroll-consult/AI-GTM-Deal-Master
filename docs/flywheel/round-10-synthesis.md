# Round 10 synthesis: one system, mission control first

Dec 13, 2026 · three sealed reads: Grok (A, `round-10-grok.md`), Antigravity (B, `round-10-antigravity.md`), Claude (C, `round-10-claude.md`). Ledger with every verdict: `docs/qa/2026-12-13-round-10-10x.md`. The cross-examination step was not run.

Benney's brief: the platform reads as "Frankenstein". There are too many sizes, fonts, headings and subheadings, content sits indented left in half the screen, and the aesthetics are mixed. He wants Apple-level clarity in one streamlined system. Mission control at the top of the Deal page, with the deal's status and pulse. Competitive, market and regulation intel one toggle away and nested. The next meeting below. Everything else expandable, never flat.

## 1. What all three saw

The reads were sealed and still converged on the same five faults:

1. **Too many type looks.** Grok measured 13 sizes and 10 to 16 text looks per screen, four of them within a pixel of each other. Antigravity counted 20 named sizes and 4 loaded font families, two of them dead. Claude counted 19 roles and two families meeting on one card.
2. **Kickers everywhere.** The small uppercase label is the most used ornament: Antigravity counted 108, Claude 106, Grok nine on Pitch alone.
3. **Half-empty cards.** Mission control and the huddle leave about 40 percent of the card empty at 1440.
4. **Cards inside cards,** and more than one control drawn for the same job.
5. **Buried intel.** It sits on three Brief pages and a five-screen briefing, and the regulation every industry already carries is on no screen.

## 2. Convergence matrix

| Theme | A | B | C | Count | Build |
| --- | --- | --- | --- | --- | --- |
| T1 One type system: one sans family in a short ramp; the serif only for spoken words | A-001, A-007, A-008, A-009, A-022 | B-001, B-012 | C-001, C-010 | 3/3 | W1 |
| T2 No uppercase kickers; one heading grammar | A-004, A-013, A-018 | B-005, B-018 | C-006 | 3/3 | W1 |
| T3 Mission control: a pulse row, the frame filled on one grid, the action above the phone tab bar | A-002, A-005, A-006, A-017 | B-002, B-008, B-011, B-014 | C-002, C-004 | 3/3 | W2 (Deal page), W3 (huddle) |
| T4 Intel nests on the Deal page: Competitive · Market · Regulation; the Brief pages and the briefing become views; Full brief retires | A-003, A-011, A-012 | B-003, B-015, B-016, B-017, B-019 | C-003, C-009 | 3/3 | W2 |
| T5 One surface level and one component per job; dead code goes; a kit gate | A-014, A-019, A-021 | B-004, B-006, B-010, B-013 | C-005, C-007, C-008 | 3/3 | W1 (dead code, gate), W2, W3 |
| T6 Truth in the huddle and the room: one cast per path, say it once, no keycap on a disabled action, readable phone header | A-010, A-015, A-016, A-023 | B-007 | | 2/3 | W3 |

**Guardrail.** T1 crosses G03, and A and B each filed it as a challenge. G03 is also stale: it names Bricolage Grotesque for display, but the shipped system is Geist plus Instrument Serif, and Bricolage only loads as a dead payload. Benney's brief ("50 different fonts... a streamlined system framework") is his yes. W1 rewrites G03 to describe the one system.

## 3. Claims checked in code

- **B-001, dead fonts: true.** `layout.tsx` imports Bricolage Grotesque, and nothing renders it. Newsreader loads from Google Fonts only as a fallback for the serif. Instrument Serif also loads from Google Fonts, so "fonts are self-hosted" was not fully true. W1 removes both dead faces and self-hosts the serif.
- **B-004, seven zero-caller components: true.** `DealAwardPlaque`, `PresidentsClubVault`, `PrimaryInkButton`, `ListGroup`, `SellerDossierHero`, `SkillMedallionGrid` and `MasteryRadar` are referenced only in their own files. W1 deletes them.
- **A-010, the huddle cast contradicts the Deal page: true, with the cause found.** The Deal page seeds faces from the scenario id over the whole committee. The huddle seeds them from `cluster__vertical` over the meeting's seats. On paths without an authored arc, the two can give the same role different names. W3 makes one cast source, with a gate across every path.
- **B-007, the huddle repeats the Deal card word for word: true since Round 9 W3.** Round 9 made the huddle speak the brief because the brief was buried. Mission control now carries it, so the huddle keeps only what is new (W3).

## 4. The debate: each model's boldest idea, argued

- **Grok and Antigravity: no serif outside the buyer's spoken line (A-001, B-001).** Steelman against, filed by all three: the condensed serif is the most crafted thing on screen, and an all-sans Deal page could read as generic SaaS. Grok's own trial rule is to protect one signature moment. **Resolved:** the serif is for words a person says (the line on the table, a quoted buyer). The title card keeps it as the one cinematic beat, because it announces the meeting like a scene. The Deal page anchor, the huddle anchor, the room header and every name move to the sans. The lamp still lights one object per hub (mission control), so the warmth stays in light, not in type.
- **Grok: one intel drawer replaces the Brief pages and the briefing (A-003).** Steelman (B's own): reps may want a long, printable brief before a real call. **Resolved:** the views nest on the Deal page, the `/brief` routes open the Deal page on the matching view, and every fact stays reachable in a disclosure. Nothing is deleted from the data.
- **Antigravity: a horizontal milestone rail for the pillar (B-009).** B predicted that long Pillar 3 titles will wrap. **Queued.** The trail loses its box in W2 and stays vertical.
- **Claude: the pulse is the people (C-002).** A and B both drew the pulse as numbers: stage, signals, the next meeting. **Adapted:** W2 ships the numeric pulse, and the faces-with-posture strip is queued.
- **Grok: Back to the Deal page as the primary action after a failed meeting (A-020).** **Rejected.** After a miss, the Deal page's next step is the retry (Round 9 W2), so Try again is the thread.

## 5. Build waves

| Wave | What | Themes |
| --- | --- | --- |
| W1 One kit | **Type:** one sans ramp of display, title, heading, body and small, plus stat for the one number, stage (serif, spoken words and the title card) and the brand sizes on the front door. **Kickers:** every uppercase kicker goes; a section names itself in sentence case or not at all. The wordmark drops to the heading role. **Fonts:** Bricolage and Newsreader go, and Instrument Serif is self-hosted. **Code:** the 7 dead components go. **Gate:** a kit gate checks the roles, no uppercase, no serif outside spoken words, no dead fonts and no nested card class. G03 is rewritten. | T1, T2, T5 |
| W2 Mission control | **Layout:** the Deal page on one 12-column grid. The left 8 columns hold the account, a pulse row (stage, signals proven, meeting N of the pillar), the anchor and one action. The right 4 columns hold who can stop it (and why) and the rival with its pivot. On a phone, the action sits above the tab bar. **Intel:** below it, one segmented control (Competitive · Market · Regulation) that opens in place, with detail in disclosures. Regulation draws on each industry's risk profile. `/brief/*` and the briefing open these views. Full brief goes, and so do the pillar header box and the cards in cards. | T3, T4, T5 |
| W3 Huddle and room | **Huddle:** one cast source per path. On the same 8/4 grid, it says only what is new (the memory or the veto line, then the SE's question). **Fixes:** no keycap on a disabled Walk in, a readable phone room header, and Skills on one card level with diagnostics folded. | T3, T5, T6 |

**Queued:** the faces-with-posture pulse (C-002); a horizontal milestone rail (B-009); the cross-examination step for the next round.

## 6. Scoreboard

| Model | Rows | Void | Adopted or adapted | Queued | Rejected | Adopt rate |
| --- | --- | --- | --- | --- | --- | --- |
| A Grok | 23 | 0 | 22 | 0 | 1 | 96% |
| B Antigravity | 19 | 0 | 18 | 1 | 0 | 100% |
| C Claude | 10 | 0 | 10 | 0 | 0 | 100% |

Both reads stayed in their lanes:

- **Grok** brought the measured look: computed sizes, the empty band in pixels, taps to each kind of intel. It also brought the one bug a player hits (two casts on one path).
- **Antigravity** brought the inventory only code shows: dead fonts, zero-caller components and four switchers.

**Intake notes.** One evidence metric of Grok's (A-015) carried a colour string where the schema wants a number. It was dropped in the intake copy, and both screenshots still back the row.
