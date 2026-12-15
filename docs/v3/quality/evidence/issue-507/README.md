# AccordionPanel #507 — evidence index

> **Status: implementation in progress · unreleased · branch `v3/issue-507-accordion-panel`.** This is the task evidence index. It is not a completion or designer-approval statement.

## Provenance

- Issue: https://github.com/vrassouli/Bluent/issues/507
- Branch base: `384a6c9936c4cab7d8a212ad7682d033e054b014` (`bluent-v3`)
- Penpot: [Bluent v3 Design System · AI-reviewed page 102](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=98b14eb3-7de9-80c9-8009-19c6e072fb57)
- Boards: anatomy/API `98b14eb3-7de9-80c9-8009-19c6e09cb03c`; state/theme/responsive `98b14eb3-7de9-80c9-8009-19c6e34cf8f5`; keyboard/accessibility/lifecycle `98b14eb3-7de9-80c9-8009-19c6e922895d`.

## Local evidence collected so far

- Focused HtmlRenderer/API tests: **17/17 passed**, including the CLR bool / `[Parameter]` / default-false reflection guard.
- `npm run build:scss --prefix src/Bluent.UI`: passed; upstream Sass/Bootstrap deprecation warnings remain.
- `Bluent.UI.Demo.Pages` Release build: **0 warnings / 0 errors**.
- Blazor WebAssembly demo Debug build: **0 warnings / 0 errors**.
- InteractiveServer demo Release build: **0 warnings / 0 errors**.

## Runtime evidence

The dedicated native Chromium DevTools Protocol probe is `scripts/quality/probe_v3_accordion_panel_browser.mjs`, driven by `scripts/quality/run_v3_accordion_panel_browser.ps1`. It adds assertions for:

- native disabled disclosure semantics for collapsed and expanded panels;
- pointer and focus exclusion of the disabled trigger;
- independent HeaderAction activation while its panel remains disabled/expanded;
- focus restoration after collapse removes a focused deferred child subtree;
- no focus theft when collapse is initiated by the separate HeaderAction.

Completed four native-browser runs, with all screenshots and JSON reports retained in this directory:

| Browser | Render mode | Assertions |
|---|---|---:|
| Chrome | WebAssembly | 27/27 |
| Chrome | InteractiveServer (live SignalR WebSocket 101) | 29/29 |
| Edge | WebAssembly | 27/27 |
| Edge | InteractiveServer (live SignalR WebSocket 101) | 29/29 |
| **Total** | | **112/112** |

The browser probes cover native disabled state and pointer/focus exclusion, state preservation, independent HeaderAction behavior, focus return after deferred content removal, no focus theft from the sibling action, Tab/Enter/Space, the original Accordion regression matrix, RTL/Persian, narrow widths, reduced-motion and browser-forced-colors emulation. Exact reports: `accordion-webassembly-chrome.json`, `accordion-server-chrome.json`, `accordion-webassembly-edge.json`, and `accordion-server-edge.json`.

The three actual Penpot board exports were reviewed visually against the implementation and runtime evidence. This caught and fixed an initially clipped expanded-disabled specimen and indistinguishable Hover/Pressed states. All boards are now titled **AI REVIEWED**; this is a delegated engineering review, not human designer approval or exhaustive pixel-diff certification.

The Release solution build passed with `-warnaserror`: **0 warnings / 0 errors**. Full solution tests passed **782/782, 0 skipped**. The compiled CLR candidate comparison found exactly one additive `AccordionPanel.Disabled : bool` `[Parameter]`, default `false`; 140 types, 8 shared bases, 139 constructors, 13 CLR events, 203 methods, and all other component contracts remained unchanged. The canonical `docs/v3/inventory/public-component-contracts.json` snapshot on this task branch is updated with the single generated property entry so the existing CI `--check-contracts` gate enforces the approved API. See `docs/v3/design/ACCORDIONPANEL-API-MIGRATION-REVIEW.md`.

Native Windows Contrast Themes and spoken screen-reader acceptance are separate evidence gates and are not inferred from browser emulation or renderer tests. No Narrator/NVDA/VoiceOver or native OS Contrast Theme run is claimed.
