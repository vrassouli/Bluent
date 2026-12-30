# Bluent v3 DropdownList — Issue #464 task Skill

> **Implementation and verification complete · delegated AI technical/design review accepted · unreleased.** Use this Skill for the #464 `bluent-v3` handoff; the existing 2.x consumer Skill/reference remains authoritative for released packages.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/464
- Canonical v3 reference: `docs/v3/components/dropdown-list.md`
- Design/API contract: `docs/v3/design/DROPDOWNLIST-DESIGN-AND-API-CONTRACT.md`
- Source/API/asset inventory: `docs/v3/design/DROPDOWNLIST-API-ASSET-INVENTORY.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md` — M52
- Owned Penpot: **Bluent v3 Design System**, Page 82, `a447c3e1-4964-807c-8009-1202f7b42f06`; three editable boards are **AI REVIEWED · DESIGN ACCEPTED (DELEGATED REVIEW)**.
- Source: `src/Bluent.UI/Components/DropdownListComponent/DropdownList.razor(.cs)`
- Wrapper/trigger: `src/Bluent.UI/Components/DropdownSelectComponent/`
- Styles/resources: `src/Bluent.UI/Styles/Components/_dropdown-select.scss`, `DropdownListComponent/Resources/`
- JS: `src/Bluent.UI.Scripts/src/DropdownList/DropdownList.ts`
- Showcase: `/components/dropdown-lists`, `src/Bluent.UI.Demo.Pages/Pages/Components/DropdownLists.razor`
- Focused tests: `tests/RegexSampleGeneratorTest/DropdownSelectRenderSemanticsTests.cs`
- Evidence: `docs/v3/quality/evidence/issue-464/README.md`

## Ownership and behavior

- `DropdownList<TItem,TValue>` owns provider paging/filtering, the inner `role=listbox` viewport, virtualized `role=option` rows, active-descendant navigation and selection callback dispatch.
- `DropdownSelect<TValue>` owns the trigger Button, selected-value display, clear/Tag sibling controls and shared Popover surface. Popover owns placement, Escape/outside dismissal and focus restoration. Do not add a duplicate portal, document listener, focus manager or generic key dispatcher.
- Multi-select mode derives from `ValuesChanged.HasDelegate`. Keep `Values` parent-owned; resolve it through `ItemProvider`, deduplicate and rebuild selected item snapshots when either `Values` or the provider changes. Collection callbacks receive detached arrays.
- Scalar external `Value` must update displayed selection even without a `ValueChanged` delegate. If the provider resolves a different value, never display the previous item as the new selection.
- The virtualized active-item provider request must be latest-wins. Cancel older active-item requests when a new index is requested, filtering changes, or the component is disposed. Never let a late response overwrite the current active index. Pass the request cancellation token through `FilteredItemsProviderRequest`.
- Keep `aria-selected` independent from active navigation. Preserve listbox name, `aria-activedescendant`, `aria-posinset`, `aria-setsize` and `aria-multiselectable` only in multi mode.
- Keyboard support is ArrowUp/Down, Home/End, PageUp/Down, Enter and Space. Popover remains the Escape/dismissal/focus restoration owner.
- `ItemContent` is presentational only: never put interactive descendants inside an option.

## Hard exclusions

- No per-option `Disabled` parameter exists in current `ListItem`/DropdownList API.
- Type-ahead is not currently implemented.
- Do not invent `Multiple`, `Size`, `Density`, `Search`, standalone `Filter`, per-option selection/disabled callbacks, or new public APIs.
- Do not duplicate the multi-value hydration fix from #463 PR #610; extend tests and preserve it.
- Do not change the existing 2.x consumer reference/assets.

## Verification

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DropdownSelectRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
```

Run actual Chrome and Edge against Debug WebAssembly and production-published InteractiveServer. Cover initial/external single and multi value hydration, callback payloads, resolver mismatch, provider cancellation/latest-wins, filter cancellation, keyboard and active descendant, role/name/selected/position metadata, RTL, Light/Dark, forced-colors (clearly labelled emulated unless native Windows), 320px no-overflow, popup Escape/focus return and cleanup. Record exact SHA, per-cell assertions, runtime mode and retained JSON/PNG evidence. AX-tree inspection is not spoken screen-reader acceptance; browser forced-colors is not native Windows Contrast Themes.

## Release boundary

Keep work on `v3/issue-464-dropdownlist`; PR base `bluent-v3` only. Do not merge to `Dev`/`main`, publish stable NuGet packages, alter 2.x assets or deploy. Project #5 must follow Backlog → Ready → In progress → Review → Done. Review requires an open reviewable PR plus exact-head local/hosted evidence; Done requires acceptance and merge into `bluent-v3`.
