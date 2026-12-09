# DropdownList — Bluent v3 (#464)

> **In progress · unreleased.** This reference describes the isolated `bluent-v3` task branch, not a released package. The existing [DropdownList 2.x consumer reference](../../components/dropdown-list.md) remains authoritative for released consumers.

## Purpose and composition

`DropdownList<TItem,TValue>` is Bluent's data-backed, filterable, virtualized listbox. It owns provider paging, filtering, active option navigation and selection callbacks. The outer `DropdownSelect<TValue>` renders the selected-value field and trigger Button; shared Popover owns placement, open/close, outside/Escape dismissal and focus restoration.

It is not the native `<select>` component (`SelectField`), nor does it provide type-ahead matching. Use `DropdownList` when the application wants the built-in virtualized listbox and provider contract. Use `DropdownSelect` directly only when the application owns a custom popup interaction and its semantics/keyboard behavior.

## Package and namespace

- Package: `Bluent.UI` (v3 task branch; not released)
- Namespace: `Bluent.UI.Components`
- Registration: `builder.Services.AddBluentUI()`
- Shared host: one `<Containers />` in the active layout
- Demo route: `/components/dropdown-lists`

## Public API

The exact source-derived declarations and support assets are in the [DropdownList API/asset inventory](../design/DROPDOWNLIST-API-ASSET-INVENTORY.md). The component keeps its current parameter surface:

| Group | Parameters |
|---|---|
| Provider / item identity | `ItemsProvider`, `ItemProvider`, `ItemValue`, `ItemText` |
| Option rendering | `ItemContent`, `Placeholder`, `EmptyContent` |
| Filter and viewport | `FilterPlaceholder`, `HideFilter`, `MaxHeight`, `ItemSize` |
| Scalar selection | `Value`, `ValueChanged`, `SelectedItemChanged` |
| Multi-selection | `Values`, `ValuesChanged`, `SelectedItemsChanged` |
| Presentation | `DropdownPlacement`, `HideClear`, `EmptyDisplayText` |

Multi-select mode is determined by the presence of `ValuesChanged`; there is no separate `Multiple` parameter. `ItemValue`, `ItemText` and `ItemsProvider` are editor-required parameters. `ItemProvider` resolves externally supplied values into items so that the component can display selections even when they are outside the current virtualized page.

The component inherits the common Bluent component base attributes and Tooltip surface. See the inventory for inherited members and exact callback/type signatures; this page does not create a new API declaration.

## Consumer example

The following source-backed fragment illustrates the provider signatures. The concrete model is an application-owned `Department` class.

```razor
<DropdownList TItem="Department" TValue="int?"
              ItemValue="item => item.Id"
              ItemText="item => item?.Name ?? string.Empty"
              ItemsProvider="LoadDepartments"
              ItemProvider="FindDepartment"
              @bind-Value="SelectedDepartmentId"
              FilterPlaceholder="Filter departments"
              MaxHeight="240"
              aria-label="Department" />
```

```csharp
private ValueTask<ItemsProviderResult<Department>> LoadDepartments(
    FilteredItemsProviderRequest request)
{
    var result = departments
        .Where(item => request.Filter is null || item.Name.Contains(
            request.Filter, StringComparison.OrdinalIgnoreCase))
        .ToArray();

    return ValueTask.FromResult(new ItemsProviderResult<Department>(
        result.Skip(request.StartIndex).Take(request.Count).ToArray(),
        result.Length));
}

private Department? FindDepartment(int? value)
    => departments.FirstOrDefault(item => item.Id == value);
```

The application owns the selected value(s). `ValueChanged` / `ValuesChanged` callbacks notify the consumer; they do not mutate the external model on the consumer's behalf. Multi-select hydration resolves external `Values` through `ItemProvider` and emits detached callback snapshots.

## Interaction and accessibility

- The list viewport is the named `role="listbox"` element and is the active-descendant owner.
- Each option exposes `role="option"`, `aria-selected`, a stable index-derived ID, `aria-posinset` and `aria-setsize`.
- `aria-multiselectable="true"` is emitted only in multi-select mode.
- Active navigation is separate from the selected state; `aria-activedescendant` refers to a resolved active option.
- ArrowUp/ArrowDown, Home/End, PageUp/PageDown, Enter and Space are handled by the listbox. The JS module prevents native page scrolling for handled keys.
- Escape, outside dismissal, popup placement and focus restoration belong to the shared Popover / DropdownSelect wrapper.
- `ItemContent` is presentational. Do not put interactive controls inside an option.
- Whole-control native attributes such as `disabled`, `aria-invalid`, `aria-label` and `data-*` are passed through the inherited attribute surface.

Per-option `Disabled` is not part of the current `ListItem`/`DropdownList` API. Type-ahead matching is also not implemented. Both are explicitly excluded from the current contract and demo. See the [design/API contract](../design/DROPDOWNLIST-DESIGN-AND-API-CONTRACT.md).

## Styling, themes, RTL and responsive behavior

Existing styles supply a keyboard-visible listbox outline using the Button focus-ring variable, a dark-theme fallback, system Highlight colors for forced-colors, and active-option highlighting from existing neutral hover roles. No new global token or public size/density parameter is introduced. `ItemSize` is the Virtualize estimated row height, not a style-density API. The outer field retains the existing single base size.

The owned Penpot page provides the reviewed anatomy/API, state/virtualization and accessibility/keyboard/RTL contract. The three boards were accepted through maintainer-requested delegated AI design review; this is not independent human designer sign-off or a pixel-diff baseline. Browser evidence covers RTL direction and 320px no-overflow; native Windows Contrast Themes and spoken screen-reader acceptance are not claimed.

## Design source

Owned Penpot file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 82 (`a447c3e1-4964-807c-8009-1202f7b42f06`). Editable boards: anatomy/API `a447c3e1-4964-807c-8009-12036bf2efce`; states/virtualization `a447c3e1-4964-807c-8009-120370be883e`; accessibility/keyboard/RTL `a447c3e1-4964-807c-8009-1203a978261c`. All are DRAFT; no maintainer/design approval is claimed.

## Current implementation and validation

- Scalar one-way `Value` changes now refresh the displayed selected snapshot even without `ValueChanged`; a stale provider response cannot leave an unrelated previous item visible.
- Rapid keyboard navigation cancels a superseded virtualized provider request; filtering and component disposal cancel the outstanding request.
- Multi-value `Values` hydration was already fixed in #463 PR #610; #464 adds regression tests for provider replacement and unresolved/duplicate external values rather than duplicating that prior fix.
- Focused HtmlRenderer tests: **10/10**.
- Demo.Pages Release build with warnings as errors: 0 warnings / 0 errors.
- Full solution Release build: **0 warnings / 0 errors**; full solution tests: **508/508**.
- Bluent.UI, Demo.Pages and Demo.SSR Release builds with warnings as errors: **0 warnings / 0 errors**.
- Docs contract: **0 findings**; Skills contract: **7 reviewed files / 0 errors**; Markdown links: **342 files / 0 broken links**; `git diff --check` passes.
- Chrome/Edge × WebAssembly/production-published InteractiveServer browser matrix: **62/62 assertions** (15 per WebAssembly cell, 16 per Server cell), zero browser exceptions. Four JSON reports and four screenshots are retained under `docs/v3/quality/evidence/issue-464/runtime/`.
- Exact-head hosted CI for implementation SHA `bc23ece0` passed 63/63 checks. The component received a maintainer-requested delegated AI technical/design review on 2026-12-09 and is ready for integration into `bluent-v3`. Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver acceptance, pixel-diff certification and independent human designer sign-off are not claimed.

See the [#464 quality evidence ledger](../quality/evidence/issue-464/README.md) for verified runs and limitations. v3 remains unreleased; use the 2.x reference for released packages.
