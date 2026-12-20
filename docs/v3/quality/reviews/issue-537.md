# Line — AI-performed review (#537)

**Review type:** delegated AI technical, architecture, compatibility, design-contract and accessibility review. This is not a human code review, maintainer approval, independent designer sign-off, native contrast certification or spoken assistive-technology acceptance.

**Reviewed branch:** v3/issue-537-line (PR target: bluent-v3).

**Implementation commit reviewed:** 30fe89b5b9923db91cb4681a5f658820bdd88fdb.

**Base commit:** fcbe99d94831a6f7374b6ca12440d90ca3e30e25.

**Issue / Project:** [#537](https://github.com/vrassouli/Bluent/issues/537) · [Bluent Project #5](https://github.com/users/vrassouli/projects/5), status remains In progress pending the PR and exact-head hosted CI.

## Review scope and criteria

The exact implementation commit and its full staged diff were reviewed. The review covered:

- Existing source API, required metadata, component inheritance, cascading-canvas dependency, element registration/update/disposal.
- DrawingCanvas ownership of viewport transforms, hit-test query ordering, pointer/keyboard dispatch, selection and tools; ElementHost ownership of SVG group semantics, accessible name, focus and selection presentation.
- Line geometry for horizontal, vertical, diagonal, reversed and zero-length segments; segment-vs-AABB hit behavior; screen-space target stability; stroke width and floating-point overflow.
- Preservation of Circle/Rect hit-testing behavior and selected-first ordering.
- Basic Shapes live parameter updates, selection capability, dark specimen, RTL specimen and responsive host sizing.
- Keyboard/focus semantics, RTL coordinate invariance, browser forced-colors/reduced-motion emulation, responsive layout and both Blazor hosting models.
- Fluent-aligned API simplicity, documentation, migration inventory, Skill, changelog, discoverability and retained QA evidence.
- Penpot design artifact provenance and implementation parity against the current component/demo behavior.

## Findings and dispositions

| Severity | Finding | Disposition |
|---|---|---|
| High | DrawingCanvas.GetShapesAt used an axis-aligned Boundary.Contains for Line. Diagonal bounding boxes admit false-positive hits away from the segment; horizontal, vertical and zero-length segments also have degenerate bounds and lack a usable screen-space pointer target. | Fixed. Line now uses closest-point projection onto the finite segment, clamped to both endpoints, and Euclidean distance. The 12 CSS-pixel hit radius is divided by canvas scale and half of non-negative SVG stroke width is added. Circle and Rect retain the prior AABB path. |
| Medium | Squared distance/tolerance arithmetic can overflow even for finite double inputs. An infinite comparison threshold could incorrectly accept unrelated points. | Fixed. Line endpoint, pointer, vector, segment-length square, tolerance square and final distance square are checked for finite values. Focused regression LineHitTestingRejectsOverflowingToleranceAndDistanceArithmetic pins the behavior. |
| Medium | The Basic Shapes live preview used the default SelectionMode.None; pointer/keyboard selection could not be demonstrated there even though the canvas and host already owned the interaction contract. | Fixed in the showcase by enabling single selection and adding a short instruction for focus, Enter and Escape. No Line-specific dispatcher or keyboard API was added. |
| Low | Early evidence/discovery copy lagged the final browser results and had duplicate changelog headings. The docs review also found a stale source-file line-ending difference during an intermediate edit. | Fixed before this review record. Changelog headings were restored/deduplicated, discovery and migration summaries now reflect current counts, and the C# source files retain their original CRLF/BOM format. |

No unresolved blocking technical, public-API, geometry, lifecycle or browser-interaction finding remains in the reviewed implementation commit.

## Architecture and compatibility decisions

- Line keeps exactly seven direct parameters: required X1, Y1, X2, Y2 (double, EditorRequired) and optional StrokeWidth (double?), Fill and Stroke (string?). No new Line parameter, event, callback, public method, service, theme resolver, CSS token, JS asset or package dependency is introduced.
- Line continues to register one LineElement with the cascading DrawingCanvas, update that same model on parameter changes and remove it on disposal.
- The inner SVG line stays presentational. ElementHost continues to provide the named, focusable role=group; Line does not add a second role/tab stop or duplicate keyboard listener.
- Canvas scale, coordinate transforms, selection order and pointer/keyboard dispatch remain canvas-owned. The 12 CSS-pixel slop is converted to diagram coordinates; selected-first ordering is preserved.
- Circle/Rect keep their prior Boundary.Contains behavior. SelectionPadding remains reserved for selection handles.
- The existing Basic Shapes showcase is reused; no duplicate component showcase route is introduced.
- No released 2.x API, asset, package, Dev, main, stable branch, tag or deployment is changed. The work remains unreleased on the isolated v3 task branch.

## Design and accessibility review

Owned Penpot file: **Bluent v3 Design System**, b64f6665-c9ab-80b5-8008-c4ac99d9d000.

Dedicated page: **131 · Line anatomy, hit-testing & accessibility · #537 · DRAFT**, ece5d74f-da10-808d-8009-1f368614d490.

Editable boards:
- Anatomy/API: ece5d74f-da10-808d-8009-1f3801ab8580.
- Geometry/hit-testing: ece5d74f-da10-808d-8009-1f37142a1a66.
- Accessibility/RTL/themes/responsive: ece5d74f-da10-808d-8009-1f3716ca3b0f.

The three boards were exported from Penpot and visually inspected. The source API/ownership, the live showcase, the segment hit-test formula and the host group semantics are aligned with the contract. All boards remain **ENGINEERING DESIGN DRAFT**; no human designer approval is implied.

Keyboard Enter/Escape, the named focusable host group, RTL endpoint invariance, dark/RTL specimens and responsive layouts are checked in the actual browsers. Forced-colors and reduced-motion are browser-emulated states only. No native Windows Contrast Themes session, spoken NVDA/Narrator/VoiceOver test, formal screenshot pixel-diff or human design sign-off is claimed.

## Verification evidence

| Verification | Result |
|---|---:|
| Line API/lifecycle/rendering/hit-test suite | **23/23 passed** |
| Existing Diagram rendering regression suite | **16/16 passed** |
| Full Release solution build with warnings as errors | **0 warnings / 0 errors** |
| Full Release solution tests | **1,053/1,053 passed** |
| v3 documentation contract | **0 findings** |
| v3 Skill contract | **7 reviewed files / 0 errors** |
| Markdown local-link check | **640 Markdown files passed** |
| git diff --check / staged whitespace | **passed** |

Real-browser assertions use the live shared Basic Shapes component. Each report contains 17 assertions covering the named/focusable SVG host, near/on/off-segment pointer selection, focus, Enter/Escape, live X1/Stroke/StrokeWidth updates, endpoint invariance in RTL, desktop/mobile layout at 390px and 320px, dark/RTL specimens and browser media emulation.

| Browser / hosting model | Result | Retained evidence |
|---|---:|---|
| Edge · WebAssembly | **17/17** | ../evidence/issue-537/runtime/edge-wasm.json and .png |
| Chrome · WebAssembly | **17/17** | ../evidence/issue-537/runtime/chrome-wasm.json and .png |
| Edge · production-published InteractiveServer | **17/17** | ../evidence/issue-537/runtime/edge-interactive-server.json and .png |
| Chrome · production-published InteractiveServer | **17/17** | ../evidence/issue-537/runtime/chrome-interactive-server.json and .png |

Across the four cells: **68/68 browser assertions passed**, with zero runtime exceptions and zero network failures; QA-owned browser processes were cleaned up after every run. Browser-driven zoom gestures are not part of these probes; 0.5x/1x/2x scale invariance is verified by focused tests.

## Residual acceptance gates

1. Exact-head hosted GitHub CI must be obtained after the branch is pushed and its PR is created. This AI review does not claim remote CI has run.
2. The Penpot page remains Engineering Design Draft. A human design sign-off is not claimed.
3. Native OS contrast and spoken screen-reader acceptance, and formal screenshot pixel-diff, were not performed. The retained browser checks are real DOM/runtime interaction checks plus browser media emulation.

The implementation-level technical findings above are resolved. The branch must remain in Project #5 **In progress** until its bluent-v3 PR and exact-head CI are available; move it to **Review** only when those are ready. Do not mark the issue Done until the PR is accepted and merged into bluent-v3. No merge, release, package publication, tag or deployment is authorized by this review.
