# Issue #655 — Tooltip hover regression evidence

**Date:** 2026-12-21
**Branch:** `v3/issue-655-tooltip-hover`
**Runtime code baseline:** `e04ca7a5e37ad38a34ec5cb21d51e1a8428446e5` (`bluent-v3`)
**Issue:** [#655 — Tooltip opens on click instead of hover](https://github.com/vrassouli/Bluent/issues/655)
**Shared regression fix:** [PR #733](https://github.com/vrassouli/Bluent/pull/733), delivered for [#656](https://github.com/vrassouli/Bluent/issues/656)

## Finding

The RTL Undo/Redo example on `/components/toolbars` uses the inherited Tooltip behavior from `BluentUiComponentBase`. The current contract is pointer enter + keyboard focus to show, pointer leave + blur to hide; click is not a Tooltip trigger. The pointer-entry ordering correction merged by PR #733 is already present in the `bluent-v3` baseline. No runtime source or public API change was needed for #655. This task adds a permanent source-contract regression test and reproducible browser coverage of the exact consumer scenario.

## Historical generic compatibility matrix (not #655 probe evidence)

The original generic compatibility matrix below is retained as historical evidence only (it did not execute this issue-specific probe). The dedicated `v3-issue-655-tooltip-hover.yml` workflow runs the Tooltip probe itself across all four browser/render-mode combinations and the focused source-contract test. Each issue-specific run executes 20 assertions and retains JSON, screenshots, runtime exceptions, network failures and the exact browser/render-mode URL.

| Browser | Render mode | Passed | Failed | Runtime errors | Network failures |
|---|---|---:|---:|---:|---:|
| Chrome | WebAssembly | 16 | 0 | 0 | 0 |
| Edge | WebAssembly | 16 | 0 | 0 | 0 |
| Chrome | Production InteractiveServer | 16 | 0 | 0 | 0 |
| Edge | Production InteractiveServer | 16 | 0 | 0 | 0 |
| **Total** | | **64** | **0** | **0** | **0** |

## Issue-specific hosted matrix

The dedicated workflow is `.github/workflows/v3-issue-655-tooltip-hover.yml`. It runs the following cells on every relevant PR update and via manual dispatch:

| Browser | Render mode | Assertions | Hosted result |
|---|---|---:|---|
| Chrome | WebAssembly | 20 | **20/20 passed** |
| Edge | WebAssembly | 20 | **20/20 passed** |
| Chrome | InteractiveServer (Production) | 20 | **20/20 passed** |
| Edge | InteractiveServer (Production) | 20 | **20/20 passed** |

The same workflow runs `TooltipSurfaceContractTests` separately. Exact PR run [#5](https://github.com/vrassouli/Bluent/actions/runs/50727314678) completed successfully for all four cells: **80/80 assertions**, zero browser runtime exceptions and zero unexpected network failures. Each cell uploaded its own JSON report and screenshots as a distinct artifact; the four hosted artifacts are available on the run page. The tested implementation/probe commit was `040a4a97a3e6e6073f0886a5f378d00df143c435`; the evidence-documentation update is a separate documentation-only change.

## Assertions per browser run

- RTL toolbar section computes to RTL.
- Undo and Redo tooltips start hidden, open on pointer hover without a click, expose `role="tooltip"`, and are connected to the trigger through `aria-describedby`.
- Both surfaces close after the pointer leaves the interaction area and the Tooltip-owned description token is removed.
- Keyboard focus opens the Tooltip; blur closes it.
- Escape dismisses the Tooltip without moving focus away from the trigger.
- The Tooltip-enabled `Cut` ToolbarButton is selected only when its DOM box is rendered and hit-testable inside the viewport; hidden Overflow duplicates are excluded. The probe observes the Tooltip opening on pointer hover before any click, dispatches CDP `mousePressed`/`mouseReleased` to that same visible control, and confirms the host `Cut clicked.` callback. It then verifies focus persistence after pointer leave and Tooltip dismissal on blur.
- No unhandled browser runtime errors or unexpected failed network requests occur.

## Retained files

- `Chrome-WebAssembly/BLUENT-TOOLTIP-655-Chrome-WebAssembly-2026-12-20.json`
- `Edge-WebAssembly/BLUENT-TOOLTIP-655-Edge-WebAssembly-2026-12-20.json`
- `Chrome-InteractiveServer/BLUENT-TOOLTIP-655-Chrome-InteractiveServer-2026-12-20.json`
- `Edge-InteractiveServer/BLUENT-TOOLTIP-655-Edge-InteractiveServer-2026-12-20.json`
- Supplemental macOS Chrome WebAssembly run: `local-macos/Chrome-WebAssembly/BLUENT-TOOLTIP-655-Chrome-WebAssembly-2026-12-20.json` (20/20 passed).
- `01-rtl-undo-hover.png` and `01-rtl-redo-hover.png` in each browser/mode folder.
- `scripts/quality/probe_v3_tooltip_hover_toolbar.mjs` — reusable CDP probe.
- `scripts/quality/run_v3_tooltip_hover_toolbar.ps1` — local build/production-host runner.

## Reproduction

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_tooltip_hover_toolbar.ps1 -Mode WebAssembly -Browser Chrome
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_tooltip_hover_toolbar.ps1 -Mode WebAssembly -Browser Edge
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_tooltip_hover_toolbar.ps1 -Mode InteractiveServer -Browser Chrome
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_tooltip_hover_toolbar.ps1 -Mode InteractiveServer -Browser Edge
```

## Quality gates

- Full Release solution build with warnings as errors: **0 warnings, 0 errors**.
- Exact-head Baseline Quality Gate [run #788](https://github.com/vrassouli/Bluent/actions/runs/50727314815): full Release solution build **0 warnings / 0 errors**, full solution tests **1,096/1,096 passed**, SSR accessibility smoke passed, and five aligned public packages validated (validation only; nothing published).
- Focused `TooltipSurfaceContractTests`: **10/10 passed**.
- Dedicated hosted issue-specific browser matrix [run #5](https://github.com/vrassouli/Bluent/actions/runs/50727314678): Chrome/Edge × WebAssembly/production InteractiveServer, **20/20 in each cell (80/80 total)**, zero runtime exceptions and zero unexpected network failures.
- Corrected supplemental browser probe on macOS Chrome/WebAssembly: **20/20 passed**, including a validated real pointer click on the Tooltip-enabled `Cut` control (not `HTMLElement.click()`).
- `Bluent.UI`, Demo Pages and Demo SSR Release builds: passed with warnings as errors.
- JavaScript bundle and Sass builds: passed.
- v3 docs contract, v3 Skill contract, local Markdown-link scan (675 files), public API inventory audit and `git diff --check`: passed.
## Scope and limitations

The source-contract test verifies that Tooltip show/hide events stay pointer/focus based and do not regress to click activation. The browser probes validate rendered DOM and interaction behavior in Chromium-based Chrome and Edge. The pointer-click check uses the visible Tooltip-enabled `Cut` command and real CDP mouse down/up events; it no longer treats a programmatic DOM click or a hidden Overflow copy as a physical click. They are not native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver certification, or pixel-diff design approval. No production Tooltip API, CSS, JS, or component code was changed by #655.
