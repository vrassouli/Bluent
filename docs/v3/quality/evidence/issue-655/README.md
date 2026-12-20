# Issue #655 — Tooltip hover regression evidence

**Date:** 2026-12-20
**Branch:** `v3/issue-655-tooltip-hover`
**Runtime code baseline:** `e04ca7a5e37ad38a34ec5cb21d51e1a8428446e5` (`bluent-v3`)
**Issue:** [#655 — Tooltip opens on click instead of hover](https://github.com/vrassouli/Bluent/issues/655)
**Shared regression fix:** [PR #733](https://github.com/vrassouli/Bluent/pull/733), delivered for [#656](https://github.com/vrassouli/Bluent/issues/656)

## Finding

The RTL Undo/Redo example on `/components/toolbars` uses the inherited Tooltip behavior from `BluentUiComponentBase`. The current contract is pointer enter + keyboard focus to show, pointer leave + blur to hide; click is not a Tooltip trigger. The pointer-entry ordering correction merged by PR #733 is already present in the `bluent-v3` baseline. No runtime source or public API change was needed for #655. This task adds a permanent source-contract regression test and reproducible browser coverage of the exact consumer scenario.

## Browser matrix

Each run executes 16 assertions against the real `/components/toolbars` page (or its existing production `InteractiveServer` probe route). Every report contains the individual assertions, runtime exceptions, network failures and the exact browser/render-mode URL used.

| Browser | Render mode | Passed | Failed | Runtime errors | Network failures |
|---|---|---:|---:|---:|---:|
| Chrome | WebAssembly | 16 | 0 | 0 | 0 |
| Edge | WebAssembly | 16 | 0 | 0 | 0 |
| Chrome | Production InteractiveServer | 16 | 0 | 0 | 0 |
| Edge | Production InteractiveServer | 16 | 0 | 0 | 0 |
| **Total** | | **64** | **0** | **0** | **0** |

## Assertions per browser run

- RTL toolbar section computes to RTL.
- Undo and Redo tooltips start hidden, open on pointer hover without a click, expose `role="tooltip"`, and are connected to the trigger through `aria-describedby`.
- Both surfaces close after the pointer leaves the interaction area and the Tooltip-owned description token is removed.
- Keyboard focus opens the Tooltip; blur closes it.
- Escape dismisses the Tooltip without moving focus away from the trigger.
- A separate ToolbarButton click callback runs independently and does not activate a Tooltip.
- No unhandled browser runtime errors or unexpected failed network requests occur.

## Retained files

- `Chrome-WebAssembly/BLUENT-TOOLTIP-655-Chrome-WebAssembly-2026-12-20.json`
- `Edge-WebAssembly/BLUENT-TOOLTIP-655-Edge-WebAssembly-2026-12-20.json`
- `Chrome-InteractiveServer/BLUENT-TOOLTIP-655-Chrome-InteractiveServer-2026-12-20.json`
- `Edge-InteractiveServer/BLUENT-TOOLTIP-655-Edge-InteractiveServer-2026-12-20.json`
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
- Full Release solution test suite: **1,095/1,095 passed**, zero failures and zero skipped.
- Focused `TooltipSurfaceContractTests`: **10/10 passed**.
- `Bluent.UI`, Demo Pages and Demo SSR Release builds: passed with warnings as errors.
- JavaScript bundle and Sass builds: passed.
- v3 docs contract, v3 Skill contract, local Markdown-link scan (675 files), public API inventory audit and `git diff --check`: passed.
## Scope and limitations

The source-contract test verifies that Tooltip show/hide events stay pointer/focus based and do not regress to click activation. The browser probes validate rendered DOM and interaction behavior in Chromium-based Chrome and Edge. They are not native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver certification, or pixel-diff design approval. No production Tooltip API, CSS, JS, or component code was changed by #655.
