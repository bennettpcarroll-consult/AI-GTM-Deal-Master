---
title: Unified desktop workspace shell and hub layouts
type: story
id: U2
status: built
baseline: 2feaf48
---

# U2: Unified desktop workspace shell and hub layouts

**As** a seller on a laptop or desktop **I want** `/path` and every hub screen (`Skills`, `Competition`, `Settings`, `Brief`, `Field signals`) to live in a real desktop workspace with a left navigation rail instead of a 560px vertical letterbox with a mobile bottom bar **so that** the transition from `/` and `/start` into `/path` and on into the Deal Room feels like one continuous product.

## Acceptance

- Given desktop (`lg`, 1024px and wider), when any `AppShell` screen renders, then it uses the `1440px` (`max-w-page`) frame (`data-layout="split"`) on the `bg-deep` outer canvas with a `240px` (`WIDTH.nav`) left navigation rail (`Brand mark`, path switcher, primary nav `Path / Skills / Competition / Settings`, and non-empty Streak / Forecast cards) and hides the mobile bottom tab bar (`lg:hidden`).
- Given mobile (`< lg`), when any `AppShell` screen renders, then it keeps the proven single-column top bar + fixed bottom tab bar with zero overflow.
- Given `/path` on desktop, then the active pillar and zig-zag trail sit inside a crisp `bg-paper` framed workspace card with the seat/brief context card cleanly anchored in the right column (`.path-grid`) and no duplicate "Start" button.
- Given `/skills`, `/competition`, `/settings`, `/brief`, and `/signals` on desktop, then each screen composes cleanly across the desktop workspace without a 560px vertical letterbox.
- Given `pnpm ci:local`, then `typecheck`, `curriculum:validate`, `test:rubric`, and `build` all pass.
