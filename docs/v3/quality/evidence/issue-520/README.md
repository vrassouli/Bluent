# Issue #520 — TreeItem acceptance evidence

> **Completed and integrated:** PR [#681](https://github.com/vrassouli/Bluent/pull/681) merged Issue #520 into `bluent-v3` on 2026-12-16 (final head `6f5ed42246a5dc29ae4dedc6d181bcd3ab865a92`; merge `41a42985da7702c1d1c7e4209d866bef907d4f75`). Issue #520 is closed and Project #5 Status is `Done`. This is unreleased v3 integration, not a stable 2.x/NuGet release.

## Scope

- Independent TreeItem row design/reference and runnable dedicated showcase.
- Preserve the child-component relationship with Tree; no standalone root or duplicate keyboard/focus owner.
- Preserve the source-backed direct API; no new public parameter, JS module, token or dependency.
- Existing Tree family behavior from #477 is compatibility baseline, not automatically #520 route acceptance.

## Design

Owned editable Penpot file: Bluent v3 Design System (b64f6665-c9ab-80b5-8008-c4ac99d9d000).
Page 110 · TreeItem anatomy, states & ownership (9496bca2-43d8-8054-8009-1aaf5613399d).

| Deliverable | Node |
|---|---|
| Anatomy / API ownership | 9496bca2-43d8-8054-8009-1aaf563c8dd7 |
| States / themes / responsive | 9496bca2-43d8-8054-8009-1aaf57a48730 |
| Keyboard / ARIA / lifecycle | 9496bca2-43d8-8054-8009-1aaf9f4e158c |
| Native row-state variants | 9496bca2-43d8-8054-8009-1aafadd70f66 |

The three boards and row-state variants are editable AI-authored design deliverables for delegated review. They are not a human designer signature or pixel-diff certification.

## Source/API review

- Existing implementation: src/Bluent.UI/Components/TreeComponent/TreeItem.razor(.cs).
- Parent owner: src/Bluent.UI/Components/TreeComponent/Tree.razor(.cs).
- No TreeItem-specific defect was listed in closed #411 at task start.
- All 16 direct public parameters, cascades and read-only Items contract are inventoried in TREEITEM-API-ASSET-INVENTORY.md.
- New regression test: TreeItemForwardsAccessibleNameAndSafeAttributesButProtectsTreeOwnedSemantics in TreeRenderSemanticsTests.cs. It verifies aria-label / data-testid pass through, while parent-owned role, tabindex, hierarchy and state attributes cannot be overridden.
- Focused family suite: TreeRenderSemanticsTests, 8/8 passed.

## New-route browser acceptance

The same TreeItemShowcase component is rendered by /components/tree-items in WebAssembly and /compatibility/tree-items-server in a production-published InteractiveServer fixture. JSON reports and PNG captures are retained in runtime/.

| Renderer | Browser | Result | Additional evidence |
|---|---|---:|---|
| WebAssembly | Chrome | 17/17 | 0 failed, 0 application errors |
| WebAssembly | Edge | 17/17 | 0 failed, 0 application errors |
| Production InteractiveServer | Chrome | 18/18 | 0 failed, SignalR WebSocket 101, 0 application errors |
| Production InteractiveServer | Edge | 18/18 | 0 failed, SignalR WebSocket 101, 0 application errors |
| Total | | 70/70 | 0 failures |

Checks include five named trees and RTL root; one roving Tab stop per tree; hierarchy level/position/set size; nested groups; branch/leaf expanded semantics; checkbox semantics only in checkbox mode; no synthetic aria-selected; presentational ItemTemplate; native Href/Target; OnClick callback; Tree-owned Space checkbox toggle; 320px no document-level horizontal overflow; forced-colors and reduced-motion media emulation; Chromium accessibility tree roles; absence of JavaScript exceptions, application console errors and application HTTP errors.

The runner excludes only the known optional Debug hot-reload settings request /_framework/dotnet-browser-tools/hot-reload-settings.json; it does not ignore application route/API failures. Temporary browser processes and profiles were checked and cleaned after each run.

**Evidence boundaries:** forced-colors and reduced-motion are browser-emulated; Chromium AX role inspection is not spoken assistive-technology acceptance. Native Windows Contrast Themes, Narrator/NVDA/VoiceOver spoken output, touch hardware, exhaustive DnD gestures, screenshot pixel-diff and independent human design sign-off were not performed. The #477 parent Tree suite remains separate inherited family evidence.

## Verification

| Check | Result | Notes |
|---|---|---|
| Focused TreeRenderSemanticsTests | 8/8 passed | Includes TreeItem safe-attributes / structural-ARIA test. |
| Demo.Pages Release build | Passed | 0 warnings / 0 errors. |
| Demo.SSR Release build | Passed | 0 warnings / 0 errors. |
| Full Solution Release build | Passed | 0 warnings / 0 errors. |
| Full Solution Release tests | 824/824 passed | No skipped tests. |
| v3 docs contract | Passed | 0 findings. |
| v3 Skill contract | Passed | Passed. |
| Markdown links | Passed | Passed. |
| Public component inventory | Passed | 140 source candidates / 66 retrieval families, check mode. |
| git diff --check scoped to task files | Passed | Pre-existing generated Designer edits intentionally excluded. |

## AI-performed review

See AI-REVIEW.md for the delegated design/API, implementation, accessibility and test review, exact reviewed source revision and remaining limitations.
