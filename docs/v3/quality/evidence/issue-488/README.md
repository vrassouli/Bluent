# Issue #488 - evidence log

## Scope and isolation

- Issue #488, Epic #416, sequence 61/66.
- Branch: v3/issue-488-diagram, based on bluent-v3.
- PR target: bluent-v3 only.
- Narrow maintainer exception: #488 only; recorded in #552. The wider post-first-18 queue remains paused.
- Design: Penpot Page 97, four editable boards listed in the design/API contract. AI-authored engineering proposal, not independent human signature or pixel-diff approval.

## Findings and remediation

| Finding | Remediation |
| --- | --- |
| AllowDrag activation was commented out and coupled to AllowPan registration. | Drag and pan flags now activate a shared dispatcher independently and the Diagram drag tool checks each capability. |
| Internal tool registration/removal did not have one lifecycle owner. | Canvas activation owns Register; deactivation/disposal calls Unregister and releases handlers. |
| Pointer-cancel/leave and active-tool replacement could commit temporary changes. | Pointer-up is the commit boundary; cancel/leave/unregister rolls back drags, pan, marquee, ink, connector and node previews. |
| Primitive wrappers applied only initial parameters. | Circle, Line and Rect synchronize parameter values on later parameter sets. |
| Drawing style properties did not notify the element host. | DrawingElementBase visual/selection properties now notify on change. |
| CursorLocation removed PointerMove twice and left PointerOut subscribed. | Dispose detaches PointerMove and PointerOut exactly. |
| Resize cancellation did not restore the original point. | ElementSelection cancel/dispose restores the original updatable point. |
| Diagram node preview was recorded in history too early and negative dimensions could drift. | Node preview remains provisional until pointer-up; geometry uses an immutable start point and one final command. |
| Drawing-tool unregistration and marquee pointerleave did not consistently cancel previews. | ElementDrawingToolBase has an unregister cleanup hook; Circle/Line/Rect/Diamond drawing tools cancel on unregister; marquee leave cancels. |

## Initial local verification (before base sync)

| Verification | Result | Notes |
| --- | --- | --- |
| Focused Diagram renderer/source tests | 12/12 passed, including drawing-tool unregister rollback and marquee leave-cancellation | Rerun after latest test addition. |
| Bluent.UI.Diagrams Release build | Pass, 0 warnings / 0 errors | dotnet build src/Bluent.UI.Diagrams/Bluent.UI.Diagrams.csproj --configuration Release --no-restore -warnaserror |
| Bluent.UI.Demo.Pages Release build | Pass, 0 warnings / 0 errors | dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror |
| Full test suite | Pass, 725/725, zero failures or skips | `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore -p:NoWarn=NU1900` |
| Full solution Release build | Pass, 0 warnings / 0 errors | dotnet build Bluent.sln --configuration Release --no-restore -warnaserror -p:NoWarn=NU1900 |
| NuGet vulnerability audit | External feed unavailable | api.nuget.org vulnerability metadata could not be retrieved. NU1900 was suppressed only for the local full-suite and full-solution build verification; no dependency or package version was changed. |
| Chrome browser smoke (Release-built local demo) | Pass, limited scope | `/components/drawing-canvases` and `/components/diagrams` loaded in isolated Chrome; no console/page errors after the DrawingCanvases load. |
| Mobile viewport | Pass, limited scope | Both routes inspected at 390×844; no visible element extended beyond the viewport horizontally. |
| Semantic toolbar interaction | Pass, limited scope | Rectangle and Circle tool buttons were invoked by accessible role/name; no pointer-drag gesture was performed. |
| Native OS forced colors / contrast | Not yet run | Open. |
| Spoken screen-reader / assistive technology | Not yet run | Open. |
| Pixel-diff visual parity | Not yet run | Penpot boards are editable proposals; no pixel-diff certification. |

The initial local Chrome smoke verified both demo routes, accessible names, semantic tool selection and 390×844 horizontal containment. The exact-head follow-up below adds real mouse-drag drawing and Undo/Redo checks. It still does not claim exhaustive touch/pointer-cancel coverage, a keyboard graph editor, native OS contrast or spoken assistive technology.

Existing 2.x docs, packages, stable branches, NuGet assets and deployments remain untouched. No release or deployment is authorized by #488.

## Rebased exact-head verification (2026-12-14)

- Tested task head: `98b5f1d8abfb3b878401ad7d6fe8ade09ca6b2c0`, rebased onto `bluent-v3` head `a6bd1d4bea28485ea4d08e8a1bc4eeddac0e4cd3`. The migration-ledger collision was resolved without dropping AudioCapture #485: AudioCapture remains M73 and Diagram / DrawingCanvas is M74. Three-way merge tree is clean; branch working tree is clean.
- Full Release test project after rebase: **730/730 passed, zero failures, zero skips**. Focused Diagram tests: **12/12 passed**. `Bluent.UI.Diagrams` and `Bluent.UI.Demo.Pages` Release builds: **0 warnings / 0 errors**. The Demo application Debug build used for the local runtime smoke also passed with **0 warnings / 0 errors**.
- Repository contracts after rebase: v3 docs **0 findings**; Skills contract **7 reviewed files / 0 errors**; Markdown links **443 files checked**; `git diff --check` clean. The local NuGet vulnerability metadata endpoint was unavailable; NU1900 was suppressed for local test/build verification only. No package version was changed.
- Exact-head hosted workflows on `98b5f1d8`: [Baseline Quality Gate run 49231551234](https://github.com/vrassouli/Bluent/actions/runs/49231551234) **success**; [Real Compatibility Browsers run 49231557007](https://github.com/vrassouli/Bluent/actions/runs/49231557007) **success** (DataPager skipped by its matrix condition); [Public Component Census run 49231562366](https://github.com/vrassouli/Bluent/actions/runs/49231562366) **success**, including compiled CLR export baseline and frozen API guard.
- Local Chrome Debug-host smoke on `http://127.0.0.1:6235`: both `/components/drawing-canvases` and `/components/diagrams` loaded. DrawingCanvas exposed the named `Freeform drawing canvas` group and named Pointer, Area selection, Line, Rectangle, Circle and Ink tools; Rectangle and Circle controls were successfully selected by semantic role/name. On a 390x844 viewport, DrawingCanvas LTR and RTL layouts stayed within the viewport; RTL mirrored the toolbar and canvas host geometry.
- Diagram exposed the named `Interactive diagram editor` group and command toolbar. At 390x844, its responsive toolbar moved secondary commands behind `More commands` without horizontal overflow; RTL mirrored toolbar placement and editor geometry without horizontal overflow. At 375, 360 and 320 CSS-pixel widths, the toolbar collapsed extra commands into `More commands`; at 320, the Connector tool was present as a menu item, opened from `More commands`, selected, and the menu closed. The demo app-shell's top `Right-to-left layout` switch/label extends to x=380.4 at 375/360/320; this is outside the Diagram/DrawingCanvas component and remains a separate demo-shell responsive limitation. At 390px, the top switch fits.
- The first local browser pass verified semantic tool selection and Overflow menu routing. The exact-head follow-up below adds real mouse drag gestures on both demo components and verifies their Undo/Redo history. It is not a full pointer-cancel, touch, pan, drag-selected-node or keyboard-only graph-editing matrix.
- **Native OS forced-colors / High Contrast, spoken screen-reader / assistive-technology behavior, and reviewed screenshot pixel-diff parity remain unverified.** These are not inferred from DOM snapshots or browser layout checks.

The Demo host used for this local smoke was stopped after verification. No source or generated output was left modified by the local host workaround. Existing 2.x docs, packages, stable branches, NuGet assets and deployments remain untouched; no merge or release was performed.
## Final exact-head follow-up (2026-12-14)

- Current task head: `fa7cc0c54315bcc4f9e9387a8c50aec3c3f217ea` (`docs(v3): record exact-head Diagram acceptance evidence` plus the rebased implementation). PR #650 targets `bluent-v3`; merge tree is clean.
- Hosted checks on this exact head: **55 check runs — 54 success, 1 skipped (DataPager), 0 failed**. [Baseline Quality Gate #49239902549](https://github.com/vrassouli/Bluent/actions/runs/49239902549), [Real Compatibility Browsers #49239902546](https://github.com/vrassouli/Bluent/actions/runs/49239902546) (attempt 2), [Documentation Contract #49239902544](https://github.com/vrassouli/Bluent/actions/runs/49239902544), [Skill Routing #49239902644](https://github.com/vrassouli/Bluent/actions/runs/49239902644), [Menu Runtime #49239902545](https://github.com/vrassouli/Bluent/actions/runs/49239902545), [Firefox Portal Lab #49239902551](https://github.com/vrassouli/Bluent/actions/runs/49239902551), [WebKit Portal Lab #49239902682](https://github.com/vrassouli/Bluent/actions/runs/49239902682), [Component Lab Pilot #49239902577](https://github.com/vrassouli/Bluent/actions/runs/49239902577), and [Local Package Boundary #49239902571](https://github.com/vrassouli/Bluent/actions/runs/49239902571) all succeeded. The compatibility matrix's latest attempt passed **Edge / WebAssembly 100/100 checks, 0 errors**. Native Chromium site zoom passed at 200% (10/10; viewport 628px, document width 620px, zero overflow) and 400% (10/10; viewport 314px, document width 310px, zero overflow); scoped browser cleanup reported 11/11 and 16/16 processes terminated, zero remaining. The prior attempt passed its application assertions but failed in the QA process-cleanup stage; rerunning the failed job completed successfully.
- Local Chrome Debug-host pointer follow-up on `http://127.0.0.1:6235`: a real desktop mouse drag created a Rectangle in `/components/diagrams`; Undo removed it and Redo restored it. The same real-pointer sequence created a Rectangle in `/components/drawing-canvases`; Undo removed it and Redo restored it. These were desktop pointer actions, not `HTMLElement.click()` or synthetic DOM-only tests. The host was stopped after verification.
- Design review: exported and visually inspected the four editable boards on owned Penpot page 97 — Anatomy/API (`1af586cb-2d33-8029-8009-178837448051`), Interaction states (`1af586cb-2d33-8029-8009-178839c8568a`), Model/connectors (`1af586cb-2d33-8029-8009-17883c6cd89b`), and Responsive/accessibility (`1af586cb-2d33-8029-8009-17883ecf7cb2`). The API boundary, external toolbar ownership, selection/move/pan/zoom states, nested model and connector composition, RTL coordinate invariance, and light/dark/forced-color design targets were compared with source and runtime. All four boards are visibly labelled **ENGINEERING PROPOSAL**: this is a delegated AI design/engineering review, not independent human designer sign-off or pixel-diff certification.
- Remaining evidence limits: native Windows OS High Contrast/forced-colors mode and spoken screen-reader testing were not run; a complete keyboard graph-editing model is intentionally not claimed; touch, pointercancel/pointerleave and full pan/drag-selected-node gesture coverage are not exhaustive; screenshot pixel-diff approval is not available. At 375/360/320 CSS-pixel widths the demo app-shell's top RTL switch/label extends beyond the viewport; the Diagram and DrawingCanvas surfaces/toolbars themselves were contained, and the shell issue remains outside these component implementations.

No existing 2.x docs, packages, stable branches, NuGet assets or deployments were changed. No merge, publication or deployment was performed.
## Final native Windows High Contrast verification (2026-12-14)

- Ran on the actual VHD-PC4 Windows 11 host (build **28000**) and its installed **High Contrast Black** scheme, not browser DevTools emulation. Native `SystemParametersInfoW(SPI_GETHIGHCONTRAST)` reported the pre-test flags `126` (High Contrast off). Enabled the OS mode with `SPI_SETHIGHCONTRAST` (flags `127`) for the verification, then restored flags **126** and re-read the API to confirm High Contrast was off again. The selected scheme remained **High Contrast Black**; no persistent OS accessibility setting was left changed.
- Opened both local Bluent Debug demo routes in dedicated Chrome: `/components/diagrams` and `/components/drawing-canvases`. Actual Windows High Contrast styling was visible on both: the OS black background/contrast palette replaced normal theme colours; readable text, links and toolbar control boundaries remained visible.
- On `/components/diagrams`, after selecting the Pointer tool and advancing keyboard focus through the page, the SVG editor surface showed a visible system Highlight focus outline. The named `Interactive diagram editor` group and named toolbar controls remained present in the browser accessibility snapshot.
- On `/components/drawing-canvases`, actual Windows UI Automation exposed the named `Freeform drawing canvas` group and named Pointer, Area selection, Fill color, Stroke color and Stroke thickness controls. UIA focus on Pointer tool followed by real Windows Tab key input traversed Fill color, Stroke color, Stroke thickness and then the canvas SVG host; the native screenshot showed the canvas focus outline in the active High Contrast scheme.
- The native focus checks prove visibility/focus routing for these two SVG hosts under High Contrast Black. They do **not** prove spoken screen-reader output or full keyboard-only graph editing. Narrator exists on the host but was not running; no NVDA or speech-viewer/audio-capture tool was available, so spoken AT remains unverified.
- Browser diagnostics on the DrawingCanvas route recorded **three network 404 responses**. The diagnostics interface did not expose the requested resource URLs, and it did not report a JavaScript page exception. This is retained as a separate unresolved static-resource diagnostic rather than attributed to Diagram/DrawingCanvas rendering; the host was stopped and port 6235 was confirmed closed.
- No source, generated asset or branch other than the two evidence documents was changed by this native test. The working tree was clean before this documentation update; the temporary Debug host was stopped and the native Windows accessibility setting was restored.

## Current final-head hosted CI (2026-12-14)

- Exact current task head before this evidence-only update: `9d8602878b477d14b82fd445680a481a71433fdc`. GitHub reported **54 check runs: 53 success, 1 skipped (DataPager), 0 failed**.
- [Real Compatibility Browsers run 49250337714](https://github.com/vrassouli/Bluent/actions/runs/49250337714) completed successfully: **30/30 jobs completed; 29 success and DataPager skipped by its matrix condition; zero failures**. Chrome/Edge × WebAssembly/InteractiveServer and the component-specific Switch, TextField, NumericField, Dialog, RadioGroup, SelectField and Label Info cells succeeded.
- On the same SHA, Baseline Quality Gate #49250337782, Public Component Census #49250337861, Local Package Boundary #49250337981, Documentation Contract #49250337776, Skill Routing #49250337734, Menu Runtime #49250337820, Firefox Portal Lab #49250337923, WebKit Portal Lab #49250337809, and Component Lab Pilot #49250337967 all succeeded.

The remaining non-CI limits are spoken AT, independent human design approval/pixel-diff parity, exhaustive touch/cancel/pan gestures, and the separately noted three generic DrawingCanvas-route 404 diagnostics. This PR is ready for review, not a claim that those evidence classes have been completed.
## Native keyboard Delete action probe (2026-12-14)

- On the Diagram demo, created a Rectangle with a real mouse drag, switched to Pointer, and clicked the node to select it. Pressed the actual Windows `Delete` key while focus was on the selected node; the node disappeared. Invoked the demo's Undo command and confirmed the Rectangle returned. This verifies the existing `AllowDelete` / `DiagramDeleteElementsTool` keyboard action and its command history path.
- This is intentionally a **pointer-selected node + keyboard Delete** test. It does not show that nodes can be discovered, selected, traversed or moved solely with Tab/Arrow keys. There is no complete roving-focus or non-visual graph-navigation model, and no spoken screen-reader announcement was tested.
- The Debug host used for this probe was stopped; localhost port 6235 was confirmed closed. Working tree and remote task branch were clean at the start of this evidence-only update.
## Post-base-advance rebase verification (2026-12-14)

- Rebased the complete seven-commit #488 task branch onto the latest `bluent-v3` base **`a6e726513df9f2d9801c3b73aa4b3d4e0d47c32a`** (AppBusyIndicator #490 evidence commit). The merge-base of the rebased task HEAD and `origin/bluent-v3` equals the base HEAD. Working tree is clean; no conflict markers remain.
- Preserved migration ordering without overwriting adjacent work: **M73 AudioCapture #485**, **M74 AppBusyIndicator #490**, **M75 Diagram / DrawingCanvas #488**. The test project retains both `Bluent.UI.Utilities` and `Bluent.UI.Diagrams` references.
- On rebased implementation/evidence HEAD **`167bcafcc0522575e57dfa6d623642510343a026`**: full test project **738/738 passed**, 0 failures / 0 skips; focused Diagram tests **12/12 passed**; `Bluent.UI.Diagrams` and `Bluent.UI.Demo.Pages` Release builds **0 warnings / 0 errors**.
- Updated-base documentation verification: v3 docs contract **0 findings**; Skills contract **7 reviewed files / 0 errors**; local Markdown links **447 files checked**; `git diff --check` clean. The full test project increased from 730 to 738 because the new base contributes additional tests; no prior #488 tests were removed.
- Local NuGet vulnerability metadata was unavailable; `NU1900` was suppressed for the local test/build commands only. No package/dependency version was changed. The new rebased SHA requires a fresh push and exact-head hosted CI; earlier hosted CI results belong to the previous pre-rebase SHAs and are retained as historical evidence only.
- Native High Contrast and native Delete evidence recorded above was gathered before the AppBusyIndicator-only base advance; the #488 source and tests were replayed without source conflicts. Spoken screen-reader output, complete keyboard-only graph navigation, exhaustive touch/cancel/pan gestures, visual pixel-diff parity and independent human designer sign-off remain unclaimed.
