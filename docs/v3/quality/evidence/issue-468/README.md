# List (#468) — runtime QA evidence

**Date:** 2026-12-10
**Branch:** `v3/issue-468-list`
**Integration target:** `bluent-v3`
**Probe:** `scripts/quality/run_v3_list.ps1` + `scripts/quality/probe_v3_list.mjs`

## Browser matrix

The same shared `Lists` showcase is executed in Chrome and Edge, each against the actual Blazor WebAssembly host and a production-published InteractiveServer host. The server host uses `/compatibility/lists-server`, an explicit `@rendermode InteractiveServer` route that renders the exact shared `Lists` component and exposes a circuit-ready sentinel. This avoids treating static SSR prerender as interactive server evidence.

| Browser | Host | Route | Assertions | Console / network / exceptions |
| --- | --- | --- | ---: | --- |
| Chrome | WebAssembly | `/components/lists` | 20/20 | 0 |
| Chrome | Production InteractiveServer | `/compatibility/lists-server` | 20/20 | 0 |
| Edge | WebAssembly | `/components/lists` | 20/20 | 0 |
| Edge | Production InteractiveServer | `/compatibility/lists-server` | 20/20 | 0 |
| **Total** | **4 cells** | | **80/80** | **0** |

Per-cell JSON and PNG files are stored beside this report in `runtime/`.

## Coverage in every cell

- The live showcase renders all 10 List roots, with five named selection listboxes and four native list roots.
- Every listbox has the expected option count, accessible name, and exactly one roving Tab stop.
- Single-select ArrowDown moves focus, the roving Tab stop and selection, while keeping exactly one selected option.
- Multiple-select ArrowUp moves focus without modifying selection; Space toggles the focused option and preserves independent selections. There are no nested interactive descendants inside options.
- `SelectionMode.None` renders its action as a native button and the Blazor callback updates the visible demo counter.
- Navigation remains native `ul/li/a`, preserves external targets, and reports route-current state appropriate to the host URL.
- 320px and 390px viewports do not introduce horizontal page overflow.
- RTL direction inheritance, Light/Dark theme token presence, browser-emulated forced-colors, and reduced-motion transition suppression are checked.
- The Chromium accessibility tree contains listbox, option and list structures.
- No unexpected browser exception, console error, failed network request or HTTP error is observed.

## Evidence files

Each cell produces a JSON record and seven screenshots: desktop Light, 320px, 390px, desktop RTL, desktop Dark, forced-colors and reduced-motion.

| Cell | JSON | Screenshot prefix |
| --- | --- | --- |
| Chrome / WebAssembly | `runtime/chrome-webassembly.json` | `runtime/chrome-webassembly-*` |
| Chrome / production InteractiveServer | `runtime/chrome-server.json` | `runtime/chrome-server-*` |
| Edge / WebAssembly | `runtime/edge-webassembly.json` | `runtime/edge-webassembly-*` |
| Edge / production InteractiveServer | `runtime/edge-server.json` | `runtime/edge-server-*` |

## Evidence limitations

- The browser runner is headless and dispatches synthetic KeyboardEvents through the real DOM/Blazor event pipeline using CDP. This verifies handler/state behavior but does not claim physical keyboard hardware input.
- Forced-colors and reduced-motion are Chromium emulations. They do **not** substitute for native Windows 11 Contrast Themes.
- AX-tree output is diagnostic and does **not** establish spoken NVDA, Narrator or VoiceOver acceptance.
- No native Windows contrast-theme run or spoken screen-reader session was available in this Dev01 pass; these remain unverified, not passed.
- The Penpot Page 85 boards are editable but remain Draft / Review Required. No independent human design sign-off or pixel-diff certification is claimed.
- This is task-branch local runtime evidence. It does not represent hosted GitHub Actions, a merged release, stable 2.x behavior, or a published v3 package.
