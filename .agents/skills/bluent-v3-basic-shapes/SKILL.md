# Bluent v3 Basic Shapes — Issue #489

> Applies only to v3/issue-489-basic-shapes, targeting bluent-v3. This is unreleased v3 work. Existing 2.x Diagram Shapes documentation and consumer Skill remain authoritative for released packages.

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
- Work only on v3/issue-489-basic-shapes, PR target bluent-v3. Never merge into Dev/main/stable/v2.x; do not publish packages or deploy.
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
