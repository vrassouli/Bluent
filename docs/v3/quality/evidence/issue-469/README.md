# Bluent v3 Accordion (#469) — evidence log

> **Status: implementation and delegated design review complete · unreleased · task branch only.** Last updated 2026-12-11. Evidence categories are deliberately separated: renderer, compilation, real browser behavior, native OS accessibility, spoken assistive technology and hosted CI do not substitute for each other.

## Source and branch identity

- Issue: [#469 Accordion](https://github.com/vrassouli/Bluent/issues/469).
- Task branch: `v3/issue-469-accordion`.
- Integration target: `bluent-v3` only.
- Starting base: `9aa08b720158d28add0e840876ad7aa01c97bb06`.
- PR: [#621 — Accordion](https://github.com/vrassouli/Bluent/pull/621), targeting `bluent-v3`.
- Project #5 status remains **In progress** until the current evidence and exact-head CI have been posted and the transition to Review is verified.
- Narrow one-issue authorization: recorded in #469 and #552; it does not resume the component queue.
- Design: [Figma working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), on the existing Foundation research page; [anatomy/API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-3), [states/themes/responsive](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-40), [keyboard/accessibility](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-91), [16-variant component set](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=316-179). The editable proposal received a documented delegated agent source/API/interaction parity audit in [Accordion Design Review](../../../design/ACCORDION-DESIGN-REVIEW.md); no independent designer signature or pixel-diff certification is claimed.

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
- Added source-owned real-browser and native accessibility probes, with evidence isolated under this issue.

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

The source-owned runner `scripts/quality/run_v3_accordion_browser.ps1` exercises the real showcase in Debug WebAssembly and Production-published InteractiveServer. Reports and viewport screenshots are retained under `browser/`.

| Runtime | Browser | Result |
|---|---|---:|
| Debug Blazor WebAssembly | Chrome | **21/21** |
| Debug Blazor WebAssembly | Edge | **21/21** |
| Production-published InteractiveServer | Chrome | **23/23** |
| Production-published InteractiveServer | Edge | **23/23** |
| **Total** | **4 combinations** | **88/88** |

Each matrix run verifies real rendered/hydrated Accordion source, native heading/button anatomy, reciprocal IDREFs, Enter and Space disclosure activation, non-collapsible default Expand semantics, single-open sibling closing, Tab focus to the independent HeaderAction, HeaderAction activation without changing disclosure state, Multiple concurrent expansion without region landmark proliferation, DeferredLoading mount/unmount, caller-supplied ID and HeadingLevel, exactly one callback per programmatic Expand/Collapse/Toggle transition, RTL direction, 320px and 768px layout containment, reduced-motion transition suppression, browser-emulated forced-colors focus visibility, no failed framework/static CSS/JS requests, and no uncaught browser JS exception.

Both InteractiveServer jobs also verify a live `/_blazor` SignalR WebSocket handshake with HTTP **101 Switching Protocols**. They exercise the same shared Accordion showcase in a Production-published Server app, not only a static SSR response.

The 320px/768px containment assertion is scoped to the Accordion showcase content and its item rows. The earlier manual inspection found the demo host's global RTL toolbar can extend beyond a 320px viewport; that is a separate host-shell observation, not counted as an Accordion overflow defect.

## Native Windows Contrast Themes — 16/16

Runner: `scripts/quality/run_v3_accordion_native_highcontrast.ps1`. Probe: `scripts/quality/probe_v3_accordion_native_highcontrast.mjs`.

| Native OS theme | Assertions | Results |
|---|---:|---|
| Windows High Contrast Black · headed Edge 158 | 8 | **8/8 passed** |
| Windows High Contrast White · headed Edge 158 | 8 | **8/8 passed** |
| **Total** | **16** | **16/16 passed** |

This used actual Windows system Contrast Themes. The browser reported `forced-colors: active` without CDP media emulation. The probe checked the real system Highlight focus outline (2px, 2px offset), native button/heading structure, Enter expansion, reciprocal IDREFs and page containment at 320px. Screenshots and machine-readable reports are under `native-windows-high-contrast/`. The original host settings were captured before the run and restored exactly afterward (`flags=126`, disabled, High Contrast White); a final settings readback confirmed the restore.

## Spoken assistive technology — NVDA 8/8

Runner: `scripts/quality/run_v3_accordion_nvda.ps1`. The test used the installed **NVDA 2026.3.2** process, an isolated temporary NVDA profile, real Speech Viewer window and actual Windows UI Automation/keyboard input against headed Edge.

**8/8 passed.** The NVDA speech-event transcript contains `Order summary`, `collapsed`, `expanded`, `Billing contact` and `Edit contact`. UI Automation exposes the disclosure and independent action as named Buttons. Native Tab reaches the sibling `Edit contact` button, and Enter activates it without changing the Billing contact disclosure state. Reports, transcript and screenshot are under `native-nvda/`. The user's existing NVDA settings were not changed; only the isolated test profile/process was used and cleaned up.

This is NVDA evidence on Windows. It does not claim VoiceOver or Narrator testing on other platforms.

## Design parity decision

The four editable Figma boards received a delegated design/source/API/interaction parity audit under the maintainer's direction. The review checks semantic structure, independent header action, token ownership, 44px target contract, wrap behavior, focus treatment, forced-colors, RTL, reduced motion and responsive states against the actual source and runtime evidence. See [Accordion Design Review](../../../design/ACCORDION-DESIGN-REVIEW.md). The review disposition recorded here is **DELEGATED DESIGN ACCEPTED**; the editable Figma boards remain design artifacts, not a claim that their in-file DRAFT labels were changed. This is not an independent human designer signature or pixel-diff certification.

## Hosted CI — previous exact head

The 13 workflows below passed on the previously pushed head `1d477b31993c86b9a54dd33ffa1f4b949dd20e28`. The initial Compatibility Browser failure was an unrelated pre-existing Dialog probe (`issue459`) TypeError; rerunning the failed job succeeded. The cancelled Firefox Portal job also succeeded on rerun. After committing this native evidence/documentation update, the complete workflow set must be checked again against the new exact head before the PR is marked Review-ready.

- Skill Routing Contract — pass
- Documentation Contract — pass
- Token Contract — pass
- Public Component Census — pass
- Baseline Quality Gate — pass
- Local Package Boundary — pass
- WebKit Portal Lab — pass
- Real Compatibility Browsers — pass on rerun
- Firefox Portal Lab — pass on rerun
- Component Lab Pilot — pass
- Button Runtime Contract — pass
- Interaction Source Contract — pass
- Real Browser Lab — pass

## Remaining acceptance/integration boundaries

| Gate | Current state | Boundary |
|---|---|---|
| Native Windows High Contrast | **Passed 16/16** | Real OS themes, no browser emulation; state restoration verified. |
| Spoken assistive technology | **Passed 8/8 with NVDA 2026.3.2** | Does not infer VoiceOver/Narrator platform coverage. |
| Delegated design parity | **Accepted** | Agent parity audit under explicit user direction; no independent signature/pixel-diff is claimed. |
| Exact-head hosted CI | **Must rerun after final evidence commit** | Previous 13/13 workflows passed on `1d477b31`; do not reuse that result for a new SHA. |
| PR lifecycle | **#621 open; currently Draft** | Mark Ready and Project #5 Review only after updated evidence and all exact-head checks pass. |
| Integration | **Not merged** | Individual task work stays on `bluent-v3`; never merge to Dev/main/stable/2.x or publish packages/deploy. |

## Known acceptance boundaries

- A static HtmlRenderer test does not prove browser keyboard interaction or layout; the separate 88/88 real-browser matrix does.
- Browser-emulated `forced-colors: active` is not native Windows Contrast Themes; the latter now has separate 16/16 native evidence.
- A screen-reader accessibility tree snapshot is not spoken evidence; the NVDA run now records actual speech events separately.
- VoiceOver and Narrator on other platforms are not claimed.
- Figma component variants document visual states; the delegated parity audit records the actual design/source alignment. No independent designer signature or pixel-diff certification is claimed.
- The task is unreleased and stays isolated on `bluent-v3`; do not merge to `Dev`/main or publish NuGet packages.
