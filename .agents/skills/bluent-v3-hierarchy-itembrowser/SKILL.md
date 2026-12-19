# Bluent v3 HierarchyItemBrowser — Issue #539

> Active, unreleased v3 task branch: `v3/issue-539-hierarchy-item-browser` → `bluent-v3`. Use this Skill when implementing, reviewing or debugging the standalone file-browser composition. It is separate from the location-tree component in #491. The legacy 2.x docs and package remain authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/539
- Canonical reference: `docs/v3/components/hierarchy-item-browser.md`
- Design/API contract: `docs/v3/design/HIERARCHY-ITEM-BROWSER-DESIGN-AND-API-CONTRACT.md`
- Source/API inventory: `docs/v3/design/HIERARCHY-ITEM-BROWSER-API-ASSET-INVENTORY.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M104
- Evidence: `docs/v3/quality/evidence/issue-539/README.md`
- Owned Penpot: **Bluent v3 Design System**, Page 123 `0d7c2902-eb0f-8016-8009-1dc124ea528a`; anatomy `0d7c2902-eb0f-8016-8009-1dc12502e980`; state matrix `0d7c2902-eb0f-8016-8009-1dc1b01824ac`; accessibility/keyboard `0d7c2902-eb0f-8016-8009-1dc1b412e861`. These are AI-authored engineering boards, not human sign-off or pixel-diff certification.
- Parent location tree: `src/Bluent.UI.Utilities/Hierarchy/HierarchyTreeBrowser.razor(.cs)` and `.agents/skills/bluent-v3-hierarchy-treebrowser/SKILL.md`
- Source: `src/Bluent.UI.Utilities/Hierarchy/HierarchyItemBrowser.razor(.cs)`
- Demo: `/components/hierarchy-item-browsers`, `src/Bluent.UI.Demo.Pages/Pages/Components/HierarchyItemBrowsers.razor`
- Focused tests: `tests/RegexSampleGeneratorTest/HierarchyItemBrowserRenderSemanticsTests.cs`

## API and ownership

- Preserve existing parameters, callbacks, provider delegate, `Dialog` cascading fallback and `RefreshAsync()`. Add only the string parameters needed for accessible/localizable control labels, region labels and editor names documented in the canonical reference.
- `ReadHierarchyItemsDelegate` receives null for root data or a slash-separated child path. Normalize both slash and backslash separators to `/`; do not use platform-specific `Path.Combine` for the browser's logical path format.
- `HierarchyRootItem` represents an expandable branch; `HierarchyItem` represents a leaf. `Data` is opaque. Sibling names must be unique within a parent because there is no stable key parameter.
- `HierarchyItemBrowser` owns breadcrumb, Back/Forward/Up path state, current-path list, transient filename selection and callback invocation. The host owns persistence, authorization, error presentation and storage.
- The nested `HierarchyTreeBrowser`/shared `Tree` owns tree/treeitem/group roles, expansion and tree keyboard/roving focus. Never add duplicate keyboard or ARIA tree behavior in the parent.
- `ItemsList` stays `SelectionMode.None`; leaf names use Bluent Button with native button semantics. Tab reaches rows; native Enter/Space activate. A folder-button click with `detail=0` (the event expected from native keyboard activation) opens the folder, while a mouse single click does not navigate; mouse double-click opens folders or confirms files. Focus and selection must remain separate.
- `MustExist=true` requires an existing current-path filename; false requires a new name. Both compare using `StringComparison.OrdinalIgnoreCase`.
- New/Rename/Delete controls are present only when their callback is supplied. This is capability-by-presence, not access control; consumers must authorize every operation on the server/domain boundary.
- On path navigation, refresh the current provider list and location tree. Back/Forward preserve navigation history; choosing a new path clears forward history. Root breadcrumb must be derived from current path and never retain stale previous segments.
- Delete must invoke only `OnDeleteItem`; it must not enter the rename editor. After successful callbacks, refresh the current path from the consumer provider.
- Keep `AdditionalAttributes` on the browser root. Give the nested path selector, location tree, current item region, toolbar buttons and edit controls localized accessible names. Announce empty state with a polite status region.
- Use logical responsive layout. Keep data/path sequence stable under RTL. No custom JS keyboard manager, storage/authorization service, global token, component stylesheet, package or font/icon asset is allowed in this issue.
- Do not claim paging, cancellation, virtualization, search/filter, DnD or built-in provider error slots.

## Verification

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~HierarchyItemBrowserRenderSemanticsTests
dotnet build src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
git diff --check
```

Before Review, run the focused and full solution tests plus Chrome/Edge WebAssembly and production InteractiveServer interaction/reflow evidence where supported. Record native Windows Contrast Themes, physical touch and spoken assistive technology only when actually tested. Keep all work on `v3/issue-539-hierarchy-item-browser`; PR base is `bluent-v3`. Never merge into `Dev`, `main` or stable 2.x; do not publish or deploy packages.
