# Issue #656 — Tooltip animation evidence

This folder retains the browser JSON reports and representative screenshots from the actual interactive hosts. Each report records its browser and render mode. Browser-emulated media preferences do not represent a native Windows Contrast Theme session or spoken screen-reader test.

## Acceptance matrix

| Browser | Render mode | Report | Result |
| --- | --- | --- | --- |
| Chrome | Interactive Server, Production publish | `Chrome-InteractiveServer/BLUENT-TOOLTIP-656-Chrome-InteractiveServer-2026-12-20.json` | **31/31 passed** |
| Chrome | WebAssembly | `Chrome-WebAssembly/BLUENT-TOOLTIP-656-Chrome-WebAssembly-2026-12-20.json` | **31/31 passed** |
| Edge | WebAssembly | `Edge-WebAssembly/BLUENT-TOOLTIP-656-Edge-WebAssembly-2026-12-20.json` | **31/31 passed** |
| Edge | Interactive Server, Production publish | `Edge-InteractiveServer/BLUENT-TOOLTIP-656-Edge-InteractiveServer-2026-12-20.json` | **31/31 passed** |

Each browser run checks all 12 placements, trigger/surface geometry, the first animation frames, `transform-origin`, transition property selection, tooltip role/description, pointer/focus show/hide, runtime exceptions and failed network requests. Across the four completed runs: **124 assertions passed, 0 failed, 0 runtime errors, 0 failed network requests**. All four report JSON files and four screenshots per run are retained here.

## Automated checks

| Check | Result |
| --- | --- |
| `npm run build --prefix src/Bluent.UI.Scripts` | Passed |
| `npm run build:scss --prefix src/Bluent.UI` | Passed (legacy Sass deprecation notices only) |
| Focused `TooltipSurfaceContractTests` | 9/9 passed |
| `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` | Passed, zero warnings/errors |
| `dotnet test Bluent.sln --configuration Release --no-build` | 1094 passed, 0 failed |
| `check_v3_docs_contract.py` and `check_v3_skill_contract.py` | Passed |
| `audit_v3_public_inventory.py --check` | Passed; public API inventory unchanged |
| `check_markdown_links.py` | Passed; 673 Markdown files scanned |
| `node --check scripts/quality/probe_v3_tooltip_animation.mjs` | Passed |
| `git diff --check` | Passed after final source and documentation cleanup |

## Evidence boundaries

- Chromium AX and DOM checks do not certify spoken NVDA, Narrator or VoiceOver output.
- Chromium-emulated `forced-colors` is not a native Windows Contrast Themes session.
- Screenshots are representative browser captures, not pixel-diff certification.
- Native physical touch/pen hardware was not certified by these desktop browser runs.
- The owned Penpot page/board is an editable AI-authored engineering proposal, not independent human design sign-off.
