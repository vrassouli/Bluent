# Stack #455 — delegated design/engineering review and evidence

**Date:** 2026-12-05
**Branch:** `v3/issue-455-stack` → `bluent-v3` (remote task branch deleted after merge)
**Issue:** [#455 — Stack Fluent redesign and full coverage](https://github.com/vrassouli/Bluent/issues/455)
**Merged PR:** [#595](https://github.com/vrassouli/Bluent/pull/595) → `bluent-v3` at `7c5c9af3e0f8509ff9df7fe2dd7308fd29620cd7`
**Decision:** ACCEPT for task-level v3 integration review under the user's instruction to perform all work necessary. This is delegated AI design/engineering acceptance, not an independent human/third-party signature.

## Design source and parity decision

Authoritative editable source: Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page **75 · Stack anatomy, layout contract & responsive behavior · #455 · AI APPROVED** (`f0396373-e533-80a1-8009-0cd3592b9655`). Three boards are labeled **DESIGN APPROVED · AI REVIEW**:

- Anatomy and API: `f0396373-e533-80a1-8009-0cd3685ee271`
- Spacing, themes, RTL and responsive behavior: `f0396373-e533-80a1-8009-0cd36a55499b`
- Public API inventory, density/size boundaries and acceptance matrix: `f0396373-e533-80a1-8009-0cd48a155ef4`

All three boards were exported and visually inspected after the final status edits. The implementation matches the accepted contract within scope: one generic flex root; Horizontal/Vertical; physical-axis alignment; additive nullable `HorizontalGap`/`VerticalGap` CSS values; opt-in Wrap; explicit Reverse distinct from host `dir`; explicit Overflow; no Stack-owned surface, size/density, loading/error/selected/disabled state or composite keyboard pattern; inherited Tooltip adds a tab stop only when configured and honors consumer `tabindex`.

## Local verification

- Focused Stack HtmlRenderer tests: **11/11 passed**. Coverage includes orientation and every alignment enum value on both axes, default behavior, Reverse/Fill/Wrap/Overflow, axis-specific CSS gaps, style merge precedence, class-driven gap compatibility, attribute forwarding, RTL not implying Reverse, culture-invariant CSS values, no default role/tab stop, and Tooltip/TooltipContent keyboard focus plus consumer override.
- Full Release solution build with warnings as errors: **0 warnings / 0 errors**.
- Full Release solution tests: **454/454 passed**.
- Sass build: repository-pinned npm dependencies installed with `npm ci`; `npm run build:scss` passed. Generated `components.css` and `bluent.ui.components.min.css` contain `.bui-stack`.
- Public compiled API inventory regenerated: Stack includes both additive `String` parameters; total inventoried parameters **817**.
- Python quality checks: Stack source/demo/docs contract, compiled API contract, docs contract, Skill contract and Markdown local-link scan passed. Markdown link scan checked **303 files**.
- Release publish: `Bluent.UI.Demo.SSR` and `Bluent.UI.Demo` completed successfully.

## Hosted exact-head CI

[PR #595](https://github.com/vrassouli/Bluent/pull/595) completed with all required GitHub Actions checks green. The first attempt had two unrelated browser-startup timeouts in the existing Button runtime and SelectField Chrome/Server probes; both failed jobs passed on rerun. The full Chrome/Edge Server/WebAssembly compatibility matrix, WebKit macOS InteractiveServer D2-D5, source/consumer compile, release build/test, token/API/docs/Skill/evidence gates all passed on the merged head.

## Published browser evidence

Production-published `Bluent.UI.Demo.SSR` was served from an isolated local port on MacBook3 and exercised in Chrome:

- `/compatibility/stacks-server`: the complete `/components/stacks` showcase hydrated in InteractiveServer; orientation, Reverse, Wrap and Overflow controls changed live component behavior.
- `/compatibility/stacks-wasm`: an InteractiveWebAssembly probe hydrated and changed Orientation, Reverse and Wrap live.
- At a **320px** viewport, the full InteractiveServer showcase had **zero visible elements outside the viewport** in the browser snapshot. The explicit RTL specimen rendered under `dir="rtl"`; its horizontal order followed the host direction while the separate Reverse specimen explicitly reversed order.
- The HTML response confirmed the tooltip-enabled playground root has `tabindex="0"`; non-tooltip Stack roots have no generated tabindex. Renderer tests also confirm a consumer-supplied tabindex is preserved.
- Browser console/network diagnostics were cleared and empty after successful final reloads and interaction checks. Three retained 320×900 PNG captures show the playground, RTL/reverse specimen and WebAssembly probe: [InteractiveServer playground](stack-showcase-320-playground.png), [RTL specimen](stack-showcase-320-rtl.png), [WebAssembly probe](stack-wasm-probe-320.png). The machine-readable summary is [stack-browser-report.json](stack-browser-report.json).

The dedicated Edge browser channel was unavailable on MacBook3, so Edge was not tested. Dark-theme and browser forced-colors emulation were not exercised in this browser session. Native OS contrast themes and spoken screen-reader sessions were not run. Browser screenshots were visually inspected as diagnostic captures; no retained PNG baseline or automated pixel-diff certification is claimed.

## Scope and migration

All changes are isolated to `bluent-v3`. Public 2.x source, docs, CSS, NuGet packages, stable branches and deployments are untouched. `HorizontalGap`/`VerticalGap` are additive; null values preserve consumer CSS gap rules. The root adds `bui-stack`, explicit normal `flex-row`, `display:flex`, `box-sizing:border-box` and `min-width:0`; exact generated-class selectors and min-content-dependent flex layouts should be reviewed. See canonical [Stack component record](../../../components/stack.md), [design/API contract](../../../design/STACK-DESIGN-AND-API-CONTRACT.md) and [migration impact M41](../../../design/MIGRATION-IMPACT-LEDGER.md).
