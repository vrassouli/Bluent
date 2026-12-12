# Bluent v3 Tree — Issue #477 task Skill

> **Completed and squash-merged into `bluent-v3` via PR #630 on 2026-12-12 (merge commit `a168592359f9dce45d21f57dc0093d69fd202ce4`). Issue #477 is closed and Project #5 is Done. This remains unreleased v3 work; the current 2.x Tree reference remains authoritative for released consumers.** Use this Skill only for the Bluent v3 Tree implementation delivered by issue #477.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/477
- Canonical v3 reference: ../../../docs/v3/components/tree.md
- Design/API contract: ../../../docs/v3/design/TREE-DESIGN-AND-API-CONTRACT.md
- Source/API/asset inventory: ../../../docs/v3/design/TREE-API-ASSET-INVENTORY.md
- Migration M64: ../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md
- Evidence and AI review: ../../../docs/v3/quality/evidence/issue-477/README.md
- Owned Penpot: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, Page 86; boards f7ee29a8-1f36-8010-8008-15f1b0944167, f7ee29a8-1f36-8010-8008-15f1b659f783, f7ee29a8-1f36-8010-8008-15f1bc701137 (AI REVIEWED · DELEGATED, not human sign-off).
- Source: src/Bluent.UI/Components/TreeComponent/, src/Bluent.UI/Components/TreeComponent/TreeKeyboardInterop.cs, src/Bluent.UI.Scripts/src/Tree/TreeKeyboard.ts, src/Bluent.UI/Styles/Components/_tree.scss.
- Demo: /components/trees, src/Bluent.UI.Demo.Pages/Pages/Components/Trees.razor.
- Server fixture: /compatibility/trees-server.
- Renderer tests: tests/RegexSampleGeneratorTest/TreeRenderSemanticsTests.cs.
- Browser runner/probe: scripts/quality/run_v3_tree_browser.ps1, scripts/quality/probe_v3_tree_browser.mjs.

## API guardrails

- Preserve the source-backed direct parameter surface of Tree and TreeItem; do not add a public selection model, SelectedItem, ItemsProvider, Virtualize, density/size API, or new cascade modes without a separate maintainer decision.
- TreeCheckboxMode is None, Independent, Cascade, CascadeDown, CascadeUp.
- Tree.Items and TreeItem.Items are read-only registered-child views, not parameters. SharedContext remains a CascadingParameter, not a direct Parameter.
- The root must have consumer-supplied aria-label or aria-labelledby.
- Focus, activation/navigation and nullable checkbox state are different concepts. Do not infer aria-selected from focus or checked state.
- Root role is tree; each item is treeitem; nested child list is group; only branches expose aria-expanded; hierarchy items expose one-based aria-level, aria-posinset, aria-setsize.
- Keep exactly one visible treeitem in the Tab order. The visual Checkbox is not a second Tab stop/AT control; the owning treeitem exposes aggregate aria-checked.
- LTR Right opens/enters and Left closes/returns; physical meanings reverse in RTL. ArrowUp/Down, Home/End, Enter, Space-in-checkbox-mode and locale-aware type-ahead remain tree-owned. Tab is never trapped.
- TreeItem links preserve native Href/Target. ItemTemplate is presentational; do not put independent interactive controls inside a treeitem.
- DnD remains consumer-data-owned. Reject self/descendant drops, preserve root sibling insert-after, await callbacks and detach event subscriptions on reparent/disposal.
- Do not change DndContext public API: it is shared with other components.
- No async child provider or accessible virtualization is implemented. Never claim that a nested Virtualize<TItem> alone is accessible Tree virtualization.

## Verification

Run from the repository root:

~~~powershell
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~TreeRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
pwsh -NoProfile -File scripts/quality/run_v3_tree_browser.ps1 -Mode WebAssembly -Browser Edge
pwsh -NoProfile -File scripts/quality/run_v3_tree_browser.ps1 -Mode WebAssembly -Browser Chrome
pwsh -NoProfile -File scripts/quality/run_v3_tree_browser.ps1 -Mode Server -Browser Edge
pwsh -NoProfile -File scripts/quality/run_v3_tree_browser.ps1 -Mode Server -Browser Chrome
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py
git diff --check
~~~

The 2026-12-12 local browser matrix passes 98/98 assertions: 25/25 in each WebAssembly cell and 24/24 in each production-published InteractiveServer cell. Server runs include SignalR WebSocket 101 and dynamic active-node removal/focus restoration. Browser-emulated forced-colors/reduced-motion and Chromium AX roles do not replace native Windows Contrast Themes or spoken screen-reader acceptance. Hosted CI passed 68/68 checks on reviewed head `d5a58fe87c2a85c11379a0943a956507fd08fd67`; PR #630 was squash-merged into `bluent-v3` at `a168592359f9dce45d21f57dc0093d69fd202ce4`. See the evidence log for precise boundaries.

## Workflow and branch isolation

- This is a one-issue exception for Tree #477 only, recorded in #477 and #552. Do not resume adjacent Epic #416 queue work.
- Implementation was isolated on `v3/issue-477-tree`; PR #630 targeted `bluent-v3` and was squash-merged. The remote and local task branch were deleted after merge.
- Never merge/cherry-pick to Dev/main/stable/2.x, publish stable NuGet, release or deploy as part of this task.
- Project #5 Status is `Done`; issue #477 is closed after PR #630 merged into `bluent-v3`.
