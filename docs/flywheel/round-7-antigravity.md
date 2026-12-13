# Round 7: Reviewer B (Antigravity)

### Verdict

Ink and lamplight gave the deal room real atmosphere, and Round 2 made turns breathe. Yet taking the build apart reveals a product split in two: a crafted boardroom inside a cool-grey SaaS shell, with live systems contradicting each other at the edges. Buyers change names and genders across brief, room, and phone; the coach says "keep pushing" after the meeting ends; eight surfaces turn red on one miss; and Path prints a raw `0`. The room is close to unmistakable; the platform around it is not yet coherent.

### The platform thesis

The 10x unlock already sits half-built in the repo: Deal Debt, Deal Book, spoiler-free challenge links, 24 commercial-acumen cards, and rival battlecards live on isolated islands. Connecting them turns standalone drills into one continuous account that remembers misses across meetings, pulls sellers back between calls via a daily flash on Path, and turns every pass into a peer challenge.

### Bets ranked

1. **R7-B-002 (Deal memory):** Carry unverified gaps onto the next brief's seat plates and opening posture so misses echo across meetings.
2. **R7-B-001 (Peer loop):** Add one-tap "Challenge a peer" sharing on Debrief using the existing spoiler-free challenge flow.
3. **R7-B-003 (Daily pull):** Dock one 60-second acumen or missed-move flash on Path so sellers return between calls.
4. **R7-B-004 (One studio):** Bring lamplight and serif voices to Landing, Setup, and Skills so one studio owns every route.

### Kill a darling

Kill the always-open **Moves to sharpen** box on Debrief (`R7-B-005`). Because Move-by-move now opens any turn as a call moment, an expanded Moves-to-sharpen card below it prints the same miss and strong line twice. Defaulting Move-by-move open on the first miss cuts clutter and lifts portrait plates above the fold.

### Steelman against my top bet

Carrying missed gaps and cooled posture into Meeting 2 (`R7-B-002`) risks compounding early failure into a death spiral where a learner who stumbled on Pillar 1 feels permanently punished and quits. If opening tension reads as unfair rather than earned, retention drops on the exact second meeting we want learners to start.

### What the other two will miss

- **Grok (A):** Internal state bugs—Deal Book dropping unprobed gaps, mobile posture spoilers at `t=0ms`, and hardcoded Pillar 4 redlines.
- **Claude (C):** How abruptly art direction stops outside the room and how jarring Debrief's duplicate quotes feel.

### Core surface verdicts

- **Landing (`/`):** Rudimentary cool-grey hero card whose feedback contradicts starting posture and jumps CTA 74px; add lamplight and fix shift.
- **Path (`/path`):** Rudimentary Pillar 4 teal leaking onto Pillar 1, raw `0` forecast, and clipped Deal Arc titles; fix labels and colour discipline.
- **Room (`/room/[tier]/[mode]`):** Rudimentary edge bugs—drifting names, eight red miss surfaces, post-meeting coach chatter, stripped phone seats; lock cast parity and end-of-meeting coherence.
- **Debrief (`/room/[tier]/[mode]#debrief`):** Rudimentary duplicate quote and miss panels; kill redundant cards and add one-tap peer challenge.

```json
{
  "reviewer": "B",
  "round": 7,
  "site": "https://dealmaster.tech",
  "date": "2026-12-13",
  "scorecard": [
    { "surface": "/", "dimension": "D2", "score": 3, "why": "Hero room responds fast to clicks and keys, but expanding feedback jumps the CTA down 74px.", "benchmark": "Linear: inline state changes never shift adjacent actions" },
    { "surface": "/", "dimension": "D3", "score": 3.5, "why": "Clear three-part structure, though the hero room repeats posture text that contradicts the selected move feedback.", "benchmark": "Stripe: crisp hierarchy with zero conflicting status text" },
    { "surface": "/", "dimension": "D4", "score": 3.5, "why": "Playable CISO veto immediately proves the mechanic, yet weak-move feedback says she goes Guarded when already Guarded.", "benchmark": "Brilliant: first interactive problem rewards careful reading" },
    { "surface": "/", "dimension": "D5", "score": 3, "why": "Clean cool-grey cards clash visually with the warm Ink and lamplight studio language inside the deal room.", "benchmark": "Vercel: one unmistakable visual kit from landing into app" },
    { "surface": "/", "dimension": "D6", "score": 3.5, "why": "Four taps from landing to path; on phone, the primary CTA sits 130px below the fold.", "benchmark": "Duolingo: primary start action visible above the phone fold" },
    { "surface": "/", "dimension": "D7", "score": 4, "why": "Enterprise committee roles and real stack layers feel credible and grounded.", "benchmark": "Gong: enterprise credibility a VP Sales respects" },
    { "surface": "/", "dimension": "D8", "score": 3.5, "why": "Keyboard shortcuts work on hero moves, though phone header brand wraps tightly onto two lines.", "benchmark": "GOV.UK: zero wrapping or clipped headers at 390px" },
    { "surface": "/", "dimension": "D9", "score": 3, "why": "Reads like a polished SaaS template rather than the lamplit executive room waiting inside.", "benchmark": "Linear: landing and product share one unmistakable craft" },
    { "surface": "/", "dimension": "D10", "score": 3, "why": "Interactive veto hooks curiosity, but static grey cards hide the atmosphere and voices of the real room.", "benchmark": "Disco Elysium: the first screen sets the room's temperature" },

    { "surface": "/path", "dimension": "D2", "score": 3.5, "why": "Progress beat and lit node feel crisp, though the dashed route breaks beneath the active step.", "benchmark": "Duolingo: continuous visual path from completed to next node" },
    { "surface": "/path", "dimension": "D3", "score": 3, "why": "Three-column rails organize well, yet every left-rail Deal Arc subtitle clips with ellipses at 1440px.", "benchmark": "Linear: sidebar navigation labels fit cleanly without truncation" },
    { "surface": "/path", "dimension": "D4", "score": 3.5, "why": "Clear four-pillar ladder, but daily acumen reps stay buried inside Skills with no pull on Path.", "benchmark": "Duolingo: next habit sits right beside the main trail" },
    { "surface": "/path", "dimension": "D5", "score": 2.5, "why": "Pillar 4 teal leaks onto Pillar 1 headers, bars, and labels, breaking colour-job discipline.", "benchmark": "Stripe: colour jobs never collide across sections" },
    { "surface": "/path", "dimension": "D6", "score": 3.5, "why": "Current node is unmistakable on desktop; on phone it clips behind the bottom navigation bar.", "benchmark": "Things 3: next action always clears sticky chrome" },
    { "surface": "/path", "dimension": "D7", "score": 2.5, "why": "Right-rail Brief card prints an unlabelled raw digit 0 instead of the forecast stage name.", "benchmark": "Gong: forecast category always reads in executive language" },
    { "surface": "/path", "dimension": "D8", "score": 3.5, "why": "Good landmark structure, though mobile path header truncates the company-industry switcher early.", "benchmark": "Stripe: responsive headers keep full context legible" },
    { "surface": "/path", "dimension": "D9", "score": 3, "why": "Lit node adds warmth, yet truncated rail text, raw digit 0, and missing veto portrait break finish.", "benchmark": "Linear: every rail detail aligned and verified" },
    { "surface": "/path", "dimension": "D10", "score": 3, "why": "Path feels like a tidy syllabus rather than an active deal with between-calls urgency.", "benchmark": "Football Manager: home hub pulses with next-match stakes" },

    { "surface": "/room/[tier]/[mode]", "dimension": "D2", "score": 3.5, "why": "Beat choreography works well on desktop, but header signals and quote dock spoil results before state settles.", "benchmark": "Ace Attorney: reaction beats hold suspense until reveal" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D3", "score": 3.5, "why": "Warm tabletop and evidence slips focus attention; on phone, top-right signal pill overlaps the progress label.", "benchmark": "Superhuman: zero colliding chrome at any width" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D4", "score": 3.5, "why": "Authored hears lines teach fast, though Pillar 4 redlines hardcode one generic clause on every path.", "benchmark": "Brilliant: every domain problem reflects its exact scenario" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D5", "score": 4, "why": "Ink and lamplight art direction elevates the desktop room into a distinctive, cohesive stage.", "benchmark": "Things 3: restrained surfaces where content leads" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D6", "score": 3.5, "why": "Keyboard play is effortless; mobile brief clips the Enter button below the fold and hides buyer faces.", "benchmark": "Superhuman: keyboard and touch flows hold equal polish" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D7", "score": 2.5, "why": "Buyer names drift between brief, room, and phone, pairing female names with male portraits on Agentic Harness.", "benchmark": "Papers Please: character identity stays locked end to end" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D8", "score": 3.5, "why": "Reduced motion and screen-reader announcements are wired; mobile brief still shows desktop Enter-key hint.", "benchmark": "GOV.UK: input hints match the active device" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D9", "score": 3.5, "why": "Desktop wood, lamp, and portraits shine, yet eight simultaneous red miss indicators overwhelm the restraint.", "benchmark": "Linear: error emphasis stays surgical, never noisy" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D10", "score": 3.5, "why": "Thinking dots, listener cues, and voices bring life, but coach and listeners break on walkout and phone.", "benchmark": "Disco Elysium: every voice and reaction honours the moment" },

    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D2", "score": 3.5, "why": "Clickable move timeline is responsive, yet overlaps conceptually with the expanded sharpen list right below.", "benchmark": "Gong: one call timeline drives moment inspection" },
    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D3", "score": 2.5, "why": "Severe duplication: both right-rail cards quote identical lines, and both left-column panels show the same miss.", "benchmark": "Stripe: say every fact once in one canonical home" },
    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D4", "score": 4, "why": "Copyable Monday follow-up and call moments translate meeting outcomes directly into field habits.", "benchmark": "Granola: post-call notes ready to send immediately" },
    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D5", "score": 4, "why": "Portrait plates in warm, even, or cool light feel bespoke and editorial.", "benchmark": "Apple Fitness+: post-session summary looks screenshot-worthy" },
    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D6", "score": 3.5, "why": "Clear Continue path to next meeting, though next-meeting copy names CISO when Banking veto is Model Risk.", "benchmark": "Duolingo: next step reflects exact account continuity" },
    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D7", "score": 3.5, "why": "Derived trust labels and verified-only quotes stay honest.", "benchmark": "Gong: evidence strictly tied to buyer verbatim" },
    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D8", "score": 3.5, "why": "Timeline pills are keyboard-accessible; right-rail follow-up header wraps awkwardly mid-word on laptop.", "benchmark": "Stripe: clean label wrapping with generous touch targets" },
    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D9", "score": 3, "why": "Strong visual plates undermined by duplicated panels and cramped sidebar clipping below 900px.", "benchmark": "Linear: crisp single-pass post-mortem layout" },
    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D10", "score": 3, "why": "Ends strong with buyer plates and Monday email, but offers zero way to challenge a colleague.", "benchmark": "Wordle: one-tap spoiler-free share right at finish" }
  ],
  "findings": [
    {
      "id": "R7-B-001",
      "surface": "/room/[tier]/[mode]",
      "state": "debrief footer after finishing a drill",
      "viewport": "both",
      "persona": "P9",
      "dimension": "D10",
      "kind": "bet",
      "title": "Add one-tap peer challenge sharing directly on every debrief",
      "evidence": [
        { "type": "screenshot", "ref": "1440-room-1-drill-1-debrief.png" },
        { "type": "quote", "ref": "https://dealmaster.tech/challenge", "quote": "A colleague sent you a deal" }
      ],
      "current": "The platform already has a spoiler-free colleague challenge route, yet debrief offers no way to share a challenge URL after a strong run.",
      "proposed": "Add one quiet Challenge a peer share control in the debrief footer beside Practice again, copying the existing spoiler-free path URL with the sender's first-time count. Keeps one primary action.",
      "benchmark": "Wordle: one-tap spoiler-free share at the exact peak of completion",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "Sellers share hard rooms when they beat them. Surfacing peer challenge links at the exact peak of a pass turns solo drills into team-wide organic spread.",
        "synergy": "Connects the existing debrief completion state straight to the existing spoiler-free challenge route and URL encoder with zero server work.",
        "trial": "Add the quiet copy-URL action on every drill debrief footer and track click-to-challenge opens on live analytics.",
        "kill_metric": "Fewer than 5% of passed debriefs trigger a challenge copy within two weeks."
      },
      "code_ref": "src/lib/challenge.ts (challengeHref) is unused in src/components/room-session.tsx Debrief footer (~line 2057)",
      "confidence": "High"
    },
    {
      "id": "R7-B-002",
      "surface": "/room/[tier]/[mode]",
      "state": "pre-call brief and opening turn of meeting two after an earlier gap",
      "viewport": "both",
      "persona": "P8",
      "dimension": "D10",
      "kind": "bet",
      "title": "Carry unresolved deal gaps onto the next brief and seat",
      "evidence": [
        { "type": "screenshot", "ref": "1440-room-1-drill-1-brief.png" },
        { "type": "screenshot", "ref": "1440-brief-account.png" }
      ],
      "current": "Meeting two hides prior context inside a hover tooltip and swaps a buyer's role for Carried in, while open gaps stay passive in Brief.",
      "proposed": "Replace the Carried in role override with the buyer's real role plus one concise gap tag on the affected seat plate on the next brief, and start that seat cooled until resolved.",
      "benchmark": "Citizen Sleeper: unresolved clocks visibly alter the next scene's starting pressure",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "When a missed signal visibly cools the next meeting's buyer before you speak, every drill feels like one continuous enterprise deal instead of resettable levels.",
        "synergy": "Unifies existing cross-pillar Deal Debt, Deal Book open gaps, Pre-Call Brief seat plates, and room starting postures without adding any new panel.",
        "trial": "Wire unverified Pillar 1 gaps into Pillar 1 Drill 2 and Pillar 2 Brief seat plates and opening seat posture across all paths.",
        "kill_metric": "Same-day progression from Meeting 1 to Meeting 2 does not increase."
      },
      "code_ref": "src/lib/deal-debt.ts (deriveDealDebts), src/lib/follow-up.ts (dealBook), src/components/reveal/wide-table-stage.tsx:235",
      "confidence": "High"
    },
    {
      "id": "R7-B-003",
      "surface": "/path",
      "state": "desktop and mobile path home after first completed drill",
      "viewport": "both",
      "persona": "P9",
      "dimension": "D10",
      "kind": "bet",
      "title": "Surface one 60-second daily flash rep directly on Path",
      "evidence": [
        { "type": "screenshot", "ref": "1440-path.png" },
        { "type": "screenshot", "ref": "1440-skills.png" }
      ],
      "current": "Twenty-four commercial acumen cards and due missed-move reps stay buried inside the Skills tab, invisible to a seller opening Path between calls.",
      "proposed": "Add one compact due-rep launch row under the left-rail Deal Arc showing due misses or today's market flash, opening the existing reps flow in one tap. Replaces the redundant empty reps card on Skills.",
      "benchmark": "Duolingo: daily review pull sits directly on the primary home view",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "Sellers rarely browse a Skills tab between Zoom calls, but they will tap a 60-second market or missed-move flash sitting beside their active deal.",
        "synergy": "Connects existing spaced-retrieval due counts and 24 senior commercial acumen cards directly to the Path left rail.",
        "trial": "Move the due-rep trigger onto Path's left rail on all paths while keeping the Skills tab focused on mastery and forensics.",
        "kill_metric": "Daily reps start rate per returning learner stays below 15%."
      },
      "code_ref": "src/app/skills/page.tsx:148-175 (dailyRepsCard), src/lib/acumen.ts, src/lib/sharpen.ts (dueSharpen), src/app/path/page.tsx:99-143",
      "confidence": "High"
    },
    {
      "id": "R7-B-004",
      "surface": "/",
      "state": "front door hero room and connected journey screens",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D9",
      "kind": "bet",
      "title": "Extend Ink and lamplight into Landing, Setup, and Skills",
      "evidence": [
        { "type": "screenshot", "ref": "1440-landing.png" },
        { "type": "screenshot", "ref": "1440-skills.png" },
        { "type": "screenshot", "ref": "final_step_58.png" }
      ],
      "current": "Only the deal room wears warm lamplight, drawn ink, and serif voices; Landing and Setup read as cool-grey SaaS cards, and Skills uses a clashing parchment banner.",
      "proposed": "Give the Landing hero room the same warm lamp pool, serif speaker voice, and drawn table edge; replace the Skills parchment banner with warm paper and ink hairlines so every route shares one studio craft.",
      "benchmark": "Linear: landing hero and inner workspace share one unmistakable surface craft",
      "impact": 3,
      "effort": "M",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "bet": {
        "thesis": "First impressions decide whether an executive takes a simulator seriously. Showing the real lamplit room at the front door lifts perceived craft across the whole funnel.",
        "synergy": "Reuses the exact lamp, warm paper, table ink, and serif voice tokens already shipped in art direction Waves A to C.",
        "trial": "Apply warm lamplight and serif voice to the hero room card and unify the Skills header in one polish wave.",
        "kill_metric": "Landing-to-first-drill start rate and P7 design scores do not improve."
      },
      "code_ref": "src/components/home/hero-sandbox.tsx, src/app/start/page.tsx, src/app/skills/page.tsx:187 (vault-parchment-wash)",
      "confidence": "High"
    },
    {
      "id": "R7-B-005",
      "surface": "/room/[tier]/[mode]",
      "state": "debrief after clicking a missed turn in Move by move",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D3",
      "kind": "upgrade",
      "title": "Kill the always-open Moves to sharpen list on debrief",
      "evidence": [
        { "type": "screenshot", "ref": "1440-room-1-drill-1-debrief.png" },
        { "type": "metric", "ref": "1440-room-1-drill-1-debrief.png", "metric": { "name": "duplicate_miss_cards", "value": 2, "unit": "panels", "tool": "Chrome DevTools" } }
      ],
      "current": "Moves to sharpen stays expanded directly beneath the clickable Move by move timeline, rendering the exact same prompt, missed line, and strong line twice.",
      "proposed": "Remove the separate Moves to sharpen panel and open the Move by move call moment on the first missed move by default. Frees ~220px so portrait plates rise above the fold.",
      "benchmark": "Gong: one interactive timeline inspects every call moment without duplicating the transcript",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:1998 (CallMoment) and :2023,2184 (MovesToSharpen default open)",
      "confidence": "High"
    },
    {
      "id": "R7-B-006",
      "surface": "/room/[tier]/[mode]",
      "state": "final turn settled state and walkout state",
      "viewport": "both",
      "persona": "P8",
      "dimension": "D10",
      "kind": "fix",
      "title": "Backchannel coach says keep pushing after the meeting ends",
      "evidence": [
        { "type": "screenshot", "ref": "1440-room-1-drill-1-after-move.png" },
        { "type": "quote", "ref": "https://dealmaster.tech/room/1/drill-1", "quote": "Clean move on Economic buyer. Keep pushing for the buyer's own words." }
      ],
      "current": "On the final beat and on buyer walkouts, the backchannel coach still posts forward-looking advice like Keep pushing or Recover on the next turn.",
      "proposed": "Suppress next-turn coach nudges once the meeting is complete or a buyer walks out, replacing them with silence so the meeting climax owns the room.",
      "benchmark": "Football Manager: touchline shouts stop the instant the final whistle blows",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/lib/anti-quiz.ts:276-304 (deriveBackchannelThread ignores done and walkedOut); src/components/room-session.tsx:932-946",
      "confidence": "High"
    },
    {
      "id": "R7-B-007",
      "surface": "/room/[tier]/[mode]",
      "state": "walkout or final beat after a trap move",
      "viewport": "1440",
      "persona": "P8",
      "dimension": "D10",
      "kind": "fix",
      "title": "Silent seats emit casual cues during a buyer walkout",
      "evidence": [
        { "type": "screenshot", "ref": "p1d2/1440-walkout.png" }
      ],
      "current": "Listener reaction cues still trigger on silent seats when a buyer ends the meeting, even for seats whose posture has already turned away.",
      "proposed": "Disable routine listener cues when a walkout ends the meeting and filter out any seat whose posture is gone, letting the walkout silence land cleanly.",
      "benchmark": "Disco Elysium: ambient chatter freezes when a scene breaks abruptly",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:968-973 (listening never checks !view.walkedOut); src/lib/listeners.ts:83-99",
      "confidence": "High"
    },
    {
      "id": "R7-B-008",
      "surface": "/room/[tier]/[mode]",
      "state": "state beat after a weak or trap move",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Eight surfaces turn red simultaneously on a single weak miss",
      "evidence": [
        { "type": "screenshot", "ref": "1440-room-1-drill-1-after-move.png" },
        { "type": "metric", "ref": "1440-room-1-drill-1-after-move.png", "metric": { "name": "simultaneous_red_surfaces", "value": 8, "unit": "elements", "tool": "Chrome DevTools" } }
      ],
      "current": "On one weak miss, the HUD border, all four seat dots, the table rim dot, the speaker pointer, the verdict pill, and the floor delta all turn red together.",
      "proposed": "Keep leak red strictly on the verdict pill, the floor delta chip, and the addressed speaker's posture dot; leave unaffected seats, the table pointer, and the rim dot neutral ink.",
      "benchmark": "Linear: error state highlights the exact fault without tinting the whole canvas",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/reveal/wide-table-stage.tsx:210-211,290,476-477; src/components/reveal/deal-telemetry-ribbon.tsx",
      "confidence": "High"
    },
    {
      "id": "R7-B-009",
      "surface": "/room/[tier]/[mode]",
      "state": "final turn settled state before debrief",
      "viewport": "both",
      "persona": "P8",
      "dimension": "D10",
      "kind": "fix",
      "title": "Final turn reads as a drill report instead of a meeting ending",
      "evidence": [
        { "type": "screenshot", "ref": "1440-room-1-drill-1-after-move.png" },
        { "type": "quote", "ref": "https://dealmaster.tech/room/1/drill-1", "quote": "DRILL COMPLETE · 2/2 signals · 96% floor · Forecast: Pipeline" }
      ],
      "current": "The last beat shows a three-line stat block labelled Drill complete alongside Next step · 7 of 7 and static Forecast: Pipeline.",
      "proposed": "Change the top bar caption to Meeting wrapped, replace Drill complete with Meeting closed or Walkout, and show Forecast only when the stage actually moved—otherwise show the locked signal count.",
      "benchmark": "Papers Please: end of shift closes the scene in-world before the ledger",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:1050,1466-1488 (completion block)",
      "confidence": "High"
    },
    {
      "id": "R7-B-010",
      "surface": "/room/[tier]/[mode]",
      "state": "Agentic Harness Banking brief, room, hears box, and mobile strip",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D7",
      "kind": "fix",
      "title": "Authored buyers change names and gender across brief, room, and phone",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_58.png" },
        { "type": "metric", "ref": "final_step_58.png", "metric": { "name": "cast_gender_mismatches_agentic_harness", "value": 10, "unit": "seat_pillars", "tool": "Chrome DevTools" } }
      ],
      "current": "On Agentic Harness Banking, brief names buyers Devon and Darius, the room renames them Priya Shah and Helen Brandt with male portraits, and phone and hears revert to Devon.",
      "proposed": "Always render the authored buyer's name on brief, phone strip, and hears layer; filter portrait selection by expected gender when an authored name is absent from the portrait list, and exclude buyer faces from the seller pod.",
      "benchmark": "Disco Elysium: every speaker keeps one face, voice, and name everywhere",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/lib/role-archetypes.ts:164-179; src/components/reveal/table-strip.tsx:85; src/components/reveal/presences.tsx:60,113; src/components/room-session.tsx:986",
      "confidence": "High"
    },
    {
      "id": "R7-B-011",
      "surface": "/room/[tier]/[mode]",
      "state": "live turn on 390px phone viewport",
      "viewport": "390",
      "persona": "P2",
      "dimension": "D10",
      "kind": "fix",
      "title": "Phone room strips live seat cues, spoils posture, and clips progress",
      "evidence": [
        { "type": "screenshot", "ref": "390-room-1-drill-1-live.png" },
        { "type": "screenshot", "ref": "390-room-1-drill-1-after-move.png" }
      ],
      "current": "At 390px, the signal pill overlaps the progress label, the seat strip drops thinking dots, listener cues, and posture words, and rings update before the state beat.",
      "proposed": "Bind the mobile seat strip to the settled reveal state, render thinking dots and listener cues beneath active faces, and shorten the mobile progress caption to phase-only so the signal pill clears it.",
      "benchmark": "Superhuman mobile: full interaction fidelity without cramped header collisions",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:1050,1070-1077 (passes state={view} instead of shownRoom); src/components/reveal/presences.tsx:33-132",
      "confidence": "High"
    },
    {
      "id": "R7-B-012",
      "surface": "/room/[tier]/[mode]",
      "state": "debrief right rail after verifying signals",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Debrief sidebar quotes every verified buyer line twice back to back",
      "evidence": [
        { "type": "screenshot", "ref": "1440-room-1-drill-1-debrief.png" }
      ],
      "current": "Your follow-up and Buyer proof sit directly together in the debrief sidebar, repeating identical verbatim buyer quotes twice while Your follow-up wraps awkwardly onto two lines.",
      "proposed": "Merge Buyer proof into the Monday Follow-up card so each verified buyer quote appears once with its signal check and Copy for Monday action, and keep the heading on one crisp line.",
      "benchmark": "Stripe: every evidence artifact has one canonical home per screen",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:2121-2171,2470-2502 (FollowUpCard stacked above Buyer proof)",
      "confidence": "High"
    },
    {
      "id": "R7-B-013",
      "surface": "/path",
      "state": "right-rail Brief card after verifying at least one signal",
      "viewport": "1440",
      "persona": "P4",
      "dimension": "D7",
      "kind": "fix",
      "title": "Path Brief card displays a raw digit 0 instead of forecast stage",
      "evidence": [
        { "type": "screenshot", "ref": "1440-path.png" },
        { "type": "quote", "ref": "https://dealmaster.tech/path", "quote": "0  2/22 signals" }
      ],
      "current": "Once any signal verifies, the Path Brief card prints an unlabelled green digit 0 above the signals progress bar instead of the forecast category name.",
      "proposed": "Render the forecast category label (Pipeline, Best case, Commit, Closed won) instead of the numeric stage index.",
      "benchmark": "Gong: forecast stage always renders in clear revenue terminology",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/brief/brief-card.tsx:46 renders {forecast.stage} (0|1|2|3) instead of {forecast.label}",
      "confidence": "High"
    },
    {
      "id": "R7-B-014",
      "surface": "/brief",
      "state": "Call notes Deal Book after finishing a drill with an unprobed signal",
      "viewport": "both",
      "persona": "P3",
      "dimension": "D4",
      "kind": "fix",
      "title": "Deal Book call notes silently drop completely missed target signals",
      "evidence": [
        { "type": "screenshot", "ref": "1440-brief-account.png" },
        { "type": "screenshot", "ref": "1440-room-1-drill-1-debrief.png" }
      ],
      "current": "Debrief lists every unverified target signal as an open gap, but Brief Call notes only includes signals that reached partial progress, silently hiding signals the seller missed altogether.",
      "proposed": "Build each Deal Book entry from the drill's actual target signals so unprobed gaps stay visible in Call notes until a later session verifies them.",
      "benchmark": "Granola: call notes preserve open action items alongside confirmed facts",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/lib/follow-up.ts:87 filters bindings by bars >= 3 instead of drill targetSignals",
      "confidence": "High"
    },
    {
      "id": "R7-B-015",
      "surface": "/skills",
      "state": "Deal equity chart and six-axis diagnostic after one session",
      "viewport": "1440",
      "persona": "P6",
      "dimension": "D7",
      "kind": "fix",
      "title": "Skills forensics contradicts room floor and flags unplayed axes as leaks",
      "evidence": [
        { "type": "screenshot", "ref": "1440-skills.png" },
        { "type": "quote", "ref": "https://dealmaster.tech/skills", "quote": "Score 86% · 2 verified · 100% ACV" }
      ],
      "current": "The Deal equity chart shows 100% ACV protected for a drill that ended at 96% floor, and the six-axis diagnostic flags unplayed 0% axes in red as Primary leak.",
      "proposed": "Plot each session's actual closing floor percentage on the equity curve, and exclude axes with zero practiced sessions from the Primary leak callout.",
      "benchmark": "Stripe analytics: metrics match source-of-truth ledgers and distinguish zero-data from failure",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/lib/forensics.ts:119-120 (buildDealCurve ignores session floor loss); computeSixAxis selects 0% unplayed axis as primaryLeak",
      "confidence": "High"
    },
    {
      "id": "R7-B-016",
      "surface": "/room/[tier]/[mode]",
      "state": "Pillar four paper-process redline turn",
      "viewport": "both",
      "persona": "P8",
      "dimension": "D4",
      "kind": "fix",
      "title": "Pillar four contract redline shows one hardcoded clause on every path",
      "evidence": [
        { "type": "quote", "ref": "https://dealmaster.tech/room/4/drill-1", "quote": "§ 9.2 Data & Liability — zero inference data" }
      ],
      "current": "Every Pillar 4 paper-process beat displays the exact same hardcoded inference-data redline clause, even on paths whose deal is about compute capacity, data pipelines, or vertical workflows.",
      "proposed": "Retire the hardcoded clause card just like the retired ops board, or render a clause only when authored by that path's curriculum.",
      "benchmark": "Papers Please: every document reflects the exact case on the desk",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/reveal/tactile-beats.tsx:70-78 (hardcoded § 9.2 clause in RedlineClauseBeat)",
      "confidence": "High"
    },
    {
      "id": "R7-B-017",
      "surface": "/room/[tier]/[mode]",
      "state": "live buyer dialogue with sound enabled",
      "viewport": "both",
      "persona": "P2",
      "dimension": "D2",
      "kind": "upgrade",
      "title": "Spoken buyer lines use one default voice across every gender and role",
      "evidence": [
        { "type": "screenshot", "ref": "1440-room-1-drill-1-live.png" }
      ],
      "current": "When sound is on outside the one recorded path, every buyer speaks through the browser's single default voice with tiny pitch tweaks, so male and female buyers sound identical.",
      "proposed": "Select distinct available system voices matched to each buyer's cast gender and seat index before falling back to pitch offsets, so committee members sound like different people.",
      "benchmark": "Oxenfree: distinct vocal timber immediately separates speakers without reading names",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/lib/audio-director.ts:90-99 sets pitch/rate only and never assigns utter.voice from speechSynthesis.getVoices()",
      "confidence": "High"
    },
    {
      "id": "R7-B-018",
      "surface": "/path",
      "state": "Pillar one active card and route connector",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "fix",
      "title": "Pillar four teal leaks onto Pillar one and breaks the dashed route",
      "evidence": [
        { "type": "screenshot", "ref": "1440-path.png" }
      ],
      "current": "Pillar 1's left header border, step bar, Up next label, and Deal Arc count all use Pillar 4's teal colour, and the dashed ink route disappears below the lit step.",
      "proposed": "Use profit green for completed progress, ink for the active label, and each pillar's own identity colour only on its pillar mark; keep the dashed route continuous beneath the lit step.",
      "benchmark": "Linear: semantic colour jobs stay strict and structural lines never break mid-list",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/app/path/page.tsx:134,187,200,275,334 (hardcoded scale-ink and !isCurrent route gap); src/app/brief/page.tsx:218",
      "confidence": "High"
    },
    {
      "id": "R7-B-019",
      "surface": "/",
      "state": "hero room after tapping Move 1 on desktop and initial paint on 390px phone",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Hero room reaction contradicts starting posture and jumps the CTA 74px",
      "evidence": [
        { "type": "screenshot", "ref": "1440-landing.png" },
        { "type": "screenshot", "ref": "390-landing.png" },
        { "type": "metric", "ref": "1440-landing.png", "metric": { "name": "cta_vertical_shift_on_click", "value": 74.3, "unit": "px", "tool": "Chrome DevTools" } }
      ],
      "current": "Move 1 says Katrin goes Guarded when she started Guarded and shifts the CTA down 74px; on 390px, the header wraps onto two lines and pushes the CTA below fold.",
      "proposed": "Anchor the left hero column to top alignment so expanding feedback never moves the CTA, say Katrin stays Guarded on a miss, keep the mobile header single-line, and pull Start a live deal above 844px.",
      "benchmark": "Stripe: interactive hero demos maintain zero layout shift and clean mobile fold",
      "impact": 3,
      "effort": "S",
      "scope": "this surface",
      "guardrail": "clear",
      "code_ref": "src/app/page.tsx:75-98 (lg:self-end / lg:self-start vertical centering shift); src/components/home/hero-script.ts",
      "confidence": "High"
    },
    {
      "id": "R7-B-020",
      "surface": "/room/[tier]/[mode]",
      "state": "pre-call brief on 390px phone viewport",
      "viewport": "390",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Mobile pre-call brief hides faces, shows Enter hint, and clips CTA",
      "evidence": [
        { "type": "screenshot", "ref": "390-room-1-drill-1-brief.png" },
        { "type": "metric", "ref": "390-room-1-drill-1-brief.png", "metric": { "name": "cta_bottom_overflow_390x844", "value": 12.4, "unit": "px", "tool": "Chrome DevTools" } }
      ],
      "current": "At 390×844, the pre-call brief hides the buyer portraits completely, displays Press Enter to start on touch devices, and clips Enter the room 12px past the fold.",
      "proposed": "Show a compact horizontal avatar row of key buyers on phone, remove the keyboard Enter hint below laptop width, and tighten vertical padding so Enter the room clears 844px cleanly.",
      "benchmark": "Apple: mobile entry briefs keep faces visible and the primary button inside the fold",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/reveal/table-strip.tsx:41 (hidden lg:block); src/components/room-session.tsx:787-803",
      "confidence": "High"
    },
    {
      "id": "R7-B-021",
      "surface": "/path",
      "state": "left-rail Deal Arc and right-rail Brief card at 1440px",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Left-rail Deal Arc truncates all four pillar titles at 1440px",
      "evidence": [
        { "type": "screenshot", "ref": "1440-path.png" }
      ],
      "current": "All four Deal Arc rows clip with ellipses at 1440px inside the 240px rail, and the Brief card drops the veto holder to a grey silhouette.",
      "proposed": "Display each pillar's short role title in the Deal Arc rail so every row reads cleanly without ellipses, and resolve the Brief card veto portrait through the same room seat seed as Brief.",
      "benchmark": "Linear: 240px sidebar navigation items never clip mid-word",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/app/path/page.tsx:112,127 (uses long stage sentence in 240px rail); src/components/brief/brief-card.tsx:58",
      "confidence": "High"
    },
    {
      "id": "R7-B-022",
      "surface": "/start",
      "state": "steps one, two, and three of onboarding",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D9",
      "kind": "upgrade",
      "title": "Setup progress bar lags on step two and step three mimics selection",
      "evidence": [
        { "type": "screenshot", "ref": "1440-start-step-1.png" },
        { "type": "screenshot", "ref": "1440-start-step-2.png" }
      ],
      "current": "Step 2 stays stuck at 1/3 before jumping to 3/3, step 1 leaves an orphan row, and step 3 outlines Banking while its radio stays unchecked.",
      "proposed": "Advance the three-step bar cleanly on every step, remove default focus outlines that mimic selection on step 3 until tapped, and balance the five-category grid cleanly.",
      "benchmark": "Superhuman onboarding: unambiguous selection states and exact step progression",
      "impact": 2,
      "effort": "S",
      "scope": "this surface",
      "guardrail": "clear",
      "code_ref": "src/app/start/page.tsx:98,130,260",
      "confidence": "Medium"
    },
    {
      "id": "R7-B-023",
      "surface": "/room/[tier]/[mode]",
      "state": "commit and thinking beats before buyer reply lands",
      "viewport": "both",
      "persona": "P2",
      "dimension": "D2",
      "kind": "fix",
      "title": "Header signal counter and quote dock update before the reply settles",
      "evidence": [
        { "type": "screenshot", "ref": "1440-room-1-drill-1-after-move.png" }
      ],
      "current": "Immediately on commit, the header signal bindings and quote dock receive the final post-move state while the tabletop is still playing the buyer's thinking beat.",
      "proposed": "Pass the settled reveal bindings and turns to both the desktop and mobile signal trackers and the quote dock so every verification lands on the state beat together.",
      "benchmark": "Ace Attorney: HUD state changes never arrive ahead of the character's reply",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:1059,1086,1099 (passes view.sim.bindings and view.sim.turns instead of shownBindings and shownRoom.sim.turns)",
      "confidence": "High"
    }
  ],
  "not_tested": [
    { "item": "PageSpeed Insights mobile D1 scores on dealmaster.tech", "reason": "External live host is unreachable from the build container; Reviewer A owns live D1 measurements" },
    { "item": "200% browser zoom and full screen-reader pass on all 17 routes", "reason": "Focused on B1-B4 live play and code coherence across 1440x900 and 390x844" },
    { "item": "Pillar 3 and Pillar 4 full multi-meeting run to Final Review", "reason": "Inspected via code and preview mode rather than 12 consecutive live drill plays" }
  ]
}
```
