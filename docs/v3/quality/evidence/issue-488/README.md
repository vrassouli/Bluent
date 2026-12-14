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

## Current local verification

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

The local Chrome smoke verifies that both demo routes load, that the toolbar and named canvas host are present in the accessibility tree, that Rectangle/Circle controls can be selected semantically, and that 390×844 layouts have no horizontal overflow. It does not certify a complete browser matrix, pointer/touch drawing gestures, keyboard-only node editing, RTL runtime, native OS contrast or spoken assistive technology.

Existing 2.x docs, packages, stable branches, NuGet assets and deployments remain untouched. No release or deployment is authorized by #488.

## Rebased exact-head verification (2026-12-14)

- Tested task head: `98b5f1d8abfb3b878401ad7d6fe8ade09ca6b2c0`, rebased onto `bluent-v3` head `a6bd1d4bea28485ea4d08e8a1bc4eeddac0e4cd3`. The migration-ledger collision was resolved without dropping AudioCapture #485: AudioCapture remains M73 and Diagram / DrawingCanvas is M74. Three-way merge tree is clean; branch working tree is clean.
- Full Release test project after rebase: **730/730 passed, zero failures, zero skips**. Focused Diagram tests: **12/12 passed**. `Bluent.UI.Diagrams` and `Bluent.UI.Demo.Pages` Release builds: **0 warnings / 0 errors**. The Demo application Debug build used for the local runtime smoke also passed with **0 warnings / 0 errors**.
- Repository contracts after rebase: v3 docs **0 findings**; Skills contract **7 reviewed files / 0 errors**; Markdown links **443 files checked**; `git diff --check` clean. The local NuGet vulnerability metadata endpoint was unavailable; NU1900 was suppressed for local test/build verification only. No package version was changed.
- Exact-head hosted workflows on `98b5f1d8`: [Baseline Quality Gate run 49231551234](https://github.com/vrassouli/Bluent/actions/runs/49231551234) **success**; [Real Compatibility Browsers run 49231557007](https://github.com/vrassouli/Bluent/actions/runs/49231557007) **success** (DataPager skipped by its matrix condition); [Public Component Census run 49231562366](https://github.com/vrassouli/Bluent/actions/runs/49231562366) **success**, including compiled CLR export baseline and frozen API guard.
- Local Chrome Debug-host smoke on `http://127.0.0.1:6235`: both `/components/drawing-canvases` and `/components/diagrams` loaded. DrawingCanvas exposed the named `Freeform drawing canvas` group and named Pointer, Area selection, Line, Rectangle, Circle and Ink tools; Rectangle and Circle controls were successfully selected by semantic role/name. On a 390x844 viewport, DrawingCanvas LTR and RTL layouts stayed within the viewport; RTL mirrored the toolbar and canvas host geometry.
- Diagram exposed the named `Interactive diagram editor` group and command toolbar. At 390x844, its responsive toolbar moved secondary commands behind `More commands` without horizontal overflow; RTL mirrored toolbar placement and editor geometry without horizontal overflow. At 375, 360 and 320 CSS-pixel widths, the toolbar collapsed extra commands into `More commands`; at 320, the Connector tool was present as a menu item, opened from `More commands`, selected, and the menu closed. The demo app-shell's top `Right-to-left layout` switch/label extends to x=380.4 at 375/360/320; this is outside the Diagram/DrawingCanvas component and remains a separate demo-shell responsive limitation. At 390px, the top switch fits.
- Browser actions verified semantic tool selection and Overflow menu routing only. **No pointer/touch drag gesture or keyboard-only graph editing was performed**. Earlier limited Chrome smoke evidence remains as noted above; this local Debug-host run is additional evidence, not a replacement for the hosted compatibility matrix.
- **Native OS forced-colors / High Contrast, spoken screen-reader / assistive-technology behavior, and reviewed screenshot pixel-diff parity remain unverified.** These are not inferred from DOM snapshots or browser layout checks.

The Demo host used for this local smoke was stopped after verification. No source or generated output was left modified by the local host workaround. Existing 2.x docs, packages, stable branches, NuGet assets and deployments remain untouched; no merge or release was performed.
