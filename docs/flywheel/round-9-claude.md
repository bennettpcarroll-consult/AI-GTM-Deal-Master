# Round 9, Reviewer C: Claude's sealed read

Written on 2026-12-13 before reading either model's return. Built from `main` at 7814dcd, using the screen pack in `flywheel-r9/screen-pack/` (OpenAI × Banking & FSI and Foundation Models, 1440 and 390) and Benney's four screenshots (Mistral × Insurance).

## Verdict

The meeting is now one thread: huddle, anchor, room, debrief. The deal around it is not. The player meets four separate "why" surfaces, and none of them points to the others:

1. **Path:** a pillar slogan ("Qualify before you pitch."), plus a "Brief" card with the veto and the rival.
2. **Brief › Account:** the situation, who can stop it and why, the first meeting's people.
3. **Brief › Pitch:** our narrative ("Turn the ChatGPT your staff already use into one governed contract.").
4. **Brief › Rivals:** what they'll hit you on, your pivot, the ask.

Then the huddle introduces a fifth: the anchor. The position (Pitch) never reaches the tactic (anchor). The veto's reason and the rival's pivot never reach the huddle. So the player has to switch tabs to assemble the story themselves. That is Benney's "strain between multiple tabs".

## The one-thread thesis

**One deal page, read top to bottom, in the order the player will need it:**

1. **Our position:** one sentence, the Pitch narrative.
2. **The next meeting:** its anchor, who's in it (veto marked), the rival in play with its one-line pivot, and what the last meeting left open.
3. **One action:** "Prep the meeting", which opens the huddle.
4. **The rest of the pillar**, folded.

The Brief stops being a destination and becomes the reference behind each line on that page, one tap away (a sheet, the same one the room opens with B). The huddle then voices the same lines (the RVP gives the position and the veto's reason, the SE gives the rival's pivot), so the player hears in the team's words what they just read. The debrief returns to the same page with the anchor answered and the next anchor written.

The thread is **Position (the deal) → Anchor (this meeting) → Move (the room) → Answer (the debrief) → the next anchor**.

## Bets ranked

1. **The deal page (one thread).** Path and Brief merge into one page: position, next meeting (anchor, faces, veto, rival pivot, what's open), one action, then the rest folded. The Brief becomes a sheet. *Kill metric:* the time from landing to "Prep the meeting" doesn't fall, or players open the Brief sheet more than they opened the tab.
2. **The huddle speaks the brief.** The RVP gives the position and the veto's reason, and the SE gives the rival's pivot and asks the one question. *Kill metric:* on the memory test, players still can't name the rival's angle after meeting 1.
3. **The anchor is the path node.** Every step on the path is named by its anchor, not its MEDDPICC topic, and answered nodes show their answer. *Kill metric:* the anchor can't be written for capstones and recaps without becoming generic.
4. **No market briefing step.** The layer lesson becomes one line of position. The first tap goes to the first huddle. *Kill metric:* first-meeting move accuracy drops for players new to the layer.

## Kill a darling

The **left rail**, Run telemetry plus Deal arc. It is the most "dashboard" thing on screen, and it duplicates both the header and the pillar cards. Removing it frees the column the position line needs.

## Steelman against my top bet

The Brief tab exists because an outside VP of sales said prep intel must be readable up front and in full (Dec 6, PR 198). Folding it into a sheet risks hiding depth that senior sellers want to study. The answer is that nothing is deleted, only reordered and made one tap away. That still has to be shown in play, not argued.

## What the other two will miss

- **Grok** will feel the tab switching but propose a new dashboard or onboarding tour. That adds a surface, and the job is to subtract.
- **Antigravity** will map the IA precisely but keep every tab and route "for depth", because removing a route looks risky in the code.

## Findings

```json
{
 "reviewer": "C",
 "round": 9,
 "site": "https://dealmaster.tech",
 "date": "2026-12-13",
 "scorecard": [
  {
   "surface": "/path",
   "dimension": "D2",
   "score": 2,
   "why": "Four separate why surfaces (path slogan, Account, Pitch, Rivals) plus the huddle anchor; none points to the others.",
   "benchmark": "Linear project page: goal, next milestone, one action"
  },
  {
   "surface": "/path",
   "dimension": "D3",
   "score": 2,
   "why": "The left rail, the Brief card and Account/Rivals tabs restate the same facts.",
   "benchmark": "Stripe: each fact lives once"
  },
  {
   "surface": "/room/[tier]/[mode]",
   "dimension": "D10",
   "score": 3,
   "why": "The huddle is the right scene but speaks scene-setting, not the brief the team would actually give.",
   "benchmark": "Mass Effect shuttle briefing"
  }
 ],
 "findings": [
  {
   "id": "R9-C-001",
   "surface": "/path",
   "state": "fresh path, first visit",
   "viewport": "both",
   "persona": "P2",
   "dimension": "D3",
   "kind": "fix",
   "title": "The left rail says the header and the pillar cards again",
   "evidence": [
    {
     "type": "screenshot",
     "ref": "journey/01_fresh_path_1440x900.png"
    },
    {
     "type": "screenshot",
     "ref": "benney/b1_path.png"
    }
   ],
   "current": "Run telemetry repeats the header (pipeline, streak, pressure) and Deal arc repeats the pillar cards with locks and counts.",
   "proposed": "Remove the left rail on every width. The forecast and streak stay in the header; pillar progress stays on the pillar cards.",
   "benchmark": "Linear: one list, no mirror of it in a sidebar",
   "impact": 3,
   "effort": "S",
   "scope": "every path",
   "guardrail": "clear",
   "code_ref": "src/app/path/page.tsx left column",
   "confidence": "High"
  },
  {
   "id": "R9-C-002",
   "surface": "/path",
   "state": "fresh path, below the pillars",
   "viewport": "both",
   "persona": "P8",
   "dimension": "D3",
   "kind": "fix",
   "title": "\"Add an industry\" is a second goal on the main screen",
   "evidence": [
    {
     "type": "screenshot",
     "ref": "benney/b1_path.png"
    }
   ],
   "current": "An \"Add an industry\" card sits on the path next to the current deal.",
   "proposed": "Remove it from the path (Benney's call, reverses PR 198). Switching or adding a path stays in the path switcher.",
   "benchmark": "Duolingo: one course on screen, switching lives in the flag menu",
   "impact": 2,
   "effort": "S",
   "scope": "every path",
   "guardrail": "clear",
   "confidence": "High"
  },
  {
   "id": "R9-C-003",
   "surface": "/path",
   "state": "fresh path, top of page",
   "viewport": "both",
   "persona": "P6",
   "dimension": "D2",
   "kind": "fix",
   "title": "Our position never shows where the player acts",
   "evidence": [
    {
     "type": "screenshot",
     "ref": "journey/01_fresh_brief_pitch_1440x900.png"
    },
    {
     "type": "screenshot",
     "ref": "journey/01_fresh_path_1440x900.png"
    }
   ],
   "current": "The Pitch narrative is the deal's thesis but sits two taps away under Brief, Pitch.",
   "proposed": "Make the Pitch narrative the first line of the path page, in serif, above the next meeting.",
   "benchmark": "Notion project page: the one-line goal sits above everything",
   "impact": 3,
   "effort": "S",
   "scope": "every path",
   "guardrail": "clear",
   "confidence": "High"
  },
  {
   "id": "R9-C-004",
   "surface": "/path",
   "state": "current step card",
   "viewport": "both",
   "persona": "P8",
   "dimension": "D2",
   "kind": "bet",
   "title": "The current step is a topic, not an intent",
   "evidence": [
    {
     "type": "screenshot",
     "ref": "journey/01_fresh_path_1440x900.png"
    },
    {
     "type": "screenshot",
     "ref": "journey/03_m1_huddle_1440x900.png"
    }
   ],
   "current": "\"Up next: Metrics and economic buyer\" is a MEDDPICC label; the anchor sentence only appears inside the huddle.",
   "proposed": "Name every path node by its anchor (anchorFor), and show the answer (anchorAnswer) on answered nodes, so path, huddle, title card, room and debrief say one sentence.",
   "benchmark": "Hades: the next chamber shows its reward before you enter",
   "impact": 3,
   "effort": "M",
   "scope": "every path",
   "guardrail": "clear",
   "bet": {
    "thesis": "If the path node is the anchor, the player reads the same intent on five surfaces and never translates a topic into a goal.",
    "synergy": "anchorFor and anchorAnswer already exist from Round 8; room.json huddle.signals has every phrase.",
    "trial": "Every path node in pillar 1 named by its anchor, answered nodes show the answer, all paths in one PR.",
    "kill_metric": "Capstones and recaps can only get a generic anchor."
   },
   "code_ref": "src/lib/anchor.ts",
   "confidence": "High"
  },
  {
   "id": "R9-C-005",
   "surface": "/room/[tier]/[mode]",
   "state": "huddle before meeting 1",
   "viewport": "both",
   "persona": "P8",
   "dimension": "D10",
   "kind": "bet",
   "title": "The huddle does not use the brief",
   "evidence": [
    {
     "type": "screenshot",
     "ref": "journey/03_m1_huddle_1440x900.png"
    },
    {
     "type": "screenshot",
     "ref": "journey/01_fresh_brief_rivals_1440x900.png"
    }
   ],
   "current": "The RVP speaks the scene and the SE asks for the play. The veto's reason and the rival's pivot live only in Brief tabs.",
   "proposed": "RVP line gives the position and why the veto seat can stop it; SE line gives the rival's pivot and asks the one question. Drop the separate Brief visit.",
   "benchmark": "Mass Effect: the squad briefs you in the shuttle, not in a codex",
   "impact": 3,
   "effort": "M",
   "scope": "every path",
   "guardrail": "clear",
   "bet": {
    "thesis": "Prep becomes one team conversation that carries the brief, so the player hears in the team's voice what they would otherwise hunt for in tabs.",
    "synergy": "dealBrief already holds the veto why and rival pivot; Huddle already renders RVP and SE lines.",
    "trial": "Huddle RVP and SE lines sourced from dealBrief on every path, one PR.",
    "kill_metric": "Players still cannot name the rival's angle after meeting 1."
   },
   "code_ref": "src/components/reveal/huddle.tsx",
   "confidence": "High"
  },
  {
   "id": "R9-C-006",
   "surface": "/path",
   "state": "Brief card on the path",
   "viewport": "both",
   "persona": "P2",
   "dimension": "D3",
   "kind": "fix",
   "title": "The Brief card on the path is a shortcut to a duplicate",
   "evidence": [
    {
     "type": "screenshot",
     "ref": "benney/b1_path.png"
    },
    {
     "type": "screenshot",
     "ref": "benney/b2_brief_account.png"
    }
   ],
   "current": "The card shows the veto and the rival, which Account and Rivals restate.",
   "proposed": "Once the deal page carries those lines in the next-meeting block, remove the card.",
   "benchmark": "Stripe dashboard: one place for each fact",
   "impact": 2,
   "effort": "S",
   "scope": "every path",
   "guardrail": "clear",
   "confidence": "High"
  },
  {
   "id": "R9-C-007",
   "surface": "/path",
   "state": "global nav",
   "viewport": "both",
   "persona": "P6",
   "dimension": "D6",
   "kind": "bet",
   "title": "The nav names four places, the job has two",
   "evidence": [
    {
     "type": "screenshot",
     "ref": "journey/01_fresh_path_1440x900.png"
    },
    {
     "type": "screenshot",
     "ref": "journey/01_fresh_brief_account_1440x900.png"
    }
   ],
   "current": "Path, Brief, Skills, Settings.",
   "proposed": "Deal and Skills. Settings goes under the profile; the Brief becomes a sheet behind the deal page (the same one the room opens with B).",
   "benchmark": "Superhuman: two places, everything else is a command",
   "impact": 3,
   "effort": "M",
   "scope": "every path",
   "guardrail": "clear",
   "bet": {
    "thesis": "One deal page read top to bottom: position, next meeting (anchor, faces, veto, rival pivot, what is open), one action, the rest folded. Brief becomes the reference behind each line.",
    "synergy": "The in-room Brief sheet already exists (B); the huddle and anchor exist; nothing is deleted, only reordered.",
    "trial": "Path and Brief merged on every path, /brief kept as a redirect to the sheet.",
    "kill_metric": "Time from landing to Prep the meeting does not fall, or Brief sheet opens exceed old tab opens."
   },
   "confidence": "High"
  },
  {
   "id": "R9-C-008",
   "surface": "/path",
   "state": "first step of a fresh path",
   "viewport": "both",
   "persona": "P3",
   "dimension": "D2",
   "kind": "bet",
   "title": "The market briefing is a layer lesson in front of the deal",
   "evidence": [
    {
     "type": "screenshot",
     "ref": "journey/02_first_step_1440x900.png"
    }
   ],
   "current": "Five cards (\"Where it sits\") run before the player meets the account.",
   "proposed": "Fold it into one line of the position block (\"You sell the model; the app and the agent sit on you\"). The first tap goes to the first huddle.",
   "benchmark": "Into the Breach: one line of setup, then the first turn",
   "impact": 2,
   "effort": "M",
   "scope": "every path",
   "guardrail": "clear",
   "bet": {
    "thesis": "The fastest way to understand the layer is to sell it; the deal should start in the first minute.",
    "synergy": "The position block and huddle already carry context; the layer line exists in curriculum.",
    "trial": "Market briefing step replaced by one position line on every path.",
    "kill_metric": "First-meeting move accuracy drops for players new to the layer."
   },
   "confidence": "Medium"
  },
  {
   "id": "R9-C-009",
   "surface": "/path",
   "state": "phone, fresh path",
   "viewport": "390",
   "persona": "P6",
   "dimension": "D9",
   "kind": "fix",
   "title": "On phone the veto lands before the action",
   "evidence": [
    {
     "type": "screenshot",
     "ref": "journey/01_fresh_path_390x844.png"
    }
   ],
   "current": "At 390 the Brief card sits above the pillar header, so the eye lands on the veto before the next step.",
   "proposed": "Order on every width: position, next meeting, action, rest.",
   "benchmark": "Apple Fitness: the ring you are closing, then the button",
   "impact": 2,
   "effort": "S",
   "scope": "every path",
   "guardrail": "clear",
   "confidence": "High"
  },
  {
   "id": "R9-C-010",
   "surface": "/room/[tier]/[mode]#debrief",
   "state": "debrief after meeting 1",
   "viewport": "both",
   "persona": "P8",
   "dimension": "D10",
   "kind": "fix",
   "title": "The debrief does not hand back to the deal",
   "evidence": [
    {
     "type": "screenshot",
     "ref": "journey/03_m1_debrief_1440x900.png"
    },
    {
     "type": "screenshot",
     "ref": "journey/04_after_m1_path_1440x900.png"
    }
   ],
   "current": "Continue returns to a path that only animates a node.",
   "proposed": "Land on the deal page with this anchor answered (tick or gap) and the next meeting's anchor already written.",
   "benchmark": "Football Manager: the match report flows into next week's team talk",
   "impact": 3,
   "effort": "M",
   "scope": "every path",
   "guardrail": "clear",
   "confidence": "High"
  },
  {
   "id": "R9-C-011",
   "surface": "/path",
   "state": "pillar header",
   "viewport": "both",
   "persona": "P2",
   "dimension": "D2",
   "kind": "fix",
   "title": "Three headlines stack above the action",
   "evidence": [
    {
     "type": "screenshot",
     "ref": "journey/01_fresh_path_1440x900.png"
    }
   ],
   "current": "\"Pillar 01\", \"Deal Inspector\", \"Qualify before you pitch.\" stack above the step.",
   "proposed": "Keep one: the role title as the plate. The slogan says what the position line now says.",
   "benchmark": "Apple HIG: one large title per screen",
   "impact": 2,
   "effort": "S",
   "scope": "every path",
   "guardrail": "clear",
   "confidence": "High"
  },
  {
   "id": "R9-C-012",
   "surface": "/skills",
   "state": "skills after meeting 1",
   "viewport": "both",
   "persona": "P4",
   "dimension": "D3",
   "kind": "fix",
   "title": "Daily reps are a second next action in a second tab",
   "evidence": [
    {
     "type": "screenshot",
     "ref": "journey/04_after_m1_skills_1440x900.png"
    }
   ],
   "current": "Skills holds the daily reps row, a second next step away from the deal.",
   "proposed": "A due rep sits under the next meeting on the deal page as one line; Skills stays the mastery hub.",
   "benchmark": "Duolingo: the practice nudge sits on the path, not in a menu",
   "impact": 2,
   "effort": "S",
   "scope": "every path",
   "guardrail": "clear",
   "confidence": "Medium"
  }
 ],
 "not_tested": [
  {
   "item": "Pillars 2 to 4 and the boss",
   "reason": "Journey pack covers pillar 1 meetings 1 and 2"
  },
  {
   "item": "Other verticals beyond Banking and Insurance",
   "reason": "Screen pack only"
  }
 ]
}
```
