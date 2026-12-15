# Issue #492 — MdiTab / MdiTabList quality evidence

**Status:** implementation and delegated AI engineering review in progress · unreleased. Draft PR [#659](https://github.com/vrassouli/Bluent/pull/659) targets `bluent-v3`. The MdiTab implementation follow-up is `d7f99649e207f19e50822a0c9291df3d56a08fb6`; the task branch was refreshed against the current `bluent-v3` base in merge commit `f2a9813c82fd709a5701e13e83acbf2d9c628bf6`. The Production-published Chrome InteractiveServer probe passed **14/14** on 2026-12-15 against that merged head; it validates keyboard opening, Escape dismissal and focus restoration. Full Release solution tests were rerun after the base refresh (**778/778**) and the full solution build completed with **0 warnings / 0 errors**. Fresh hosted GitHub Actions on the merged head are pending. Chrome WebAssembly/Edge task-specific MDI probes, formal performance soak, native OS contrast/spoken AT, Penpot parity review and maintainer PR acceptance remain separate gates.

## Scope and source changes

- Preserve the public MDI component and abstraction surfaces in `Bluent.UI.Utilities`.
- Make `MdiTab.Dispose()` safe when no `MdiTabList` is cascaded; keep the command-manager event subscription synchronized with the current parameter and detach it idempotently.
- Copy the consumer-supplied dynamic `Parameters` dictionary before injecting `CommandManager`, so the caller's dictionary is not mutated.
- Correlate open document event args and rendered tabs by `TabId`, not list-index coincidence; preserve selection when an inactive document is closed and select a valid neighbor when the active one closes.
- Marshal service and command event renders through the Blazor dispatcher and ignore late notifications after disposal.
- Keep service notifications behind an internal-only `IMdiServiceEvents` contract; the public `IMdiService` surface is unchanged.
- Recalculate shared TabList Overflow after runtime tab add/remove and when layout-affecting tab text, icon or action parameters change. ResizeObserver alone is insufficient when children change but the host width stays constant.
- Give each MDI Tab a family-scoped internal identity record derived from `TabId` through the existing `Data` parameter so duplicate Overflow menu render trees select the corresponding primary tab rather than trusting their local render index.
- Add English and Persian localized names for document opening and close buttons.
- Render `Tab.Actions` outside the native tab button as a sibling control. Preserve the existing direct-child structure for tabs without Actions and keep wrapper/action as one Overflow item.

## Design provenance

Owned Penpot file **Bluent v3 Design System**, `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page **100 · MdiTab / MdiTabList · #492**, `cc9c0965-9d7a-8047-8009-18b34d4237d0`.

- Anatomy/API: `cc9c0965-9d7a-8047-8009-18b3f7b6db51`
- States/themes/responsive: `cc9c0965-9d7a-8047-8009-18b3fb69ec7e`
- Semantics/keyboard/lifecycle: `cc9c0965-9d7a-8047-8009-18b401c0f33e`

These are AI-authored engineering design boards for implementation review. They are not independent human designer sign-off or automated pixel-diff acceptance.

## Verification log

| Check | Result | Notes |
|---|---|---|
| `Bluent.UI.Utilities` Release build | Pass | 0 warnings / 0 errors on the recorded local build. |
| `Bluent.UI` Release build after dynamic Overflow remeasurement fix | Pass | 0 warnings / 0 errors. |
| `Bluent.UI.Demo.Pages` Release build | Pass | 0 warnings / 0 errors, including the shared `MdiWorkspace` demo. |
| `Bluent.UI.Demo.SSR` Release build | Pass | 0 warnings / 0 errors, including the production InteractiveServer acceptance route. |
| `TabListRenderSemanticsTests` + `MdiTabRenderSemanticsTests` | Pass | 13/13 focused tests; includes a toolbar-item regression for manager replacement on the same document and event unsubscription on disposal. |
| Full Release solution test suite | Pass | 778/778 tests after merging the current `bluent-v3` base at `f2a9813c`. |
| Full Release solution build | Pass | 0 warnings / 0 errors with `-warnaserror`. |
| Compiled public API contract | Pass | 26/26 checks; public API baseline matches compiled assemblies. |
| v3 docs / Skills / Markdown link contracts | Pass | 0 docs findings, 7 Skills reviewed with 0 errors, 471 Markdown files checked after the base refresh. |
| TypeScript bundle | Pass | `npm run build --prefix src/Bluent.UI.Scripts`. |
| Sass component styles | Pass | `npm run build:scss --prefix src/Bluent.UI`; existing Dart Sass deprecation warnings are emitted by the legacy Sass pipeline. |
| Chrome / InteractiveServer browser probe | Pass | Local SSR host launched with `dotnet run --configuration Release` under the Development launch profile; viewport 320×800 and 390×844; 8 open documents, no visible item crosses viewport bounds, overflow menu selection activates the matching primary document for repeated component types. This is not a production-published host. |
| Keyboard / overflow interaction | Pass | ArrowRight moves focus without activation; Enter activates; Home/End + Enter select first/last; Escape closes More; close removes active/inactive/final documents and selects a valid remaining document. The Production CDP probe below directly reads `document.activeElement` and confirms post-close focus restoration. |
| Document command / dirty state | Pass | Document-specific Increase action updates its own counter and marks only its tab dirty. |
| Dynamic document parameters | Pass | After opening `parameterized-doc`, mutate `DocumentName` in the supplied dictionary and call `TabItemStateHasChanged()`; tab title and document heading update without closing/reopening. |
| Dynamic command-manager replacement | Pass | Replace the manager in the supplied dictionary and call `TabItemStateHasChanged()`; tab dirty marker clears on the new manager while document counter state remains; a subsequent command marks it dirty again. A focused regression also asserts the toolbar item detaches both handlers from the old manager, subscribes both to the new one on the same document, and releases them on disposal. |
| Light/dark and LTR/RTL | Pass | Chrome InteractiveServer at 390×844; dark theme uses the existing theme surface/foreground roles, and RTL mirrors the tab strip plus More trigger without clipping. Native OS forced-colors acceptance remains separate and pending. |
| Production-published InteractiveServer | Pass | Release `dotnet publish`, `ASPNETCORE_ENVIRONMENT=Production`, Chrome CDP on merged source SHA `f2a9813c`; route `/compatibility/mdi-server`; **14/14 assertions**. See `chrome-production-interactive-server-report.json` and the three `chrome-production-mdi-*.png` captures. Covers the readiness marker after circuit render, fixed/duplicate IDs, independent documents, dynamic parameters, manager replacement/state preservation, 320px overflow and More menu, Escape, close-focus restoration and zero runtime/console/HTTP errors. |
| Chrome WebAssembly / Edge | Pending | WebAssembly and Edge task-specific MDI probes remain to be run; the 14/14 result above is Chrome Production InteractiveServer only. |
| Performance / open-close soak | Pending | Functional multi-document probes passed; no formal load-time, memory-retention or repeated open/close performance benchmark was run. |
| Native OS high-contrast and spoken assistive technology | Not claimed | Distinct acceptance evidence; browser emulation or HtmlRenderer is not a substitute. |

## Review findings and remediation

| Finding | Severity | Remediation |
|---|---|---|
| Popover-hosted MdiTab could dereference a missing parent in disposal/close/capture | High | Parent access is null-safe; service close is used if no parent list exists. |
| MdiTab mutated the caller's `Parameters` dictionary while injecting CommandManager | Medium | The dynamic component now receives a copy with the resolved manager. |
| MdiTabList selection relied on `_tabs` and `_openDocuments` matching by index | High | Selection/close map by `TabId`; close preserves the prior active ID or chooses a valid neighbor. |
| UI event handlers called `StateHasChanged` directly and had late-disposal risk | Medium | Notifications marshal through `InvokeAsync`, with idempotent disposal guards. |
| Tab.Actions rendered interactive close control inside native tab button | High | Shared TabList renders the action as a sibling control; wrapper remains one overflow item and the close button has a localized accessible name. |

## Remaining acceptance work

- Re-run final focused/full tests and compiled API contracts after the latest shared Overflow remeasurement change and record the exact tested source SHA.
- Release builds for Utilities, UI, Demo.Pages and Demo.SSR and the full solution build/test results are recorded above.
- Production InteractiveServer now covers fixed/unique IDs, multiple documents, dynamic parameters, manager replacement, document commands, 320px overflow/menu/Escape, active-tab close and actual focus restoration. Earlier Development-profile browser probes cover broader 390px, RTL, theme and keyboard behavior.
- Chrome WebAssembly and Edge remain to be tested on the final source SHA. Formal performance/open-close soak, native OS contrast and spoken AT remain separate acceptance gates.
- Inspect Penpot board implementation parity and retain the actual page/board mapping; no human designer sign-off, native OS contrast or spoken AT should be claimed unless directly observed.
- Run public compiled API/inventory, documentation/Skill link and source contracts; confirm released 2.x docs/source/packages remain unchanged.
