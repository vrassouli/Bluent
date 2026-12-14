# Issue #492 — MdiTab / MdiTabList quality evidence

**Status:** implementation and delegated AI engineering review in progress · unreleased. Draft PR [#659](https://github.com/vrassouli/Bluent/pull/659) targets `bluent-v3`. Source and full local verification were run on commit `1669074412681a5a6ee8695803137f32a1c7b73b`; the PR currently points to that commit. Hosted PR checks were still queued/in progress at the time of this evidence snapshot; only `Evidence policy / source and docs`, `v3-skills`, and `Source and family snapshot` had completed successfully. Do not treat this snapshot as CI acceptance.

## Scope and source changes

- Preserve the public MDI component and abstraction surfaces in `Bluent.UI.Utilities`.
- Make `MdiTab.Dispose()` safe when no `MdiTabList` is cascaded; keep the command-manager event subscription synchronized with the current parameter and detach it idempotently.
- Copy the consumer-supplied dynamic `Parameters` dictionary before injecting `CommandManager`, so the caller's dictionary is not mutated.
- Correlate open document event args and rendered tabs by `TabId`, not list-index coincidence; preserve selection when an inactive document is closed and select a valid neighbor when the active one closes.
- Marshal service and command event renders through the Blazor dispatcher and ignore late notifications after disposal.
- Keep service notifications behind an internal-only `IMdiServiceEvents` contract; the public `IMdiService` surface is unchanged.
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
| `Bluent.UI.Demo.Pages` Release build | Pass | 0 warnings / 0 errors on the recorded local build. |
| `TabListRenderSemanticsTests` + `MdiTabRenderSemanticsTests` | Pass | 13/13 focused tests; includes a toolbar-item regression for manager replacement on the same document and event unsubscription on disposal. |
| Full Release solution test suite | Pass | 749/749 tests. |
| Full Release solution build | Pass | 0 warnings / 0 errors with `-warnaserror`. |
| Compiled public API contract | Pass | 26/26 checks; public API baseline matches compiled assemblies. |
| v3 docs / Skills / Markdown link contracts | Pass | 0 docs findings, 7 Skills reviewed with 0 errors, 455 Markdown files checked. |
| TypeScript bundle | Pass | `npm run build --prefix src/Bluent.UI.Scripts`. |
| Sass component styles | Pass | `npm run build:scss --prefix src/Bluent.UI`; existing Dart Sass deprecation warnings are emitted by the legacy Sass pipeline. |
| Chrome / InteractiveServer browser probe | Pass | Local SSR host launched with `dotnet run --configuration Release` under the Development launch profile; viewport 320×800 and 390×844; 8 open documents, no visible item crosses viewport bounds, overflow menu selection activates the matching primary document for repeated component types. This is not a production-published host. |
| Keyboard / overflow interaction | Pass | ArrowRight moves focus without activation; Enter activates; Home/End + Enter select first/last; Escape closes More; close removes active/inactive/final documents and selects a valid remaining document. The browser snapshot API used here does not expose `document.activeElement`, so post-close focus restoration is not independently claimed. |
| Document command / dirty state | Pass | Document-specific Increase action updates its own counter and marks only its tab dirty. |
| Dynamic document parameters | Pass | After opening `parameterized-doc`, mutate `DocumentName` in the supplied dictionary and call `TabItemStateHasChanged()`; tab title and document heading update without closing/reopening. |
| Dynamic command-manager replacement | Pass | Replace the manager in the supplied dictionary and call `TabItemStateHasChanged()`; tab dirty marker clears on the new manager while document counter state remains; a subsequent command marks it dirty again. A focused regression also asserts the toolbar item detaches both handlers from the old manager, subscribes both to the new one on the same document, and releases them on disposal. |
| Light/dark and LTR/RTL | Pass | Chrome InteractiveServer at 390×844; dark theme uses the existing theme surface/foreground roles, and RTL mirrors the tab strip plus More trigger without clipping. Native OS forced-colors acceptance remains separate and pending. |
| Production-published InteractiveServer | Pending | Current probe used the local Development launch profile with Release-configuration binaries. |
| Chrome WebAssembly / Edge | Pending | WebAssembly and Edge exact-head probes remain to be run. |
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

- Re-run final focused/full tests and compiled API contracts on the exact commit before requesting Review.
- Release builds for Utilities, Demo.Pages and Demo.SSR and the full solution build/test results are recorded above.
- Exercise `/mdi` in a real browser: fixed and unique IDs, tab switching, dirty state, per-document toolbar, closing active/inactive through tab and service, final-document close, overflow movement/menu selection, ArrowRight/Home/End/Enter/Escape, focus after close, and 390px composition.
- Verify exact browser/renderer/source SHA, console diagnostics, AX structure and screenshots in both WebAssembly and production InteractiveServer where available.
- Inspect Penpot board implementation parity and retain the actual page/board mapping; no human designer sign-off, native OS contrast or spoken AT should be claimed unless directly observed.
- Run public compiled API/inventory, documentation/Skill link and source contracts; confirm released 2.x docs/source/packages remain unchanged.
