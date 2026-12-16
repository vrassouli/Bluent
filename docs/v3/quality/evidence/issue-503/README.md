# Issue #503 — FitToViewport evidence

Branch: v3/issue-503-fit-to-viewport
Target: bluent-v3
Dependency: #488 / PR #650 merged into bluent-v3 (8bed05164cdda3863612dcdb787b6a12ad2fa508).
Design: Penpot Bluent v3 Design System, page 97, board 98b14eb3-7de9-80c9-8009-1a0ff0321426 (ENGINEERING PROPOSAL, not human sign-off).

## Automated verification

| Check | Result |
| --- | --- |
| Focused Fit geometry/API tests | **6/6 passed** |
| Full RegexSampleGeneratorTest project | **798/798 passed** |
| Bluent.UI.Diagrams Release build | **0 warnings / 0 errors** |
| Bluent.UI.Demo.Pages Release build | **0 warnings / 0 errors** |
| Full Bluent.sln Release build (-m:1, warnings as errors) | **0 warnings / 0 errors** |
| JavaScript syntax (fitToViewport.js, browser probe) | **Passed** |
| v3 docs contract | **0 findings** |
| v3 Skill contract | **0 errors** |
| Markdown link validation | **487 files checked** |
| Public API inventory audit | **Passed** |
| git diff --check | **Passed** |

Focused cases: public API/default argument/async disposal, negative and positive geometry with stroke extents, fit centering and padding, nested diagram containers and boundary nodes, connector waypoint geometry, empty/unmeasurable/too-large content, and horizontal line geometry.

## Browser/runtime acceptance

**12/12 assertions passed** on 2026-12-15 using Microsoft Edge headless CDP against the real Blazor WebAssembly Debug demo host (/components/diagrams). No runtime exceptions were observed.

| Assertion | Result |
| --- | --- |
| Desktop viewport 1440px — full model within 40px inset | Pass |
| Mobile viewport 390px — full model fits after resize | Pass |
| Mobile viewport 320px — full model fits after resize | Pass |
| Mobile 320px page horizontal overflow | None |
| Fit action — named member of accessible Toolbar | Pass |
| Toolbar roving Tab stop and ArrowRight focus to Fit | Pass |
| Visible keyboard focus on Fit | Pass |
| Real pointer pan in empty SVG area | Pass |
| Pan exits auto-fit and remains after viewport resize | Pass |
| Explicit Fit re-centers and re-enables auto-fit | Pass |
| RTL viewport containment | Pass |
| Touch-emulated activation of Fit action | Pass |

Evidence files:
- runtime/edge-wasm-fit-to-viewport.json
- runtime/edge-wasm-fit-to-viewport.png

The browser run is Edge + WebAssembly in a local Debug host; Chrome and InteractiveServer matrices remain unrun. Touch is browser emulation, not physical-device touch. Spoken screen-reader output, native Windows Contrast Themes and screenshot pixel-diff certification are not claimed.

## AI-performed review record

- Scope reviewed: public API compatibility, transform/pointer mapping, bounds enumeration and edge cases, ResizeObserver behavior, async JS interop lifecycle, keyboard/Toolbar semantics, responsive/RTL demo, docs, migration and task Skill.
- Findings fixed: recursively include nested model containers and boundary nodes; include connector waypoints even when aggregate boundary is unusable; include marker/stroke extents; return false when a model cannot fit above minimum safe scale; exit auto-fit on actual pan/zoom; harden observer/module teardown and import/disposal races; retain the base demo render lifecycle.
- Blocking findings: none in the performed source, test and Edge/WebAssembly review.
- Exact reviewed implementation commit: ea21583e2b8588a5183f2b837717ddd69b6793a0 (PR #677 head at review).
- Residual evidence limits: Chrome/InteractiveServer runtime cells, physical-device touch, spoken AT, native contrast mode, independent human design sign-off and screenshot pixel-diff review.

2.x source/docs, Dev/main, stable NuGet packages, tags and deployments remain untouched.
