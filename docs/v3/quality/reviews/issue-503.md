# Issue #503 — DrawingCanvas responsive FitToViewport migration acceptance review

## Final integration state

- Issue #503: Closed on 2026-12-16 at 05:15:29 UTC; GitHub Project #5 Status: Done.
- PR #677 merged into `bluent-v3` on 2026-12-16 at 05:15:12 UTC.
- Final PR head: `08098436694eb3bf77608759117c48e95b0f8062`.
- Merge commit: `fb100dd6810bcbd98de43d40929ccce9d7d51cc7`.
- Exact-final-head GitHub Actions: **9/9 workflows successful**.
- Real Compatibility Browsers run: **27 successful / 3 conditional skips / 0 failures** (30 jobs total). The three skips are unrelated conditional matrix entries for DataPager, HierarchyTreeBrowser and AppBusyIndicator; they are not DrawingCanvas Fit failures.
- Hosted Release solution tests: **817/817 passed**, 0 failed / 0 skipped; full Release builds with warnings-as-errors: **0 warnings / 0 errors**.
- The v3 extension is merged but unreleased. No Dev/main/stable/2.x branch, NuGet publication, stable release, tag or deployment was changed.

## Public API and migration contract

**Classification: additive DrawingCanvas method plus explicit async-disposal interface implementation; no existing API removal or signature change.**

- Add `DrawingCanvas.FitToViewportAsync(double padding = 32): Task<bool>`. The padding value is a finite, non-negative CSS-pixel inset; invalid values throw `ArgumentOutOfRangeException`.
- The method requires an interactive, measurable SVG viewport. Empty/unmeasurable or unusably large bounds return `false` without claiming success.
- The fit computes one bounded, uniform scale and translation and writes the existing `_scale` / `_pan`. `ScreenToDiagram` and `DiagramToScreen` continue to use the same inverse transform; no CSS outer transform, second renderer or Runner-only path is introduced.
- Bounds cover root and nested diagram/boundary elements, shape stroke extents, connector endpoints and routed waypoints, and default marker extents. Nested traversal uses reference identity to protect repeated/cyclic model references.
- `DrawingCanvas` now implements `IAsyncDisposable` so the JS module, viewport `ResizeObserver` and `DotNetObjectReference` can be released together. The compiled JSON API inventory records the additive method; `IAsyncDisposable` is separately reviewed/reflection-tested because that serializer does not represent the interface implementation.
- The method does not add a toolbar UI or a new component parameter, event, enum, service or public JavaScript API. The Diagram showcase composes its own native keyboard-focusable/touch-operable Fit button.
- A successful fit observes the SVG viewport with `ResizeObserver` and re-fits after genuine responsive dimension changes. Explicit user pan/zoom exits auto-fit; invoking Fit again re-enables it.
- The released 2.x Diagram API, docs, packages and default branches remain unchanged.

## Geometry, responsive behavior and lifecycle

- Fit uses the actual SVG viewport size and the existing DrawingCanvas coordinate pipeline. It preserves correct diagram/screen transform inverses after applying the new scale/translation.
- The extent calculation includes negative origins, finite root/nested shapes, boundaries, strokes, connector endpoints, waypoints and marker extents. Empty, non-finite, unmeasurable and over-constrained cases do not return a false success.
- Repeated ResizeObserver notifications do not stack independent handlers. Explicit pan/zoom disconnects or suspends the auto-fit response until a new explicit Fit operation.
- Async component disposal disconnects the observer, disposes the interop module and releases the .NET callback reference. A disconnected InteractiveServer circuit is treated as normal teardown rather than a fatal error.
- The canvas remains responsible for drawing and coordinate transforms. The consumer remains responsible for composing the button, its accessible name and placement in application UI.

## Verification and retained evidence

- Current #424 worktree focused `DrawingCanvasFitToViewportTests`: **6/6 passed** (Release, no restore).
- Exact-final-head hosted workflows: **9/9 successful**.
- Hosted Release solution suite: **817/817**, 0 failed / 0 skipped; full Release build: **0 warnings / 0 errors**.
- Real Compatibility Browsers run: **27/30 jobs successful; 3 unrelated conditional skips; 0 failures**.
- Generic Edge/WebAssembly compatibility job: **101/101 checks passed**. This is the whole job's compatibility result, not the FitToViewport-specific assertion count.
- Dedicated `edge-wasm-fit-to-viewport.json` feature probe: **12/12 passed** on Edge/WebAssembly. It records responsive fit, viewport resize re-fit, explicit pan/zoom opt-out and reactivation, negative-origin/nested/connector geometry, marker/stroke extents, fit padding and failure/cleanup behavior. This dedicated Fit probe is retained for Edge/WASM only; Chrome, Edge/Server and Chrome/Server are not represented as equivalent Fit-specific runs.
- The same Edge/WASM job also exercises browser zoom / viewport changes (including 200% and 400% zoom), no horizontal overflow, and interop cleanup. Those job-level checks are distinct from the 12 Fit-specific assertions.
- API migration review compares compiled Release metadata before/after the final candidate: 140 types, 860 properties and 204 methods in the accepted snapshot; exactly one new `DrawingCanvas.FitToViewportAsync(Double): Task<Boolean>` method, with no changed/removed prior methods, properties, constructors, events or component types. `IAsyncDisposable` is recorded separately because the compiled JSON inventory does not serialize implemented interfaces.
- The owned Penpot Bluent v3 Design System Page 97 board `98b14eb3-7de9-80c9-8009-1a0ff0321426` is titled “Diagram · Responsive FitToViewport · #503 · ENGINEERING PROPOSAL”. It is an editable engineering proposal, not independent human designer sign-off, screenshot pixel-diff approval or proof of final product-design acceptance.
- No physical touchscreen, native Windows Contrast Themes, or spoken Narrator/NVDA/JAWS/VoiceOver acceptance is claimed. Browser pointer/touch emulation is not physical-device acceptance.

## Acceptance decision

The final PR and issue are merged/closed; the actual Project #5 status is Done. The additive API, geometry, resize observation and disposal contract are documented and covered by focused tests plus the retained Edge/WASM feature probe. Residual evidence limits are explicit: Fit-specific live browser assertions are Edge/WASM only, and Penpot is an engineering proposal rather than human design sign-off. This closes M128's DrawingCanvas contribution to Issue #424; Issue #424 remains In progress and PR #745 remains Draft.