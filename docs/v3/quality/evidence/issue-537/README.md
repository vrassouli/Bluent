# Issue #537 — Line evidence ledger

> **Completed and merged into bluent-v3 via PR #716 on 2026-12-20** (merge commit 7d3513949b32a49c2c78a435b53e671ffe265d87; final PR head bc56e481a3f4381ae64fe4e5398f547c089f2e2a). Issue #537 is Closed and Project #5 Status is Done. Exact hosted CI: 54 success / 7 skipped / 0 failures. Native OS Contrast Themes and spoken screen-reader acceptance have not been performed.

## Source/API and ownership audit

- Reviewed src/Bluent.UI.Diagrams/Components/Line.cs and src/Bluent.UI.Diagrams/Elements/Basic/LineElement.cs.
- The public API remains exactly seven direct parameters: required X1, Y1, X2, Y2 (double, EditorRequired) and optional StrokeWidth (double?), Fill and Stroke (string?). No new public API, CSS token, JS asset or package dependency is introduced.
- DrawingCanvas owns viewport, hit-testing, selection order, pointer/keyboard dispatch. ElementHost owns the named focusable SVG group, accessible label, focus ring and selection presentation. The SVG line stays presentational.
- /components/basic-shapes already exposes every Line parameter, live updates, a dark-surface instance and an RTL host; no duplicate product showcase was added.
- The main Basic Shapes canvas now opts into single selection so the existing live preview can exercise the shared selection contract. The selection hint documents the existing canvas-owned Enter/Escape behavior.

## Editable design provenance

Owned Penpot file: **Bluent v3 Design System**, b64f6665-c9ab-80b5-8008-c4ac99d9d000.

Dedicated page: **131 · Line anatomy, hit-testing & accessibility · #537 · DRAFT**, ece5d74f-da10-808d-8009-1f368614d490.

- Anatomy/API board: ece5d74f-da10-808d-8009-1f3801ab8580.
- Geometry/hit-testing board: ece5d74f-da10-808d-8009-1f37142a1a66.
- Accessibility/RTL/themes/responsive board: ece5d74f-da10-808d-8009-1f3716ca3b0f.

All three editable boards were exported from Penpot and visually inspected. They remain **ENGINEERING DESIGN DRAFT**; no human designer sign-off or final delegated design acceptance is claimed. The geometry board records the implemented tolerance and separates shared Circle/Rect behavior from Line.

## Implemented hit-test correction

DrawingCanvas.GetShapesAt now projects the pointer onto the finite Line segment, clamps to endpoints, handles zero-length segments as a point and compares Euclidean distance. Non-finite geometry is rejected. The diagram-space tolerance is:

12 CSS px / canvasScale + max(0, StrokeWidth ?? 1) / 2

The additional 12 CSS-pixel pointer slop remains stable across canvas scale, with half the SVG stroke width included. Selected-element-first ordering is preserved; Circle/Rect retain their original AABB checks. SelectionPadding remains selection-handle geometry and is not repurposed for pointer hit-testing.

## Automated verification

| Check | Result |
| --- | --- |
| Line component contract / renderer / hit-test tests | **23/23 passed** |
| Existing Diagram rendering regression tests after the runtime change | **16/16 passed** |
| Full Release solution tests | **1,057/1,057 passed** |
| Full Release solution build | **0 warnings / 0 errors** |
| Release production-published SSR host | Build succeeded with warnings as errors |
| v3 docs contract | **PASS · 0 findings** |
| v3 Skills contract | **PASS · 8 reviewed files / 0 errors** |
| Markdown local links | **PASS · 640 Markdown files** |
| git diff --check | **PASS** |

## Real-browser/runtime evidence

The same 17 checks run on all four combinations below. The two browser probes use the live shared Basic Shapes component and check named/focusable SVG host ownership, Enter/Escape, pointer hits near/on/off the Line, live X1/Stroke/StrokeWidth changes, invariant endpoint order under RTL, desktop and 390px/320px layouts, dark/RTL specimens and browser emulation of forced-colors/reduced-motion. InteractiveServer runs use the production-published SSR host and wait for the actual interactive circuit readiness marker.

| Browser / host | Result | Evidence |
| --- | ---: | --- |
| Edge · WebAssembly | **17/17** | runtime/edge-wasm.json, runtime/edge-wasm.png |
| Chrome · WebAssembly | **17/17** | runtime/chrome-wasm.json, runtime/chrome-wasm.png |
| Edge · InteractiveServer | **17/17** | runtime/edge-interactive-server.json, runtime/edge-interactive-server.png |
| Chrome · InteractiveServer | **17/17** | runtime/chrome-interactive-server.json, runtime/chrome-interactive-server.png |

Across all four reports: **68/68 checks passed, zero runtime exceptions and zero network failures**. The QA-owned temporary browser processes were cleaned up after each run.

The browser pointer scenarios use the live default canvas scale. Zoom invariance at 0.5×/1×/2× is covered by focused renderer/hit-test tests, not by a browser-driven zoom gesture. Browser forced-colors and reduced-motion checks are emulated media states; they are not native Windows Contrast Themes, and they do not establish behavior under a spoken screen reader. No NVDA, Narrator or VoiceOver speech acceptance is claimed. The screenshots and DOM checks are not a pixel-diff or formal design sign-off.

## AI review and residual limits

The delegated review record is maintained in [issue-537.md](../../reviews/issue-537.md) and records the exact implementation commit, criteria, findings and decisions. It is an AI-performed review, not human designer or maintainer approval.

Hosted PR #716 is merged and exact-head CI is complete (54 success / 7 skipped / 0 failures). The 68/68 browser assertions above are separate local live-runtime evidence, not a hosted four-cell matrix.

## Branch and release boundary

Task branch v3/issue-537-line, created from bluent-v3 at fcbe99d94831a6f7374b6ca12440d90ca3e30e25. PR target is bluent-v3. Existing stable Dev/main/2.x branches, released packages, tags and deployments remain untouched. No package publication, release or deployment is in scope.

## 2026-12-24 — Hosted merge closeout

PR #716 merged into bluent-v3 as 7d3513949b32a49c2c78a435b53e671ffe265d87 from final head bc56e481a3f4381ae64fe4e5398f547c089f2e2a. Exact hosted CI: **54 success / 7 skipped / 0 failures**; Issue #537 is Closed and Project #5 is Done. The earlier hosted-CI-pending statement was a pre-PR checkpoint and is superseded. The retained 68/68 browser matrix remains separate local runtime evidence. Native OS contrast and spoken AT remain unverified.