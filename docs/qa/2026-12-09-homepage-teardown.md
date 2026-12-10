# Homepage teardown (Grok, 2026-12-09): triage ledger

Benney: "the front door into the platform... a pretty basic and uninspiring introduction to what the platform actually does." Source: a Grok four-panel teardown (Designer, Strategist, CRO, Learning scientist) of `/` and `/start`, 24 findings, run live at 390 and 1440. Verified against the built static export before building.

## Adopted (built in this PR)

| Finding | Verified | What shipped |
| --- | --- | --- |
| HT-001 white, then "Loading…" | Yes: `page.tsx` returned `<Loading />` until app state loaded, and `/` shipped 844 KB gzip JS (the 621 KB curriculum chunk) | `/` is a server component; curriculum resolves at build. Static HTML paints the headline, room and moves at once. `/` JS 844 → 171 KB gzip (budget 870 → 180) |
| HT-006 generic headline, mismatched tab title | Yes | "Be the seller who knows how AI gets bought." in the H1 and the tab title (direction A) |
| HT-007 mechanism hidden in metadata | Yes | Sub-line: "Pick your line. The buyer answers. You're graded on what they actually say back." |
| HT-008 moves below the fold | Yes: move 1 at 842px (1440), 920px (390) | Two-column hero on desktop; all three moves above the fold: last move bottom 623px at 1440x900, 831px at 390x844 |
| HT-009 "Clear compliance vetoes" | Yes | The three numbered reasons are gone |
| HT-002 / 015 CTA drops you into a form | Yes | No CTA before the first move; the moves are the action. After a strong move: "Build my deal →" (honest label, the one gradient) |
| HT-005 ladder never shown | Yes | "Four rungs. One deal record.": plates from `PLATE_LABELS`, role titles, themes and ACV bands from the rubrics, climbing on desktop |
| HT-011 nothing moves | Yes | The room's lines cascade in after paint (`.cascade`, MOTION tokens, collapses under reduced motion) |
| HT-012 reply crushed at 390 | Yes | Reply, heard line, plate and button stack full width |
| HT-014 gradient used five ways | Yes | Gradient text and five layer colours removed; layer icons ink on deep; one gradient per view |
| HT-018 layer tile forgets the layer | Yes | `/start?cluster=` opens on the company step for that layer; Back returns to layers |
| HT-019 page ends on a menu | Yes | "Which room is yours?" tiles (layer + companies you can sell for) are the close; "Choose Your Path" deleted |
| HT-021 portraits as blank tiles | Yes | Portraits are in the static HTML at first paint |
| HT-022 / 023 monospace mockups, "Zero HR certificates" | Yes | Bento section deleted, with its mono labels and the v6 CSS it used |
| HT-024 Title Case buttons | Yes | Sentence case throughout ("Try another move") |

## Adapted

- HT-013 second scripted turn in place: not written. A second turn needs new buyer lines held to the dialogue bar; instead the strong move lands the career moment (plate 01 + next rung) and hands off to setup. Candidate for a later pass.
- HT-019 "each tile carries its veto holder": the veto holder belongs to a layer × industry deal, not a layer, so tiles show the companies you can sell for (from `competition.json`).
- Ledger: kept, as a chip row under the room (forecast stage + three MEDDPICC rows), so the fold holds.

## Queued (outside the front door)

- HT-003 first drill opens on small talk; HT-004 ten taps to the first move; HT-016 onboarding that assembles the room; HT-017 industry cards on phones; HT-020 default engraving. Real, but each changes the course flow on every path; separate PRs.
- HT-010 founder footnote: needs Benney's exact wording and titles before anything ships.

## Rejected

- Onboarding prompts "Whose badge are you wearing?" / "Walk in →": cute, less clear than the current questions.

## Round 2: homepage redesign spec (2026-12-10)

Benney sent a build spec (P0 to P2) after PR 216. Checked against the live page and the gates.

Adopted
- Hero action and proof strip: "Start a live deal →" (`.btn-lit`, the one gradient) under the headline on desktop and under the room on phones, so the moves stay above the 390 fold; strip "Free / No login", "30 deal rooms / 5 layers × 6 industries", "MEDDPICC / Graded on buyer evidence" (all counted from the curriculum). The in-room button after a strong move went, so the view keeps one gradient.
- Subhead names the committee: "Face CIO, CISO and CRO buying committees. You're graded on what they actually say back."
- Meera's posture showed as transparent text: every seat now reads its posture word, "Open" in slate.
- Veto pill in leak tokens with the existing `live-dot` (reduced-motion safe); the CISO's line carries a leak left rule.
- Key hint moved above the moves ("Press 1 2 3", desktop), the footer duplicate removed.
- Ladder: equal-height cards, ACV pill, and each pillar's own lesson (`transition_banner` title and body); headline "Four gates to a $1M+ AI close." (from the rubric's ACV band).
- Layer cards: "6 industries", the layer's main threat ("Up against: …" from `core_competitive_threats`), companies and an arrow. Header anchors "How it works" and "AI stack"; header link reads "Start a deal" / "Resume my deal →".

Rejected
- Framer Motion, springs, `layoutId`, scroll stagger: no animation libraries (PR 209); the CSS choreography covers it.
- Raw hex, a 1280 page width, a darker `coolPaper`, new shadows: tokens.ts is the single source; a system-wide token change is not a homepage change.
- Solid ink CTAs: `.btn-lit` / `.btn-quiet` only (ux-audit gate; Benney rejected black CTAs).
- Invented memo quotes ("If latency stays under 400ms…") presented as earned proof: memo proof must be verbatim buyer lines, so the cards use the curriculum's own pillar lessons.
- Red tint on the active speaker (ink marks selection), italic dialogue, amber ledger dot (no token), hover slide and trailing arrows on moves (transition-all ratchet), "Try the CISO veto" (the room is beside it), footer CTA band (the layer tiles are the close), eyebrow pill (the proof strip says it), "3-minute" claim (unmeasured), header pillar badge (needs the store on the front door).

## 2026-12-10: headline

Benney replaced the passive headline with "Own the room where AI gets bought." (H1, tab and share title).
