# Issue #491 — HierarchyTreeBrowser evidence

**Status:** implementation in progress · unreleased · task branch `v3/issue-491-hierarchy` targeting `bluent-v3`.

## Design provenance

- AI-performed technical/design/accessibility review and severity/remediation ledger: `AI-REVIEW.md` (reviewed implementation commit `070029d30ee62623e9a8d7bd4d9f1d625eb3283b`).

Owned Penpot file **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `99 · HierarchyTreeBrowser · #491` (`cc9c0965-9d7a-8047-8009-186647e86c5e`). Three editable boards:

- Anatomy/API: `cc9c0965-9d7a-8047-8009-18674436d54f`.
- RTL/theme/responsive: `cc9c0965-9d7a-8047-8009-18674684d9e6`.
- Keyboard/accessibility/lifecycle: `cc9c0965-9d7a-8047-8009-186748995d11`.

The boards were exported and visually inspected. They are AI-authored engineering design drafts; no independent human designer approval or pixel-diff certification is claimed.

## Source/API review

- Scope is `HierarchyTreeBrowser` and its recursive `HierarchyTreeItem` composition. `HierarchyItemBrowser` is separately routed to #539.
- The original wrapper did not forward `AdditionalAttributes` to the composed `Tree`. This prevented consumers from supplying the `aria-label` / `aria-labelledby` required by Tree's root-name contract. The wrapper now forwards unmatched attributes to Tree; the shared Tree filters structural overrides so its role/focus ownership remains authoritative.
- Child-load requests now use a monotonic request version and disposal guard. Late results from stale, collapsed or disposed nodes are ignored. Recursive refresh iterates snapshots to avoid invalidating enumerators while child components register/unregister.
- The public `HierarchyTreeBrowser` direct parameter and declared-method surface is pinned by focused regression tests. No new public consumer API or CLR signature change is intended.
- `HierarchyTreeItem` remains a public CLR export for compatibility but is documented/classified as a renderer, not an independently consumer-authored component.

## Local verification — 2026-12-14

- `HierarchyTreeBrowserRenderSemanticsTests`: **5/5 passed**. Covers `aria-label` and `aria-labelledby` forwarding, Tree-owned structural attribute protection, branch/leaf semantics, one roving Tab stop, presentational `ItemOptions`, and the existing direct public parameter / declared-method contract.
- Release solution build (`dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`): **0 warnings / 0 errors**.
- Full Release solution tests (`dotnet test Bluent.sln --configuration Release --no-build --no-restore`): **731/731 passed** on the final implementation tree.
- `Bluent.UI.Utilities`, `Bluent.UI.Demo.Pages` and `Bluent.UI.Demo.SSR` Release builds: **0 warnings / 0 errors**.
- Component Lab contract and acceptance tests: **15/15**; public inventory tests: **20/20**. Docs, Skill, 448-file Markdown link validation, inventory generator/check and queue generator/check all passed.

## Real-browser acceptance — macOS 27.2.1 / Google Chrome 159.0.8154.58

The repeatable CDP runner is `scripts/quality/probe_v3_hierarchy_treebrowser.mjs`. It uses real CDP pointer hit-testing for every click and runs the shared Tree keyboard navigation. Both modes completed with zero browser console errors, zero page exceptions and zero failed application responses:

| Mode | Host / route | Assertions | Additional evidence |
| --- | --- | ---: | --- |
| Blazor WebAssembly | Development host, `/components/hierarchy-tree-browsers` | **27/27** | Accessible root name, ARIA structure, roving focus, ArrowUp/Down/Right, `RootOnly`, nested branch loading, real pointer hit-tests, OnPathSelected/OnItemSelected/deselection callbacks, dynamic refresh, 320px layout, RTL, emulated forced-colors and reduced motion. |
| InteractiveServer | Production-published SSR host, `/compatibility/hierarchy-tree-browsers-server` | **24/24** | Same pointer, keyboard, ARIA, selection, layout and RTL matrix plus real SignalR WebSocket upgrade **101**, server-side provider/callback round-trip and worker-thread `RefreshAsync()`. |

Evidence files (JSON report and paired screenshots):

- WASM: `runtime/hierarchy-wasm-chrome.json`, `hierarchy-wasm-chrome-initial.png`, `hierarchy-wasm-chrome-expanded-selection.png`, `hierarchy-wasm-chrome-refreshed.png`, `hierarchy-wasm-chrome-rtl-narrow-forced-colors.png`.
- InteractiveServer: `runtime/hierarchy-server-chrome.json`, `hierarchy-server-chrome-initial.png`, `hierarchy-server-chrome-expanded-selection.png`, `hierarchy-server-chrome-refreshed.png`, `hierarchy-server-chrome-rtl-narrow-forced-colors.png`.

The WASM development host makes one expected request for the optional `/_framework/dotnet-browser-tools/hot-reload-settings.json` endpoint; its 404 is separately recorded as ignored DevServer noise, not an application failure. The production InteractiveServer run records the successful 101 handshake. The published SSR host was launched from its publish output directory so framework static assets are served from the correct content root. The JSON reports include the exact Chrome user-agent and browser executable. The screenshots and reports were regenerated with the final pointer/RootOnly probe.

## Dedicated hosted Hierarchy matrix — Windows / Chrome and Edge

The PR-scoped workflow `Bluent v3 Real Compatibility Browsers` run #567 (`49303650053`) completed with **30/30 jobs successful**, zero failures and no queued/running jobs. The four dedicated Hierarchy cells all passed on exact PR head `c60bbad1c460033169ade3e5b858dfebb0fcc8fa`:

| Browser | Render mode | Assertions | Hosted job |
| --- | --- | ---: | --- |
| Chrome | WebAssembly | **27/27** | `151702245294` |
| Chrome | Production InteractiveServer | **24/24** | `151702245427` |
| Edge | WebAssembly | **27/27** | `151702245651` |
| Edge | Production InteractiveServer | **24/24** | `151702245578` |

All four jobs completed every runner step successfully, including browser process cleanup and JSON/PNG artifact upload. The probes cover accessible root name, ARIA and tree structure, roving focus, arrow-key navigation, RootOnly filtering, branch and leaf callbacks, real CDP pointer hit-testing, nested expansion, selection/deselection, dynamic provider refresh, RTL and 320px layout. The Server cells additionally exercise the production-published host, SignalR and worker-thread `RefreshAsync()`.

Hosted artifacts (JSON reports and screenshots, retained for 7 days):

- `hierarchy-treebrowser-491-Chrome-WebAssembly` — artifact `16761970731`.
- `hierarchy-treebrowser-491-Chrome-Server` — artifact `16760501909`.
- `hierarchy-treebrowser-491-Edge-WebAssembly` — artifact `16762221417`.
- `hierarchy-treebrowser-491-Edge-Server` — artifact `16760842576`.

The other nine PR workflows also completed successfully on the same head: Documentation Contract, Local Package Boundary, Baseline Quality Gate, Public Component Census, Component Lab Pilot, Button Runtime Contract, Real Browser Lab, Firefox Portal Lab and WebKit Portal Lab. Together with Real Compatibility Browsers, **10/10 workflows are green**.

## Remaining evidence boundaries

- Forced-colors and reduced-motion were browser-emulated; native Windows Contrast Themes were not run.
- Narrator, NVDA and VoiceOver spoken output were not run. Chromium DOM/ARIA inspection is not equivalent to spoken assistive-technology acceptance.
- The Penpot boards are AI-authored engineering design drafts and were exported/visually inspected. No independent human designer approval or pixel-diff certification is claimed.
- Generic Component Lab Pilot run #592 (`49299122502`) initially had one Chrome/WebAssembly Split Button focus assertion failure in job `151686386237`. The exact failed job was retried on the same SHA as `151689809774` and passed; all four Component Lab cells passed. The first attempt remains visible in GitHub history and is not hidden.

No stable `Dev`/`main`/2.x source, package, release or deployment is changed.
No stable `Dev`/`main`/2.x source, package, release or deployment is changed.

## Merge and current-browser reconciliation (2026-12-23)

GitHub confirms PR #653 merged into `bluent-v3` on 2026-12-14 as merge commit `631803aaa669af50a8a12dba6029aff38fc36cbd`. Final PR head `51efdfb310b4840a35b3e9efe1e89af9e0fb86eb` passed all 10/10 hosted workflows. Earlier text in this README that described PR #653 as open/unmerged or the Project #5 Status as still In progress is a historical pre-merge checkpoint and is superseded by this record. This is integration into the unreleased v3 branch only; no NuGet publication, stable branch merge or deployment is implied.

The correct Migration Impact Ledger row is M75. `HierarchyItemBrowser` is not part of Issue #491/M75; it is the separate #539 child scope (later M105). The API ownership/compatibility statement and no-JS/no-CSS/no-new-token constraints above remain valid.

A fresh current #424 worktree browser matrix on Windows/Dev01, Chrome 159 and Edge, was completed on 2026-12-23. WebAssembly: Chrome 27/27 and Edge 27/27. Production-published InteractiveServer: Chrome 24/24 and Edge 24/24; both Server runs completed the SignalR WebSocket handshake with HTTP 101. All four JSON reports have zero failed assertions, console errors, page exceptions or failed app responses. The run used native CDP pointer hit-tests/keyboard input; checked `RootOnly`, tree/ARIA structure, roving focus, nested expansion, branch/leaf selection and deselection callbacks, provider refresh (including worker-thread `RefreshAsync()` on Server), RTL, 320px viewport, and browser-emulated forced-colors/reduced-motion. Twenty current-run JSON/PNG artifacts are stored under the Issue #424 evidence directory `runtime/m75-hierarchy/`; the original Issue #491 runtime snapshots were not overwritten.

The local Windows browser harness initially treated the Windows Chrome/Edge launcher process exiting after handoff as a browser startup failure. `probe_v3_hierarchy_treebrowser.mjs` now waits for `DevToolsActivePort` instead of failing immediately on the launcher exit code; the PowerShell runner still owns/cleans only the browser processes carrying its unique QA profile prefix. This is a test-harness portability correction, not a component-source change.

The current browser matrix uses browser-emulated forced-colors/reduced-motion; it does not constitute native Windows Contrast Themes or native OS accessibility API testing. Narrator/NVDA/VoiceOver spoken output was not run. Penpot boards remain AI-authored drafts; no independent human designer sign-off, pixel-diff or blanket WCAG certification is claimed.
