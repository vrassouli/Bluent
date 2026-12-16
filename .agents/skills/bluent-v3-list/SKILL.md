# Bluent v3 List Skill

Use this skill when implementing, reviewing, documenting or debugging `ItemsList` and `ListItem` for Bluent v3.

## Source of truth

- Issue: https://github.com/vrassouli/Bluent/issues/468
- Component source: `src/Bluent.UI/Components/ListComponent/`
- Styles: `src/Bluent.UI/Styles/Components/_list.scss`
- Interop: `src/Bluent.UI/Interops/ListKeyboardInterop.cs`
- JS source: `src/Bluent.UI.Scripts/src/List/ListKeyboard.ts`
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/Lists.razor`
- Reference: `docs/v3/components/list.md`
- Design contract: `docs/v3/design/LIST-DESIGN-AND-API-CONTRACT.md`
- Inventory: `docs/v3/design/LIST-API-ASSET-INVENTORY.md`

## Non-negotiable boundaries

1. Preserve the #468 collection API. Issue #524 is the separately scoped ListItem exception: it adds only `ListItemSize` and `ListItemAppearance` as presentation-only parameters. Do not add a typed Disabled parameter, drag, provider, virtualization, Density, nested hierarchy or popup API.
2. Treat Listbox, navigation list and action/static list as different semantic modes.
3. Do not put interactive descendants inside a listbox option or inside the generated action button.
4. Keep DataList's derived component contract and DropdownList's role=presentation renderer and keyboard behavior intact.
5. Keep Tree, NavList, MenuList and DataList as distinct families; don't fold their APIs into List.
6. For #468 family integration work, use `v3/issue-468-list`; for the independent #524 ListItem work, use `v3/issue-524-listitem`. Both branches are based on `bluent-v3` and PRs target `bluent-v3`; never alter stable `Dev`, `main` or 2.x release assets.

## Keyboard and ARIA contract

- Direct selectable List: named `div[role=listbox]`; options are `div[role=option]`.
- Each option exposes `aria-selected`; disabled options expose `aria-disabled` and are excluded from roving focus.
- `Selected` is controlled. Bind `@bind-Selected` or handle `SelectedChanged`; do not assume a literal `Selected` attribute is internally persisted across parent renders.
- Exactly one enabled option has `tabindex=0`; other options are `-1`.
- Single: ArrowUp/ArrowDown move focus and selection; Home/End move to first/last and selection follows focus; Space selects current; Enter has no special behavior.
- Multiple: ArrowUp/ArrowDown and Home/End move focus only; Space toggles current selection.
- The JS module prevents scroll only for handled keys and only within the selection-list root. It must not block Tab/Shift+Tab or Enter, and it ignores editable descendants.
- Native links retain native browser behavior and expose active route with `aria-current=page`. Action rows use native buttons; static rows are not focusable.
- Every listbox/navigation collection needs an accessible name from consumer `aria-label` or `aria-labelledby`.

## Source implementation notes

- `ItemsList.UsesLegacyRenderer` guards derived types and the DropdownList's `role=presentation` composition.
- Preserve the virtual `IsSelected(ListItem)` contract used by DataList.
- `ListItem` must unsubscribe from `NavigationManager.LocationChanged` and deregister from its parent when disposed.
- `SetSelectionAsync` preserves `SelectedChanged` and Accordion expansion.
- Direct selection callbacks should be emitted once with a stable snapshot; avoid double-callbacks from click and key handling.
- Keep item IDs and unmatched HTML attributes on the actual interactive/option element, not only its wrapper.
- Use logical inline-start/end CSS. Maintain forced-colors and reduced-motion behavior.

## Local validation

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ItemsListRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
npm run build:scss --prefix src/Bluent.UI
npm run build --prefix src/Bluent.UI.Scripts
```

Then run the full solution Release build/tests, repository docs/Skill/link checks, and browser matrix for Chrome and Edge in InteractiveWebAssembly and production-published InteractiveServer. Keep per-cell JSON and screenshot artifacts. Native Windows Contrast Themes and a named screen reader must be separately recorded when available; never infer certification from a DOM test.

## Current design provenance

- Primary owned Penpot file: `Bluent v3 Design System`, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 85 `68e15949-3fec-800f-8009-135961a0b6b1`. The page remains Draft / Review Required while the Penpot MCP connection is unavailable.
- Repository-authorized Figma fallback: owned Bluent v3 working design file key `JfxkDgSbNr8W0ppUZPQPHc`, page `00 · Foundation research (#417)`. Issue-specific editable boards: `292:5` (anatomy/API/semantics), `292:63` (states/themes/responsive and 200% zoom 7/7), `292:120` (keyboard/ARIA/RTL). [Open the List anatomy board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=292-5).
- The Figma boards are native editable frames/text and record delegated AI technical review. They are not independent human designer sign-off, pixel-diff certification or blanket accessibility certification.
- Genuine native browser zoom acceptance: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_list_zoom.ps1`. Evidence lives in `docs/v3/quality/evidence/issue-468/zoom/`; 7/7 checks passed using native Win32 keyboard input, DPR 1→2, a 50% CSS viewport width, zero horizontal overflow, four visible options and exact Ctrl+0 restoration.
