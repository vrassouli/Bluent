# Issue #533 evidence — Chart Title (Bluent v3)

> Unreleased task evidence. This record separates focused tests, production runtime checks, browser-emulated system preferences and native operating-system / spoken-assistive-technology checks.

## Source and design

- Branch: `v3/issue-533-title`, based on `bluent-v3`.
- Component: `src/Bluent.UI.Charts/Components/Title.cs`.
- Existing plugin helper: `src/Bluent.UI.Charts/ChartJs/ChartTitlePlugin.cs`.
- Live showcase: `/components/charts`, `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor`.
- Focused tests: `tests/RegexSampleGeneratorTest/ChartTitleRenderSemanticsTests.cs`.
- Owned Penpot: Bluent v3 Design System, Page 123 (`0d68bf3d-d0b1-80ec-8009-1e70f5fd1448`), Board `#533 · Title anatomy, hierarchy & behavior` (`0d68bf3d-d0b1-80ec-8009-1e70f61ec9e1`), 1440 × 1640. The live Penpot page and its board structure were re-opened and inspected during final review.

## Completed local checks

- Title focused tests: **10/10 passed**.
- Chart composition contract tests: **6/6 passed**; Chart composition render semantics: **6/6 passed**.
- `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`: **0 warnings, 0 errors**.
- `dotnet test Bluent.sln --configuration Release --no-restore --no-build`: **968/968 passed, 0 skipped**.
- Demo.Pages Release build: **0 warnings, 0 errors**; WebAssembly Demo Debug build used for gallery runtime: **0 warnings, 0 errors**. The tracked Chart.js bundle was regenerated from the already committed TypeScript theme adapter; its only content change is the compiled Subtitle secondary-foreground default (Title retains the primary foreground).
- Production-published `InteractiveServer` + Microsoft Edge headless/CDP: **11/11 assertions passed** in `scripts/quality/run_v3_chart_title_server.ps1`. Verified canvas creation, accessible name/focus/keyboard description, semantic data table, initial Title, live hide/show, SignalR text updates while hidden, drawing the latest text after showing, visible text edits and canvas redraw, no duplicate DOM heading, active SignalR circuit, and zero console/HTTP/exception errors.
- Actual Blazor WebAssembly Demo host + Microsoft Edge headless/CDP gallery: **42/42 assertions passed** in `scripts/quality/run_v3_chart_title_gallery.ps1`. Verified gallery rendering, live PropertyEditor title/data/series editing, keyboard navigation, HTML data table and sorting, Light/Dark theme behavior, Persian RTL, 320px layout/reflow, browser-emulated Forced Colors and Reduced Motion, and zero browser/network errors.
- Docs v3 contract, Skill contract and Markdown-link checks passed. The link check covered **599 Markdown files**.
- Penpot board exported and visually inspected. This remains AI-authored engineering design evidence, not human designer approval or pixel-diff certification.

## Retained runtime evidence

`runtime/edge-title-server-runtime.json`, `runtime/edge-title-gallery-runtime.json`, six Edge PNG gallery captures, three Edge PNG InteractiveServer captures, `runtime/server-host.log`, `runtime/server-host-error.log`, `runtime/wasm-demo-host.log` and `runtime/wasm-demo-host-error.log` are retained beside this README. Both host error logs are empty.

## Base-branch reconciliation and current head

- Reconciled the newly merged #539 base commit `1392bf3db16df7616f36ef289fe049f92b1d4101` by merging `origin/bluent-v3` into the task branch as `53c40e2db169f17f3ea82ea5b2aa97f2908c9404`. Kept the Title entry as M104 and renumbered the concurrently-added #539 HierarchyItemBrowser entry to M105; both entries are present and unique.
- Re-ran full Release validation on the reconciled branch: build **0 warnings / 0 errors**, solution tests **968/968 passed, 0 skipped**; focused Title **10/10**, Chart composition **6/6**, Chart render semantics **6/6**.
- Re-ran Production InteractiveServer **11/11** and actual WebAssembly gallery **42/42** on the reconciled branch. JSON reports and current screenshots in `runtime/` correspond to this run.

## Remaining before Review

- Push the reconciled task head to update PR [#706](https://github.com/vrassouli/Bluent/pull/706), then wait for exact-head hosted CI and record its result.
- Complete final diff review; when exact-head hosted CI is green, update the actual Project #5 Status to Review and link the PR/evidence.

## Limitations / non-claims

No native Windows/macOS Contrast Themes result, spoken Narrator/NVDA/VoiceOver result, WCAG certification, independent human designer sign-off, pixel-diff certification, PR merge or deployment is claimed. Browser Forced Colors and Reduced Motion emulation are not native OS checks. Chromium accessibility-tree assertions are not spoken screen-reader verification. This is unreleased v3 task-branch work; existing 2.x consumers and releases remain unchanged.
