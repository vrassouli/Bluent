# AccordionPanel #507 — evidence index

> **Completed and merged:** PR #672 merged into `bluent-v3` on 2026-12-15; Issue #507 is closed and Project #5 Status is Done. This records delegated AI engineering review and retained evidence, not human designer approval. The v3 source remains unreleased.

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

Native Windows Contrast Themes were initially not run during the four-cell browser matrix; a later separate headed Edge + production InteractiveServer run on Windows 11 High Contrast Black passed 30/30 and is retained in the Issue #424 M80 evidence folder. This native OS run is distinct from browser-forced-colors emulation. Spoken Narrator/NVDA/VoiceOver acceptance remains untested.
## Post-merge status and native Windows evidence (2026-12-23)

PR #672 merged into `bluent-v3` on 2026-12-15 (final head `09d830fed09386af006cf29be405d04c1a2d4549`, merge commit `4fc30dee68be412a0d79e9fa99f9554c497ba079`). Issue #507 is closed and Project #5 Status is `Done`. Earlier implementation-in-progress or pending-review wording above describes the historical pre-merge checkpoint.

The four original browser probes passed 112/112: Chrome WASM 27/27; Edge WASM 27/27; Chrome production InteractiveServer 29/29; Edge production InteractiveServer 29/29. All four reports have zero errors and both Server runs retained a live SignalR 101 connection.

A fresh separate native OS run used headed Microsoft Edge, Windows 11 High Contrast Black and production-published InteractiveServer on the current #424 source head `b88f254d8caba3f6cafa7e7426d411a2ffc9d66a`; the AccordionPanel source paths are unchanged from merge `4fc30dee...`. It passed **30/30**, verified native `(forced-colors: active)`, disabled disclosure color equal to system `GrayText` (`rgb(166, 166, 166)`), and visible solid 2px focus. There were zero failed framework/static/CSS/JS requests, zero uncaught JS exceptions and a live SignalR WebSocket 101. Original Windows settings were restored exactly (`flags=126`, High Contrast disabled, High Contrast White) and no QA-owned Edge process remained. Native report/screenshots are copied under `docs/v3/quality/evidence/issue-424/runtime/m80-accordion/`; original #507 screenshots and JSON were not overwritten.

The Penpot Page 102 boards remain delegated AI engineering design artifacts. No independent human designer signature or exhaustive pixel-diff certification is claimed. No spoken Narrator/NVDA/VoiceOver result is claimed; the native High Contrast run is one Edge/InteractiveServer OS test, not a four-cell native OS matrix. Existing #469 parent Accordion and released 2.x references remain separate.