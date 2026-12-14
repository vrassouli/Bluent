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
