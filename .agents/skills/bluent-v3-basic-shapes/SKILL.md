# Bluent v3 Basic Shapes — Issue #489

> **Completed and integrated:** PR [#671](https://github.com/vrassouli/Bluent/pull/671) merged into `bluent-v3` on 2026-12-15 (final PR head `d2804b2b84b10106819b3c6bb42f7126ac72a3bd`, merge commit `ef2d92ea31eec46173d81ed0449a2bc65a46b12b`). Issue [#489](https://github.com/vrassouli/Bluent/issues/489) is closed and Project #5 Status is `Done`. This is v3 integration only, not a stable 2.x or NuGet release. Existing 2.x Diagram Shapes documentation and consumer Skill remain authoritative for released packages.

## Sources of truth
- Issue #489; one-issue queue exception in #552.
- Canonical reference: docs/v3/components/basic-shapes.md.
- Design/API: docs/v3/design/BASIC-SHAPES-DESIGN-AND-API-CONTRACT.md.
- API inventory: docs/v3/design/BASIC-SHAPES-API-ASSET-INVENTORY.md.
- Owned Penpot Page 102 in Bluent v3 Design System: page 98b14eb3-7de9-80c9-8009-19c7e0e0de71; three board IDs in the design contract. All are engineering design drafts.
- Source: src/Bluent.UI.Diagrams/Components/Circle.cs, Line.cs, Rect.cs and Elements/Basic/.
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/BasicShapes.razor, /components/basic-shapes.
- Tests: tests/RegexSampleGeneratorTest/DiagramRenderSemanticsTests.cs.

## Boundaries
- Historical task branch: `v3/issue-489-basic-shapes`; its PR #671 was merged into `bluent-v3`. This completed issue does not authorize changes to Dev/main/stable/v2.x, package publication or deployment. Future changes require a newly scoped issue/branch.
- Exception in #552 applies to #489 only and does not resume wider Component Lab queue.
- #488 / PR #650 owns DrawingCanvas, Diagram, shared models, ElementHost, pointer/keyboard/selection/focus tools, and dynamic parameter synchronization. Do not reimplement.
- Preserve Circle/Line/Rect direct parameters and SVG behavior. Do not invent Name, AriaLabel, Selected, Disabled, OnClick, Size, Theme, dash-array or selection-style parameters.
- No new public API, component-specific JS, toolbar, persistence or theme resolution.

## API and behavior
- Circle required Cx/Cy/R (double); optional StrokeWidth (double?), Fill/Stroke (string?).
- Line required X1/X2/Y1/Y2 (double); optional StrokeWidth, Fill, Stroke.
- Rect required Width/Height (double); optional X/Y/Rx/Ry/StrokeWidth (double?), Fill/Stroke (string?).
- Each requires cascading DrawingCanvas, creates one model at initialization, synchronizes later parameters through OnParametersSet and removes the model on disposal.
- Rect.X/Y nullable; model bounds treat missing origin as zero. Rx/Ry are independent SVG radii.
- No general non-finite/negative geometry validation. EditorRequired is not runtime validation; consumer validates domain data.
- Fill/Stroke/StrokeWidth are caller-controlled SVG values; no automatic token/theme substitution.

## Accessibility and visual ownership
ElementHost owns focusable named SVG group, focus ring and selection visuals. DrawingCanvas owns surface name and keyboard/pointer dispatch. Forced-colors uses system Highlight. RTL changes surrounding UI only; geometry and endpoint order remain invariant. Use existing host tokens only.

## Verification
Run focused DiagramRenderSemanticsTests, Bluent.UI.Diagrams Release build, Demo.Pages Release build, full solution Release build/test, docs/Skill/Markdown contract scripts, and git diff --check. Then exercise /components/basic-shapes in a real browser: live updates, 390px and desktop, Light/Dark, LTR/RTL, focus, console/network and disposal. Browser emulation is not native OS Contrast Themes or spoken NVDA/Narrator/VoiceOver evidence.
## Local interactive demo verification — 2026-12-15

The showcase is hosted by src/Bluent.UI.Demo (Blazor WebAssembly). For local interactive verification, build and run its Debug configuration with the Debug index base path /; the SSR host is static and does not validate event binding. The Release published base path is /Bluent/, so opening a Release app at / can produce misleading boot/download failures.

The dedicated Edge run on VHD-PC4 verified live Circle/Line/Rect parameter changes, keyboard focus visibility, desktop and 390px responsive layout, and the app-level Dark/RTL modes. BasicShapes.razor.css is the page-scoped styling source; keep the CSS isolated to the showcase and avoid introducing global tokens or component APIs for demo-only layout work.
## Completion record — 2026-12-23 audit

- PR #671 final head: `d2804b2b84b10106819b3c6bb42f7126ac72a3bd`; merged into `bluent-v3` as `ef2d92ea31eec46173d81ed0449a2bc65a46b12b` on 2026-12-15.
- Exact-head hosted checks: **47 successful, 3 conditional skips, 0 failed**. Skipped entries were unrelated AppBusyIndicator, DataPager and HierarchyTreeBrowser jobs.
- Issue #489 closed on 2026-12-15; actual Project #5 Status is `Done`.
- Current Issue #424 source-head revalidation (`65d95fcc2ccc6d18df17d8f18c2668286f6e3a85`): DiagramRenderSemanticsTests **16/16**; `Bluent.UI.Diagrams` and Demo.Pages Release builds each **0 warnings / 0 errors**; full Release solution build **0 warnings / 0 errors**; full Release test suite **1108/1108**, 0 failed / 0 skipped.
- `Circle.cs`, `Line.cs` and `Rect.cs` have no source changes after the #489 merge. Later `BasicShapes.razor` changes are separately owned by #537 (Line segment hit-testing) and #538 (Rect initial resize delta), not by #489.
- The VHD-PC4 Edge browser review remains historical evidence dated 2026-12-15: live Circle/Line/Rect parameter updates, 921×920 desktop and 390×844 mobile, app-level Dark/RTL, keyboard focus visibility and clean diagnostics after a hard reload. This session did not reproduce a new browser run; it revalidated current builds/tests. Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, human design sign-off and pixel-diff certification remain unclaimed.

The task-specific design boards remain `ENGINEERING DESIGN DRAFT`: implementation/design-to-code review does not convert them into independent human designer approval.