# Issue #492 — MdiTab / MdiTabList quality evidence

**Initial evidence checkpoint:** delegated AI engineering/design review and task-specific runtime verification were recorded while PR [#659](https://github.com/vrassouli/Bluent/pull/659) was still open. This status is historical and is superseded by the verified merge/Issue closure below. The merged code remains unreleased v3 integration; released 2.x source, documentation and packages are unchanged.

Reviewed product source commit: `7f81e0d10611861dde1d29f0370ad9c2a58128b6`.
Task branch: `v3/issue-492-mdi-tabs`.
Integration base: `bluent-v3`.

## Scope and source changes

- Preserve the public MDI component and abstraction surfaces in `Bluent.UI.Utilities`.
- Make `MdiTab.Dispose()` safe when no `MdiTabList` is cascaded; synchronize command-manager subscriptions with the current parameter and detach idempotently.
- Copy the consumer-supplied dynamic `Parameters` dictionary before injecting `CommandManager`, so caller-owned state is not mutated.
- Correlate open-document event args and rendered tabs by `TabId`, not list-index coincidence; preserve selection on inactive close and select a valid neighbor on active close.
- Marshal service and command notifications through the Blazor dispatcher and ignore late notifications after disposal.
- Keep service notifications behind internal-only `IMdiServiceEvents`; the public `IMdiService` surface remains unchanged.
- Recalculate shared TabList Overflow after runtime add/remove and layout-affecting text, icon or action parameter changes.
- Give each MDI tab a family-scoped identity record derived from `TabId` through the existing `Data` parameter so duplicated More-menu render trees select the matching primary tab.
- Localize document-open and close names in English and Persian.
- Render `Tab.Actions` beside (not inside) the native tab button; keep the tab and action as one Overflow item.

## Design provenance and delegated review

Owned Penpot file **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page **100 · MdiTab / MdiTabList · #492**, page id `cc9c0965-9d7a-8047-8009-18b34d4237d0`.

| Board | ID | AI review focus |
|---|---|---|
| 01 · Anatomy and API | `cc9c0965-9d7a-8047-8008-18b3f7b6db51` | Document workspace anatomy, selected surface, commands and public family surface. |
| 02 · States, themes and responsive | `cc9c0965-9d7a-8047-8008-18b3fb69ec7e` | Inactive/selected/dirty/hover/close-hover, dark theme, RTL and narrow viewport. |
| 03 · Semantics, keyboard and lifecycle | `cc9c0965-9d7a-8047-8008-18b401c0f33e` | Semantic ownership, keyboard boundaries, open/activate/close lifecycle and cleanup. |

The three owned boards were inspected and compared with the implementation structure and captured browser states. The review found the implementation aligned with the documented component composition: shared TabList owns tab semantics and keyboard behavior; Overflow/Popover/MenuList own overflow and menu behavior; close remains a sibling action; MDI selection is keyed by `TabId`; and the action-plus-tab wrapper moves as one overflow item.

This is an **AI-performed engineering/design review** of the editable boards and implementation. It is not independent human designer sign-off or automated pixel-diff certification.

## Verification record

| Check | Result | Evidence / boundary |
|---|---|---|
| Focused `TabListRenderSemanticsTests` + `MdiTabRenderSemanticsTests` | Pass · 13/13 | Includes same-document manager replacement/subscription lifecycle and action/overflow regression coverage. |
| Full Release solution tests | Pass · 778/778 | Rerun after refreshing the task branch against `bluent-v3`. |
| Full Release solution build | Pass · 0 warnings / 0 errors | `-warnaserror`. |
| Compiled public API contract | Pass · 26/26 | Compiled assembly baseline matches the intended public API. |
| v3 docs / Skills / Markdown link contracts | Pass | 0 docs findings; 7 Skills reviewed with 0 errors; 467 Markdown files checked at final pass. |
| TypeScript bundle | Pass | `npm run build --prefix src/Bluent.UI.Scripts`. |
| Sass component styles | Pass | `npm run build:scss --prefix src/Bluent.UI`; existing Dart Sass deprecation notices remain in the legacy pipeline. |
| Chrome Production-published InteractiveServer | Pass · 15/15 | `chrome-production-interactive-server-report.json`; screenshots `chrome-production-mdi-*.png`; route `/compatibility/mdi-server`; 1440px and 320px viewports. |
| Edge Production-published InteractiveServer | Pass · 15/15 | `edge-production-interactive-server-report.json`; screenshots `edge-production-mdi-*.png`; same route and viewport coverage. |
| Native Windows High Contrast Black (headed Edge, Production InteractiveServer) | Pass · 18/18 | windows-edge-native-hc-black-report.json; three edge-native-hc-black PNG captures; native forced-colors: active and prefers-contrast: more, no DevTools emulation. Original OS state restored exactly. |
| Production lifecycle soak | Pass · 30 cycles per browser plus native-HC Edge | 3 warm-up cycles followed by 30 real Blazor open/close cycles. Each run returned to 3 tabs and DOM remained within the recorded +30 tolerance. Native-HC Edge returned exactly to 3 tabs / 669 DOM nodes; timings are retained in the JSON reports. |
| Hosted GitHub Actions on reviewed head | Pass | Release build/tests, browser compatibility, compiled API, source/evidence contracts, docs and Skill checks passed. See PR checks for exact workflow runs. |

The production browser assertions exercise the real published InteractiveServer host and include readiness after circuit render, fixed and duplicate IDs, independent documents, dynamic parameters, manager replacement/state retention, 320px overflow/menu behavior, Escape dismissal, active-tab close/focus restoration and absence of uncaught runtime/console/HTTP errors.

The 30-cycle check is a **bounded lifecycle/DOM stability smoke test**, not a statistically rigorous performance benchmark or proof that all managed/JS memory is leak-free. Heap observations are recorded as diagnostics only; no memory-retention claim is made.

Earlier Development-profile Chrome testing covers wider keyboard navigation, RTL and light/dark presentation. The current task-specific production probes are Chrome and Edge InteractiveServer; they do not claim a dedicated MDI WebAssembly probe. Hosted compatibility CI independently passed its relevant Chrome/Edge Server and WebAssembly matrix.

## Review findings and remediation

| Finding | Severity | Resolution |
|---|---|---|
| Popover-hosted MdiTab could dereference a missing parent in disposal/close/capture | High | Parent access is null-safe; close uses the service when no parent list exists. |
| MdiTab mutated caller-owned `Parameters` while injecting CommandManager | Medium | Dynamic component receives a copied dictionary with the resolved manager. |
| MdiTabList relied on `_tabs` and `_openDocuments` sharing the same index | High | Open/close/selection correlate by `TabId`; inactive close preserves active ID and active close selects a valid neighbor. |
| UI event handlers called `StateHasChanged` directly and could notify after disposal | Medium | Notifications marshal through `InvokeAsync`; idempotent disposal guards late callbacks. |
| `Tab.Actions` rendered an interactive close control inside a native tab button | High | Shared TabList renders the action as a sibling control; close has a localized accessible name. |
| Overflow did not always recalculate when child layout changed without host resize | Medium | Shared TabList explicitly remeasures after child collection and layout-affecting parameter changes. |

## Accessibility and residual limitations

Verified in browser/runtime evidence: tab semantics and selected state, keyboard and Escape behavior, DOM focus return after closing the active tab, localized close labels, RTL mirroring, dark theme, narrow 320px overflow, no horizontal document overflow, and sibling interactive controls.

The source and shared-token review checked logical CSS, semantic focus/foreground roles, forced-colors system values and reduced-motion conventions. A separate **native Windows High Contrast Black** run used headed Microsoft Edge against the Production-published InteractiveServer host without DevTools forced-colors emulation. It passed **18/18** assertions: native forced-colors: active / prefers-contrast: more, visible 2px :focus-visible outline on both the selected MDI tab and its Close action, the standard MDI interactions, a 30-cycle lifecycle soak, and no uncaught JS/console/HTTP errors. The original Windows state (flags=126, High Contrast disabled, High Contrast White scheme) was restored exactly after the temporary test state (flags=127, High Contrast Black); the isolated Edge profile was cleaned up. This verifies native OS contrast presentation/focus, but **spoken screen-reader output (Narrator, NVDA or VoiceOver) was not run and is not claimed.**

No blocking source, API, browser-runtime, native Windows High Contrast or hosted-CI finding remains in the delegated review. Spoken assistive-technology output remains explicitly unverified; no Narrator/NVDA/VoiceOver speech acceptance is claimed.

## Release and integration boundary

The original task branch was `v3/issue-492-mdi-tabs`, targeting `bluent-v3`. PR #659 was accepted and merged to `bluent-v3` on 2026-12-15, and Issue #492 was closed. This did not authorize any merge to `Dev`/`main`, stable 2.x changes, NuGet publication or deployment.


## Post-merge status reconciliation (2026-12-23)

PR #659 merged into `bluent-v3` on **2026-12-15**. Final PR head: `cd987783800704055cd99f8270e99349d3d74362`; merge commit: `beecb54a058ea8f70c05b38eede3ab5d71b2fdac`. Issue #492 closed on 2026-12-15. Earlier progress notes in this file that describe the PR as open or hosted CI as pending are historical checkpoints before final merge.

The exact final PR head passed all executed hosted checks: Release build/tests and five-package validation, Baseline Quality, Documentation, Skills, Token, Public Component Census, Local Package Boundary, evidence/source contracts, Button runtime, Component Lab, Chrome/Edge WASM and InteractiveServer matrices, Firefox and WebKit. Three unrelated conditional cells were skipped: AppBusyIndicator, DataPager and HierarchyTreeBrowser; there were no failures.

Fresh retained production evidence: Chrome / Production InteractiveServer **15/15** and Edge / Production InteractiveServer **15/15** using source commit `7f81e0d10611861dde1d29f0370ad9c2a58128b6`; native Windows 11 High Contrast Black / headed Edge / Production InteractiveServer **18/18** using source commit `2926a3e8bdcd5140ef1aaad9f255dcde510cb646`. All three reports have zero runtime errors and test fixed/duplicate IDs, multiple documents, dynamic params, CommandManager replacement, 320px overflow, More menu keyboard/Escape/focus return, active-tab close focus, and 30-cycle open/close soak. The native HC run used no DevTools media emulation, recorded visible focus rings on selected tab and Close action, and restored original Windows state exactly (`flags=126`, HC disabled, High Contrast White). The reports' source commits differ from the final PR commit; the MDI/TabList implementation paths compared between each report source and merge commit have no source diff. Exact JSON/PNG snapshots are retained separately under `../issue-424/runtime/m79-mditab/`.

No spoken Narrator/NVDA/VoiceOver output is claimed. This is a lifecycle smoke test, not a memory-leak/performance benchmark. Penpot Page 100 boards are AI engineering review artifacts, not independent human designer sign-off or pixel-diff certification.

**Later M109 boundary:** accessible tab reordering is not part of Issue #492. It was introduced later by Issue #540 / PR #708 (merged 2026-12-19 as `8b3af0ea26de5645192aa306ccf4e75bbee0a131`) via `Reorderable`, `TabOrder`, and `TabOrderChanged`. These API additions are explicitly excluded from the M79 compatibility baseline.

The M79 integration is only into unreleased `bluent-v3`; no stable 2.x source/docs/packages, NuGet or deployment was changed.