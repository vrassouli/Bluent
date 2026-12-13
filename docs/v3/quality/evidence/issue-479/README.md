# Wizard #479 — quality evidence

> Implementation in progress · `v3/issue-479-wizard` → `bluent-v3` · Draft PR [#638](https://github.com/vrassouli/Bluent/pull/638) · unreleased.

## Design

Owned Penpot file Bluent v3 Design System (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page 89 `051a1ecc-751a-80d6-8009-16cbed2a5118`. Editable draft boards: anatomy/API `051a1ecc-751a-80d6-8009-16cbed5883ca`; state/lifecycle `051a1ecc-751a-80d6-8009-16cbef73fedf`; accessibility/responsive `051a1ecc-751a-80d6-8009-16cbf25a53ac`. Source-reconciled and visually inspected; not a human designer sign-off or pixel-diff certification.

## Checkpoint

- [x] Project #5 Status advanced Backlog → Ready → In progress; transition recorded on Issue #479.
- [x] Isolated task branch created from `origin/bluent-v3` after clean status check.
- [x] Current Wizard/WizardStep source and public parameters audited.
- [x] Penpot page and three editable boards created.
- [x] Focused renderer suite: 15/15 passed (2026-12-13), including nonzero initial CurrentStep, fa-IR resource fallback, dynamic insert/remove and sibling IndexChanged, awaited async callbacks, callback rejection and final SubmitWhenDone behavior.
- [x] Ordered progress list, single current item, panel ID references, hidden inactive panels, optional native title buttons and deferred child rendering checked.
- [x] Shared four-step demo reviewed and built in Demo.Pages / Production InteractiveServer. A separate minimal Wizard fixture in the existing client project exercises InteractiveWebAssembly without adding a project dependency on the shared demo-pages assembly.
- [x] SCSS compiled; Bluent.UI, Demo.Pages, Demo.Interactive.Client and Demo.SSR Release builds passed with zero warnings/errors; full solution Release build passed with zero warnings/errors; full solution tests 647/647 passed.
- [x] Dynamic insertion/removal, async callback lifecycle, nonzero initial index, fa-IR localization and hidden-title accessibility regressions; inherited public API inventory recorded in `WIZARD-API-ASSET-INVENTORY.md`.
- [x] Production Chrome InteractiveServer: `chrome-interactiveserver.json` — 30/30 assertions; real SignalR WebSocket 101; callback/navigation, focus, deferred mount/remount, Tab/Enter, RTL, 390/320px reflow, Light/Dark tokens, browser-emulated forced-colors/reduced motion; no unhandled JS errors.
- [x] Production Chrome InteractiveWebAssembly: `chrome-webassembly.json` — 30/30 assertions against the same Wizard component contract; hydration, focus, keyboard, responsive/RTL, theme and motion/forced-colors checks.
- [x] Full Chromium accessibility-tree snapshots retained for both render modes; named Progress list, all four step labels and active named panel resolved. Four viewport screenshots retained (desktop/mobile × Server/WASM).
- [ ] Edge browser evidence; Edge is not installed on the MacBook runner. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver output are not available from this MacBook run.
- [ ] Exact-head hosted CI and delegated review completion. Commit `d4dfa834e468d1f12cadfe0ae32b0d3d3d2f1bfb` is pushed and opened as Draft PR #638 targeting `bluent-v3`; CI was still running when this checkpoint was written.

## Limitations

No per-step validator, completed-step collection, automatic persistence, provider, URL synchronization or virtualization exists in the current public API. `DeferredLoading` recreates child components when activated again. `Orientation` visual meaning changes in v3; migration M67 documents it. Native OS contrast and spoken AT have not been tested. Edge, native Windows contrast and spoken AT remain open. Both Chrome render modes have retained full AX trees and 30/30 local assertions. Browser forced-colors is emulated and is not native OS evidence. Local source/build/runtime reports are tied to commit `d4dfa834e468d1f12cadfe0ae32b0d3d3d2f1bfb`; hosted check status is tracked on PR #638.
