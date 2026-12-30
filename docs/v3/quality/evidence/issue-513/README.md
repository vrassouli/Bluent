# Issue #513 - CardContent verification and review evidence

> **Completed and integrated:** PR [#680](https://github.com/vrassouli/Bluent/pull/680) merged Issue #513 into `bluent-v3` on 2026-12-16 (head `c4a3f1664e44defe0daecfcf5ec7453bd3722379`; merge `aedf7fc17c8d9fde6289fa533c9b3eb745392d83`). Issue #513 is closed and Project #5 Status is `Done`. This is unreleased v3 integration, not a NuGet release. The records below distinguish local build/tests, real-browser emulation, hosted CI, and native-platform validation.

## Scope and sources

- Source: src/Bluent.UI/Components/CardComponent/CardContent.razor(.cs).
- Parent Card: issue #452, merged into bluent-v3.
- Design: Bluent v3 Design System Penpot page 107, four editable boards and two actual parent-context Variant Containers; IDs are listed in docs/v3/design/CARDCONTENT-DESIGN-AND-API-CONTRACT.md.
- Demo: /components/card-contents (InteractiveAuto). CardContentShowcase.razor is shared with /compatibility/card-content-server (production InteractiveServer).
- Renderer tests: tests/RegexSampleGeneratorTest/CardContentRenderTests.cs (11 cases).
- Browser runner/probe: scripts/quality/run_v3_cardcontent.ps1 and probe_v3_cardcontent.mjs.

## Confirmed local checks

| Check | Result | Scope |
|---|---:|---|
| Focused CardContent HtmlRenderer/reflection tests | **11/11 passed** | Exact direct API; null/empty body; fragment order; inherited attributes; static/action/selectable/link/disabled parent semantics; all Card sizes and appearances |
| Demo.Pages Release build | **0 warnings / 0 errors** | InteractiveAuto route and shared showcase |
| Demo.SSR Release build | **0 warnings / 0 errors** | Production InteractiveServer compatibility route |
| Sass build | **Passed** | Existing Bluent UI stylesheet pipeline; no CardContent product stylesheet added |
| Browser probe syntax | **Passed** | Node syntax check |

## Real browser matrix

The same live component showcase was exercised via CDP in Chrome and Edge, using both the InteractiveAuto/WebAssembly host and a separately published production InteractiveServer host.

| Browser | Render mode | Assertions | Runtime errors | Failed network responses |
|---|---|---:|---:|---:|
| Chrome | WebAssembly | **24/24** | 0 | 0 |
| Edge | WebAssembly | **24/24** | 0 | 0 |
| Chrome | Production InteractiveServer | **24/24** | 0 | 0 |
| Edge | Production InteractiveServer | **24/24** | 0 | 0 |
| **Total** | **4 combinations** | **96/96** | **0** | **0** |

Each run stores a JSON report and four screenshots in its matching issue-513-{Browser}-{RenderMode} evidence directory. The reports are named BLUENT-CARDCONTENT-{Browser}-{RenderMode}-issue-513.json.

### Browser criteria covered

- Static Card is the group root; CardContent remains a plain div without role or tab stop. Child Button/Link descendants remain native and operable.
- Omitted/empty ChildContent produces no placeholder.
- Card size and appearance remain on the parent.
- Selectable Card retains parent checkbox role, checked state and keyboard focus; pointer, Space and emulated touch toggle the parent state.
- Link Card remains a native anchor; CardContent adds no nested link or focus stop.
- Disabled action stays disabled on the parent and never invokes its callback. Disabled link retains disabled link semantics without a navigable href.
- Browser accessibility tree contains the expected group, checkbox, native link and disabled-action roles/names.
- Persian RTL direction and language are retained, source/keyboard order is not reversed, and a long unbroken token does not cause horizontal overflow at 320px.
- Default Light/Dark scopes inherit parent foreground/surface. Excel's v3 semantic link token affects the caller-owned link while CardContent remains transparent to the parent surface.
- Browser-emulated forced-colors and reduced-motion are checked against system-color/shadow/transition behavior.
- Child Button click, Enter and Space behavior; no console/runtime exceptions and no unexpected HTTP failures.

Browser forced-colors, reduced-motion, and touch are browser-emulation results only. They are not native Windows Contrast Themes certification, physical touch-device acceptance, or spoken Narrator/NVDA/VoiceOver acceptance.

## Full-solution and hosted CI gates

Historical pre-merge M87 task-tree validation: full Bluent.sln Release build with warnings as errors succeeded with 0 warnings/0 errors; full solution Release tests passed **834/834** with 0 failed/0 skipped. Docs contract passed with 0 findings, Skills contract with 0 errors, Markdown link validation checked 510 files, Sass passed and git diff --check passed. Exact-head PR #680 hosted CI subsequently completed with **52 successes, 3 conditional skips and 0 failures**; PR #680 is merged and Issue #513 is closed / Project #5 Done.

## Delegated review and residual limits

The source/API review found that the existing one-parameter presentational wrapper and parent .card-content CSS already implement the intended product contract. No product API, component CSS, JavaScript, package or static-asset change was justified. This issue adds discoverability, an independent design record, focused composition examples, tests and acceptance evidence.

The Penpot boards are editable AI-authored engineering proposals, not independent human designer sign-off, final font approval or pixel-diff certification. Browser emulation and Chromium accessibility-tree inspection do not constitute native OS contrast themes or spoken screen-reader acceptance. Touch input was emulated, not tested on physical touch hardware.

### Rebased compatibility rerun

After rebasing `v3/issue-513-cardcontent` onto the then-current `origin/bluent-v3`, the generic compatibility runtime probe was rerun in all four browser/render-mode combinations. These tests complement, and are distinct from, the CardContent-specific 96/96 matrix above.

| Browser | Render mode | Assertions | Errors | Native browser zoom |
|---|---|---:|---:|---|
| Chrome | InteractiveServer | **101/101** | 0 | 200%: 10/10; 400%: 10/10 |
| Edge | InteractiveServer | **101/101** | 0 | 200%: 10/10; 400%: 10/10 |
| Chrome | WebAssembly | **101/101** | 0 | 200%: 10/10; 400%: 10/10 |
| Edge | WebAssembly | **101/101** | 0 | 200%: 10/10; 400%: 10/10 |
| **Total** | **4 combinations** | **404/404** | **0** | **All cells passed** |

Each combination retains the complete JSON report, native zoom JSON, browser screenshots and tile-layout evidence in `rebased-compatibility/{Browser}-{RenderMode}/`. All four JSON reports record 101 passing checks and zero errors. This rerun did not reproduce the earlier hosted Edge/InteractiveServer failure. The exact-head hosted PR #680 run completed successfully: **52 successes, 3 conditional skips, 0 failures**.