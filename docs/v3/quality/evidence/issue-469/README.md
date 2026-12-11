# Bluent v3 Accordion (#469) — evidence log

> **Status: implementation in progress · unreleased · task branch only.** Last updated 2026-12-11. This log deliberately separates static rendering, compilation, real browser behavior, native OS accessibility, spoken assistive technology and hosted CI. A passing row must not be used to imply another row passed.

## Source and branch identity

- Issue: [#469 Accordion](https://github.com/vrassouli/Bluent/issues/469).
- Task branch: `v3/issue-469-accordion`.
- Integration target: `bluent-v3` only.
- Starting base: `9aa08b720158d28add0e840876ad7aa01c97bb06`.
- PR: not created yet; no merge/release/deployment.
- Project #5 status: **In progress**.
- Narrow one-issue authorization: recorded in #469 and #552; it does not resume the component queue.
- Design: [Figma working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), page `0:1`; [anatomy/API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-3), [states/themes/responsive](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-40), [keyboard/accessibility](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-91), [16-variant component set](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=316-179). This is an editable Figma fallback proposal because the correct Penpot workspace was not connected and the Starter file could not add a fourth page. The boards are not a human designer sign-off or pixel-diff acceptance.

## Implemented source checkpoint

- Replaced clickable generic header with a native disclosure button in a semantic heading.
- Added stable trigger/panel ID references and reciprocal `aria-controls` / `aria-labelledby`.
- Kept a stable controlled panel shell mounted when collapsed; `DeferredLoading` only gates child content.
- Rendered the optional `HeaderAction` in a sibling region, independent from disclosure.
- Preserved default `Expand` behavior and explicit `Toggle` mode.
- Preserved one-open vs `Multiple` state policy, and prevented multiple region landmarks in `Multiple=true`.
- Added only one public parameter: `HeadingLevel` (default 3, clamped 1–6).
- Added focus-visible, forced-colors, reduced-motion, Light/Dark semantic CSS and logical RTL layout.
- Expanded the actual `/components/accordions` demo for the source-backed direct API and key compositions.
- Added a source-owned real-browser probe and isolated runner for Debug WebAssembly and Production-published InteractiveServer.

## Local and full-repository verification

| Gate | Result | Command / evidence |
|---|---|---|
| Focused renderer/API tests | **13/13 passed** | `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~AccordionRenderSemanticsTests` |
| Full Release solution test suite | **557/557 passed · 0 failed · 0 skipped** | `dotnet test Bluent.sln --configuration Release --no-build` |
| Full Release solution build | **Passed · 0 warnings / 0 errors** | `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` |
| Demo WASM Debug build | **Passed · 0 warnings / 0 errors** | `dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Debug --no-restore -warnaserror` |
| Demo SSR Release build | **Passed · 0 warnings / 0 errors** | `dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror` |
| Sass build | **Passed** | `npm run build:scss --prefix src/Bluent.UI`; upstream Bootstrap / legacy Sass deprecation warnings remain. |

## Compiled public API census

The #469 additive API review is recorded in [Accordion API migration review](../../../design/ACCORDION-API-MIGRATION-REVIEW.md). A separate Release metadata candidate was compared before promoting the canonical snapshot: exactly one existing type entry changed (`AccordionPanel`) and exactly one property was added (`HeadingLevel: Int32 | get=True set=True | ParameterAttribute`). There are no added/removed CLR types, no removed or changed existing property signatures, no changes to base type/methods/fields/constructors/events, no other changed component entry, and no changes to the eight shared-base contracts or Scope. The canonical inventory is now 140 component types / **826 declared properties** / 201 methods / 8 shared bases / 23 shared-base properties.

- Compiled snapshot checker: **PASS** against the Release assemblies.
- Compiled-contract regression suite: **20/20**; exact AccordionPanel property set/signature, base type, six methods and aggregate totals are pinned.
- Existing #418 additive API ledger suite: **8/8**; its only update is the current aggregate property count from 825 to 826. Its Dialog/Popover-specific delta assertions remain unchanged.
- Public inventory drift checker and its 20 tests: **PASS**.

This is a task-scoped, additive, unreleased v3 API decision under #469. It does not grant blanket permission for new public parameters in other component families, resume the wider Component Lab queue or authorize #507.
## Real browser evidence — 88/88

The source-owned runner `scripts/quality/run_v3_accordion_browser.ps1` publishes/starts the correct host, launches a disposable headless browser profile, drives actual input using Chromium CDP, saves JSON + viewport screenshots, and cleans only its own browser processes. The probe is `scripts/quality/probe_v3_accordion_browser.mjs`.

| Runtime | Browser | Result | Evidence |
|---|---|---:|---|
| Debug Blazor WebAssembly | Chrome | **21/21** | [JSON](browser/accordion-webassembly-chrome.json), [320px](browser/accordion-webassembly-chrome-320.png), [768px](browser/accordion-webassembly-chrome-768.png) |
| Debug Blazor WebAssembly | Edge | **21/21** | [JSON](browser/accordion-webassembly-edge.json), [320px](browser/accordion-webassembly-edge-320.png), [768px](browser/accordion-webassembly-edge-768.png) |
| Production-published InteractiveServer | Chrome | **23/23** | [JSON](browser/accordion-server-chrome.json), [320px](browser/accordion-server-chrome-320.png), [768px](browser/accordion-server-chrome-768.png) |
| Production-published InteractiveServer | Edge | **23/23** | [JSON](browser/accordion-server-edge.json), [320px](browser/accordion-server-edge-320.png), [768px](browser/accordion-server-edge-768.png) |
| **Total** | **4 runtime/browser combinations** | **88/88** | Exact local run reports and screenshots linked above. |

Each matrix run verifies real rendered/hydrated Accordion source, native heading/button anatomy, reciprocal IDREFs, Enter and Space disclosure activation, non-collapsible default Expand semantics, single-open sibling closing, Tab focus to the independent HeaderAction, HeaderAction activation without changing disclosure state, Multiple concurrent expansion without region landmark proliferation, DeferredLoading mount/unmount, caller-supplied ID and HeadingLevel, exactly one callback per programmatic Expand/Collapse/Toggle transition, RTL direction, 320px and 768px layout containment, reduced-motion transition suppression, browser-emulated forced-colors focus visibility, no failed framework/static CSS/JS requests, and no uncaught browser JS exception.

Both InteractiveServer jobs also verify a live `/_blazor` SignalR WebSocket handshake with HTTP **101 Switching Protocols**. They exercise the same shared Accordion showcase in a Production-published Server app, not only a static SSR response.

The 320px/768px containment assertion is scoped to the Accordion showcase content and its item rows. The earlier manual inspection found the demo host's global RTL toolbar can extend beyond a 320px viewport; that is a separate host-shell observation, not counted as an Accordion overflow defect.

The reduced-motion test exposed a real CSS specificity defect: the first rule was present but lost to the deeper header-button selector. The component rule now matches the complete Accordion heading/button structure and suppresses transition duration in the reduced-motion media query; all four browser modes pass the computed-style assertion.

## Remaining acceptance gates

| Gate | Status | Required evidence |
|---|---|---|
| Light/Dark visual comparison | Partially verified | Manual browser visual inspection performed in both themes; automated matrix still needs computed token/color-difference assertion and paired screenshots. |
| Browser forced-colors | **Passed (emulation)** | Computed focus outline remains visible with `:focus-visible`; separate JSON for each browser/runtime. |
| Native Windows 11 Contrast Themes | Pending | Apply native OS Contrast Theme in a headed Windows session, verify keyboard focus and restore original theme. CDP forced-colors is not a substitute. |
| Spoken Narrator / NVDA / VoiceOver | Pending | Inspect actual spoken name/state/expanded announcements; accessibility-tree snapshot alone is not speech evidence. |
| Exact-head hosted CI | Pending | All required workflow/jobs on the pushed PR head. |
| Technical review and merge | Pending | Review exact source/evidence, then accepted PR into `bluent-v3`. |

## Known acceptance boundaries

- A static HtmlRenderer test does not prove browser keyboard interaction or layout; the separate 88/88 real-browser matrix does.
- Browser-emulated `forced-colors: active` is not native Windows Contrast Themes.
- A screen-reader accessibility tree snapshot is not spoken Narrator/NVDA/VoiceOver evidence.
- Figma component variants document visual states; they do not prove source parity by themselves. Human designer approval or pixel-diff sign-off is not inferred.
- The task is unreleased and not in Review; do not merge to `Dev`/main or publish NuGet packages.
