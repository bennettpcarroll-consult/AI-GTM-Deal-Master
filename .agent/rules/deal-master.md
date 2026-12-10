---
trigger: always_on
---

# Deal Master workspace rule

Before any change, read `AGENTS.md` (the single source of truth: hard rules, PR workflow, CI gates, docs index) and `HANDOFF.md` (recent work, open threads, do-not-rebuild list). If this rule and `AGENTS.md` ever disagree, `AGENTS.md` wins.

Never push to main, never merge without a green `verify` check, and never loosen a gate or raise a ratchet.
