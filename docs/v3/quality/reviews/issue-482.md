# DockPanel — AI-performed review (#482)

**Review type:** delegated AI technical, compatibility, design-contract and accessibility review. This is not a human code review, maintainer acceptance, independent designer sign-off or native assistive-technology certification.

**Reviewed branch:** `v3/issue-482-dockpanel` (PR base: `bluent-v3`).

**Implementation commit reviewed:** `e5f176a095c9828b4a0b035ce4ee45c08cfd5ed3`; the original evidence-complete PR head was `b77a846fcf7355bcde17a290e198b8db2973c544`. The task branch was then synced with `bluent-v3` at `22dd0743a90fbee339795233d8f4440fda8940de` using merge commit `ff9ddde027e6036ecba4324fd88e45303beda9b1`. The sole merge conflict was the generated minified component stylesheet; it was regenerated from the merged SCSS using the project bundler, not resolved by choosing one side. Post-sync Release solution build passed with 0 warnings/errors and all 683 solution tests passed. Exact-head hosted workflows are dispatched after the final task-branch update.

## Findings and dispositions

| Severity | Finding | Disposition |
|---|---|---|
| High | DockBar disposal retained/re-added a `PanelDockModeChanged` subscription instead of removing it. | Fixed: all service subscriptions are removed; HtmlRenderer disposal test asserts zero subscribers. |
| High | Unregister trusted the panel's current `DockName`, leaving stale registration after an area move. | Fixed: unregister locates the panel by component identity across registered areas and removes empty buckets. |
| High | Deactivating a non-active panel cleared the active panel; changing Pinned to Floating could also lose the implicit first-panel selection. | Fixed: only the active panel can deactivate its slot; mode changes preserve the implicit selection while a deliberately empty area stays empty. Dedicated regression test added. |
| High | Same-name DockContainers did not reliably observe shared DockMode changes. | Fixed: `PanelDockModeChanged` carries the new mode and all same-name containers synchronize; a production browser probe verifies two distinct containers in both directions. |
| Medium | Service-driven UI updates were not consistently marshalled to the renderer dispatcher. | Fixed: DockBar and DockContainer use `InvokeAsync` and ignore queued work after disposal. |
| Medium | Static SSR could attempt geometry measurement/pointer registration before interactivity. | Fixed: DOM measurement and pointer registration are interactive-only; the production InteractiveServer hydration path is covered. |
| Medium | Floating placement and dimension styling used physical directions. | Fixed: Start/End positioning uses logical inset and inline/block sizing. RTL behavior is covered in Chrome/Edge. |
| Medium | Header actions and icon-only DockBar controls lacked sufficient accessible names/region semantics. | Fixed: labelled `role=group`, native toggle buttons with `aria-pressed`, active labelled `role=region`, localized More/Close names. Chrome/Edge DOM-level assertions pass. |
| Medium | Built-in mode and close labels were hard-coded English. | Fixed: English and `fa-IR` resources are aligned and consumed through `IStringLocalizer`. |
| Medium | The showcase claimed a virtualized DockPanel example while rendering the 10,000-row list outside a DockPanel. | Fixed: the list is a registered `Activity feed` DockPanel child; browser verification confirms bounded virtualization and navigation to the final records. |
| Medium | The mobile showcase and the two-container mode probe overflowed at narrow widths because SplitPanel retained measured inline sizes. | Fixed in the demo/probe responsive styles; real Chrome/Edge checks at 390px and 320px report no page-level horizontal overflow. Product-wide SplitPanel sizing semantics were not changed. |
| Medium (test fixture) | The cross-host MenuList consumer browser probe used retired DockPanels demo labels and expected positional menu options outside the DockPanel contract. | Fixed the probe to use `Add dynamic panel` / `Activate dynamic panel` and assert only the supported `Pinned` / `Floating` modes. All four InteractiveServer/WebAssembly × Chrome/Edge cells pass 29/29 (116/116 total); app, browser and profile cleanup passed in every cell. The implementation was not changed to add unsupported positioning features. |

## Compatibility and architecture decisions

- Keep the existing one-string `DockAreaUpdateEventArgs` CLR constructor and add a separate two-argument overload; do not use an optional argument that changes the original binary signature.
- Keep existing `IDockService` methods and event signatures; the mode payload is additive on `DockAreaUpdateEventArgs` and only the mode-change event populates it.
- Add only `DockContainer.DockModeChanged` as an additive standard binding callback.
- Keep SplitPanel as the sole region sizing/resize owner. No separate dock resizing, keyboard or pointer model was introduced.
- Keep DockBar as a labelled group of native toggle buttons, not a tablist; do not invent roving focus or arrow-key semantics.
- Preserve stable docs/components/dock-panel.md and released 2.x assets/packages.

## Verification evidence

- Focused DockPanel tests: **7/7 passed**.
- Full Release solution build with warnings as errors: **exit code 0**.
- Full solution tests before syncing the current base: **678 passed, 0 failed, 0 skipped**; post-sync solution tests: **683 passed, 0 failed, 0 skipped**.
- Production-published Chrome: **33/33 passed** (`Chrome/159.0.8154.58`).
- Production-published Edge: **33/33 passed** (`Edg/159.0.4402.55`).
- Shared MenuList host-consumer matrix after probe alignment: InteractiveServer and WebAssembly × Chrome and Edge, **29/29 per cell, 116/116 total**; all app/browser/profile cleanup checks passed. Four JSON reports and twenty screenshots are retained under `docs/v3/quality/evidence/issue-482/menu-consumer/`.
- Both browser runs: zero runtime errors, zero HTTP failures and owned-browser cleanup `remaining=0`.
- Post-sync docs contract: 0 findings; Skills contract: 7 reviewed/0 errors; Markdown links: 426 files; public API inventory check: passed; SCSS build and `git diff --check`: passed. Production Chrome and Edge were rerun after the base sync at 33/33 each, zero runtime/HTTP errors and cleanup remaining=0. The exact compiled CLR API delta was also reviewed via a temporary candidate: only DockContainer.DockModeChanged : EventCallback<DockMode> was added; the other 139 component entries, all 8 shared-base contracts, Scope, all prior DockContainer members, methods, constructors and events were identical. The canonical snapshot and regression suite now pin this single intentional addition (846 → 847 properties; methods stay 202).
- Retained reports/screenshots: `docs/v3/quality/evidence/issue-482/browser-production/` and `docs/v3/quality/evidence/issue-482/menu-consumer/`.

## Residual limitations / acceptance gates

Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver were not performed. The four Penpot boards remain DRAFT in the design file; delegated AI review checked their content and source alignment, but no independent human designer sign-off or pixel-diff certification is claimed. Final hosted acceptance is recorded against exact PR head `f4e0e66420313033348b7fa703cdc45328e4c614`: all 14 workflows succeeded; the Compatibility Browsers workflow finished 29/30 jobs successfully with the issue-scoped DataPager job intentionally skipped, and the transient Chrome/WASM cleanup timeout passed on retry. Final run links are in PR #646. In GitHub Project #5, retain Review while the PR is open; move to Done only after the accepted merge into `bluent-v3` and Issue #482 closure. No merge into `Dev`/`main`, package release, tag or deployment is part of this issue.
