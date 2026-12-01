# Deal Master company logo pack

Usable logo assets for every company that appears in the Deal Master user journey (“Who do you sell for?”), replacing the generic first-letter `IconTile`.

## How the journey uses these

On `/start/` step 2, each company is a row with an `IconTile` beside the name. In the source that tile is:

- size `md`: **48×48px** (`h-12 w-12`)
- corner radius **16px** (`rounded-panel`)
- a soft layer tint behind a glyph (today: `player.name.slice(0, 1)`)

Drop the square icon into that tile. The PNGs in this pack already include **~10% even padding**, so they can be placed at 48×48 (`object-contain`) without crowding the rounded corners.

Company slugs are kebab-case forms of the app’s seat ids in `curriculum/competition.json` (`aws`, `azure`, `google-cloud`, `mulesoft`, …). `logos.ts` is keyed by the display name the app shows (`"Microsoft Azure"`, `"MuleSoft Agent Fabric"`, `"Factory AI"`, …) and also lists `appId`.

```tsx
import { logos } from './logos';

const logo = logos[player.name]; // or look up by logosById[player.id]
// <img src={logo.png[128]} alt="" width={48} height={48} />
// or the SVG: logo.iconSvg
```

Suggested CSS for the existing tile:

```css
.company-logo {
  width: 48px;
  height: 48px;
  object-fit: contain;
  border-radius: 16px;
}
```

The tinted `IconTile` background can stay. Prefer the transparent PNG/SVG icon, not a mark that already sits on a black or white square, unless you are using the `*-official-square.svg` variants (Harvey, Factory).

## What’s in the pack

| Path | What |
| --- | --- |
| `svg/<slug>.svg` | Square symbol / icon (or the official lockup if the company has no separate symbol) |
| `svg/<slug>-wordmark.svg` | Full wordmark or lockup, when one exists |
| `svg/<slug>-on-dark.svg` | Light/white symbol, only where the primary mark disappears on dark |
| `png/<slug>-64.png`, `-128.png`, `-256.png` | Square, transparent, centred, ~10% padding |
| `png/<slug>-on-dark-64.png` (and 128/256) | Dark-background variant, same treatment |
| `png/<slug>-wordmark-256.png` | Wordmark / lockup at 256px height-fit in a square (and 64/128) |
| `manifest.json` | Full inventory with source URLs and notes |
| `logos.ts` | TypeScript map ready to drop into the app |
| `contact-sheet.png` | Every icon on light and dark, grouped by category |

## Fallback

If a file is missing at runtime, keep the current generic `IconTile` with the company’s initial. Do not generate or approximate a mark. Companies flagged in the manifest (raster-only, no wordmark, Wikipedia host, etc.) should be swapped if a first-party SVG later becomes available.

## Colour and dark backgrounds

Primary marks are the official full-colour (or official black) versions, intended for light UI. Where that mark is black or very dark, an official white/light variant is provided as `*-on-dark`. Use it whenever the tile or background is dark. Do not recolour a mark yourself if a variant is not in this pack.

## Trademark

These marks are trademarks of their respective owners (Amazon, Microsoft, Google, NVIDIA, OpenAI, and the other companies listed). They are included solely for **nominative use** in Deal Master: to identify the company a learner sells for, in a product that teaches GTM against those companies’ real products.

This pack does not grant a licence to use the marks. Do not modify the artwork, do not lock marks up with Deal Master’s own logo in a way that implies partnership or endorsement, and do not use a mark as decorative ornament. Follow each company’s brand guidelines when you ship. If a company asks for a mark to be removed or replaced, replace it with the generic initial tile until you have an approved asset.

## App sizing recap

- Journey company row icon: **48×48px**, **16px** corner radius.
- Prefer `png/<slug>-128.png` (or the SVG) in that slot.
- Wordmarks are for headers, briefs and marketing, not the 48px slot.
