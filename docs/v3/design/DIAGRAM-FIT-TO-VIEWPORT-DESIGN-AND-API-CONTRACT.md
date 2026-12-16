# Diagram / DrawingCanvas — FitToViewport contract (#503)

> Unreleased Bluent v3 extension. This contract belongs to Issue #503 and task branch v3/issue-503-fit-to-viewport, targeting bluent-v3. Existing 2.x source, docs, packages and default branches remain unchanged.

## Identity and design source

- Issue: [#503 — shared responsive FitToViewport and initial centering API](https://github.com/vrassouli/Bluent/issues/503).
- Dependency: [#488 — Diagram / DrawingCanvas](https://github.com/vrassouli/Bluent/issues/488), merged by PR #650 into bluent-v3.
- Package: Bluent.UI.Diagrams.
- Source: src/Bluent.UI.Diagrams/Components/DrawingCanvas.razor(.cs).
- Viewport interop: src/Bluent.UI.Diagrams/Interop/DrawingCanvasViewportInterop.cs and src/Bluent.UI.Diagrams/wwwroot/fitToViewport.js.
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/Diagrams.razor(.cs), route /components/diagrams.
- Focused tests: tests/RegexSampleGeneratorTest/DrawingCanvasFitToViewportTests.cs.
- Owned editable design: Bluent v3 Design System, Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 97 1af586cb-2d33-8029-8009-1788371578b7, proposal board 98b14eb3-7de9-80c9-8009-1a0ff0321426. Board is ENGINEERING PROPOSAL, not independent human designer sign-off or pixel-diff approval.

## Public method and behavior

DrawingCanvas exposes:

    public Task<bool> FitToViewportAsync(double padding = 32);

Padding is a non-negative finite number of CSS pixels. A successful call measures the actual rendered SVG element and applies a uniform scale and translation to the existing scale/pan values. This preserves the existing pointer transform: ScreenToDiagram and DiagramToScreen remain the inverse mapping used by hit testing and editing. No wrapper CSS transform, custom SVG renderer, Runner duplicate, or new component parameter is allowed.

The calculation:
1. Enumerates root drawing shapes and nested diagram/boundary containers using reference-identity visited tracking.
2. Unions finite shape boundaries and stroke extents.
3. Includes every finite connector start, end and waypoint; default DiagramConnectorBase marker extents are conservatively included. Waypoints remain eligible even if the connector aggregate boundary is invalid.
4. Computes min(availableWidth / contentWidth, availableHeight / contentHeight), with a maximum scale of 4 and a minimum safe scale of 0.005. Point/one-axis geometry is normalized to at least one model unit to avoid division by zero.
5. Centers the model in the measured viewport and commits only a finite transform.

Empty content, zero/unavailable viewport size, insufficient padding, invalid/unusable geometry or a model requiring a scale below the safe minimum returns false without reporting a successful fit. Invalid padding throws ArgumentOutOfRangeException.

After a successful fit, one ResizeObserver tracks the SVG viewport and recomputes the fit when its rendered dimensions change. User pan and zoom disable responsive auto-fit. A subsequent explicit Fit call recalculates and re-enables it. The observer, module and .NET callback reference are released on async component disposal, including safe handling of a disconnected InteractiveServer circuit.

The method requires an interactive browser render and a measurable SVG element. Static SSR/prerender cannot measure the viewport and returns false.

## Interaction, accessibility and responsive contract

- The canvas itself does not render toolbar controls. The consumer composes a native keyboard-focusable ToolbarButton with an accessible name.
- The same button is touch-operable; it invokes the method rather than applying CSS scaling.
- Viewport size is read from the SVG element's actual getBoundingClientRect(), not window.innerWidth, the outer page, or a fixed assumed width.
- Resize notifications are coalesced with requestAnimationFrame; duplicate/negligible dimensions are ignored.
- RTL affects surrounding toolbar/chrome only. Diagram x/y coordinates, connector endpoints and pan/scale transform remain physical graph coordinates and do not mirror.
- Empty/single-node, negative-origin, branched/cyclic, nested-container and waypoint geometry have isolated coverage.
- Selection/options overlays are consumer/editor UI; they do not define the model bounds.

## Acceptance evidence

The focused test suite covers:
- public method/default argument/async disposal contract;
- centering negative and positive model bounds inside requested padding;
- nested diagram containers and boundary nodes;
- connector waypoints outside the endpoint segment;
- empty/unmeasurable/too-large models;
- horizontal line geometry without divide-by-zero.

Live browser evidence for desktop 1440px and mobile 390/320px, resize after Fit, manual pan/zoom exit, RTL, keyboard focus and touch emulation must be recorded in docs/v3/quality/evidence/issue-503/README.md before the issue advances to Review. Browser touch emulation is not physical-device touch testing. No native spoken assistive-technology or independent design-owner approval is implied by automated checks.

## Compiled API migration review

The exact additive CLR signature and IAsyncDisposable lifecycle decision are recorded in [the #503 compiled API migration review](DIAGRAM-API-MIGRATION-REVIEW-503.md). The canonical compiled snapshot is regenerated only after the candidate diff is reviewed and remains scoped to the metadata fields it actually captures.

## Migration and release boundary

This is additive in the unreleased v3 API. Existing DrawingCanvas component parameters and model types remain unchanged. Consumers gain the optional method and responsive-fit behavior only when they explicitly call it. The internal JS module is not a public consumer API. The existing 2.x packages, docs, Dev, main, NuGet publication and deployments are not modified.
