# 2026-12-09 · Outside "Brand, Trophy & Motion" spec v2 (Gemini) + editorial awards set

Benney sent a revised spec focused on a `/skills` trophy cabinet, plus 10 ink-and-wash award images. This ledger follows `docs/qa/2026-12-08-motion-spec.md` (PR 209); items rejected there stay rejected.

## The images (reviewed by eye)

All 10 are on a pure white ground, and in the cast's pencil-and-wash world. They're much closer to the product than the older laurel badges in `public/awards/`. Each is under 35 KB. The cup was 1024px and is now 512px (48 KB to 13 KB). They live in `public/awards/editorial/`, behind `src/lib/awards.ts`, keyed by `ClusterId` and `FamilyId`.

## Verdicts

| Item | Verdict | Why |
| --- | --- | --- |
| Cup in the President's Club band | Adopt | It replaces a generic icon, and it reads as a sketch until you qualify. |
| Stack sculptures on the five-layer shelf | Adopt | Each layer gets its own trophy. They're a sketch when locked, half-inked in progress and full wash when won. On phones they're 64px so the shelf stays compact. |
| Family plates as 40px row icons | Adapt | The plate detail is lost at row size, so the rows keep their glyph ("symbols over codes"). The plate shows at 80px when a family opens, and it inks once every skill in that family is proven. |
| Family plate titles (Deal Inspector, Value Challenger...) | Skip | Those are pillar role titles, not skill families. Mapping one to the other would mislabel both. |
| Per-stack accent hexes (#6366F1...) | Skip | The vertical tokens already give each layer its dot. |
| Champagne gradients, `rounded-2xl`, `text-[13px]`, `min-h-[176px]` | Skip | These are off-token. The existing vault band and tokens cover them. |
| framer-motion, `watercolorBloom`, `SPRINGS` | Adapt | A state change fades over `dur.bar` with CSS filter and opacity, and tiles cascade. |
| Shimmer sweep on qualifying | Skip | It's decoration with no information. |
| Hero rewrite, DrillShell dimming, war-room drawer, whispers, autopsy waveform | Skip | Already ruled on in PR 209. |

## Found while building

The shelf mapped `compute_cloud`, but the id is `compute_infra`. Compute's trophy fell back to Agentic Harness and showed the wrong dot. It is now keyed by `ClusterId`.

## Gates

`tests/rubric/awards.test.ts` checks:
- one trophy per layer and one plate per family
- every file is present, square, at most 512px and at most 48 KB
- state classes are filter and opacity only
- every Skills image blends (`mix-blend-multiply`), goes through `publicAsset`, and is decorative (`alt=""`)

`design-system.test.ts` still bans hard-coded award paths on Skills and the old badges, and Skills art must come from `@/lib/awards`.
