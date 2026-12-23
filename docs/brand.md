# Brand: the Deal Master mark

Benney chose this mark on 2026-11-30, and every future change follows it.

**Quota.** Two ink bars (#0E1116), then a third that breaks out as an arrow in the action gradient. The gradient is the `.btn-lit` stops #E8590C, #D6336C, #7950F2 and #1098AD, running bottom to top. It reads as a deal master's number going up. Letter monograms and the cheque, nib and bag directions were explored and rejected.

## Rules

- **One source.** The geometry lives in `src/components/logo.tsx`. Render the mark only with `<Mark>`, never as a redrawn or pasted SVG.
- **Pixel alignment.** The mark uses a 64 grid, and every straight edge sits on a multiple of 4. Bars are 16 wide with gaps of 4, and the arrowhead overhangs its shaft by 4 on each side. Show it only at 16, 32, 48 or 64px (`h-4`, `h-8`, `h-12`, `h-16`) so every edge lands on a whole pixel. Headers use `h-8`.
- **Optical edge.** The first bar starts at x=0, so the mark's left edge is the content edge. In the app header the 44px home link uses `-ml-1.5` to put the bar on the 20px rail. In mastheads it sits on the rail directly.
- **Colour jobs hold.** The gradient on the mark is identity, not an action, and it never appears as a button. Never recolour the bars with pillar colours. On a dark browser theme the tab icon turns the ink bars white (`icon.svg` media query).
- **Lockup.** The mark sits left of "Deal Master" in Bricolage Grotesque ExtraBold, with the gap at a quarter of the mark's size. The tab title is "Deal Master: Own the room where AI gets bought" and inner pages use `Page · Deal Master`.
- **Files.** `node scripts/brand-assets.cjs` writes `src/app/icon.svg`, `favicon.ico` (16/32/48), `apple-icon.png` (180, mark at 128 = 2x the grid), `opengraph-image.jpg` (1200x630: the front door's headline and its four people) and `public/brand/mark.svg`. Re-run it after any change to the mark and commit the outputs.

`tests/rubric/brand.test.ts` checks the three bars, the 4-unit grid, the exact gradient and ink, that the shipped icons come from the same geometry, and that only `<Mark>` renders the mark, at aligned sizes.
