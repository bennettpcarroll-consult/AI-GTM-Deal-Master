# 2026-12-06 outside UX, IA and design-system audit (VP of enterprise sales walkthrough, Mistral × Banking)

Benney: "the locked and drip feeding of information through progression is counterintuitive ... enable our sellers to know the brief and deeply understand the strategic priorities up front. This is what a good salesperson does." Applied on every path. Gate: `tests/rubric/brief.test.ts`.

| Finding | Verified in code | Call | Fix |
| --- | --- | --- | --- |
| Brief locks 4 of 5 sections behind pillars | Yes (`briefSectionOpen`, PR 62) | Adopt, reverses PR 62 | Everything open; pillars stamp "Proven in Pillar 0N" with the won quote |
| Competition shows unlocked what the Brief locks | Yes (page never read the gate) | Adopt | One source, `dealBrief` |
| Brief duplicated in Skills; case file, brief and Competition split | Yes (`IntegratedBriefView`) | Adopt | Brief hub: Account, Pitch, Rivals; nav Path · Brief · Skills · Settings; `/cases` forwards |
| No intel inside the room | Yes | Adopt | `BriefSheet` (button, B key, phone ledger); holds room keys |
| Same narrative and 2nd bullets on every rival card | Yes (seat.wins / seat.exposed in each card) | Adopt | Card uses only rival lines; narrative once above |
| Cohere trap question argues for frontier APIs | Yes, from a Mistral seat | Adopt, as a class | Seat-side `asks` for 8 lane-sharing pairs |
| "Ope..." truncation | Yes (pill wrapped) | Adopt | `StatusPill` nowrap; name never truncated |
| Plate names drift from pillar names | Yes (hardcoded in trophy.ts) | Adopt | Plates read rubric `role_title` |
| Veto rendered three ways | Yes | Adopt (app) | `VetoBadge`; landing's live veto state pill kept |
| Evidence unsorted; stakeholder titles truncated | Yes | Adopt | Newest first; full titles; first meeting up front, the rest folded |
| Sidebar lights Competition on /cases, nothing on the brief, no way back from /signals | Yes | Adopt | Brief lights for all prep pages; Signals "← Rivals" |
| Recap memo named buyers with a random first name | Found while fixing | Fix | Names and faces from the brief's cast |
| Gradient only on landing, charcoal in app | Conflicts with PR 184 | Reject | Gradient stays the one action per view |
| Replace Market briefing with an account briefing | Market briefing first by design | Reject | Brief card sits on Path from step one |
| 4-segment bar on 6 modules | Misread: one segment per pillar | Reject | |
| Remove "Add an industry" everywhere but Settings | PR 187 placed it on purpose | Partial | Dropped from the case file only |
| Locked pillars expand into a list | Preview of what's ahead | Reject | |
| Unify landing avatars and stack icons | Landing is a separate surface, deliberate | Defer | |
