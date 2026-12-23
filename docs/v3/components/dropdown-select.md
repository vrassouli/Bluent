# DropdownSelect — Bluent v3 (#463)

> **Merged into `bluent-v3` on 2026-12-08 · unreleased.** Issue #463 is completed; Project #5 card status was not independently verified in this audit. This v3 implementation is not part of the released Bluent 2.x packages; the existing [DropdownSelect / DropdownList 2.x reference](../../components/dropdown-list.md) remains authoritative for released consumers.

## Purpose and composition

`DropdownSelect<TValue>` is the generic value-display and popup-trigger primitive. It renders a native Button trigger, displays its selected `DropdownOption<TValue>` values, exposes clear/dismiss actions, and hosts consumer-supplied popup content through the shared Popover.

`DropdownList<TItem, TValue>` is the opinionated data-backed composition. It owns filtering, item-provider calls, virtualized option rendering, single/multiple selection state, and selection callbacks. Use `DropdownList` for ordinary searchable or multi-select lists; use `DropdownSelect` directly only when the application owns a custom popup interaction.

This is not the native `<select>` component (`SelectField`) and is not a text-entry Combobox. The generic `Dropdown` fragment does not imply `role=listbox`, `role=menu`, or a particular arrow-key model. `DropdownList` is the data-backed listbox composition and supplies its own option semantics and keyboard behavior.

## Package and namespace

- NuGet package: `Bluent.UI` (v3 task branch; not yet released)
- Namespace: `Bluent.UI.Components`
- Registration: `builder.Services.AddBluentUI()`
- Shared host: one `<Containers />` in the active layout

## `DropdownSelect<TValue>` API

The complete source-audited contract, including all wrapper parameters, callback payloads, inherited members, public support types, resources and static assets, is recorded in the [DropdownSelect API/asset inventory](../design/DROPDOWNSELECT-API-ASSET-INVENTORY.md).

| Parameter | Type | Default / behavior |
|---|---|---|
| `DropdownPlacement` | `Placement` | `Placement.BottomStart` |

`DropdownPlacement` uses the shared `Placement` enum and supports all 12 positions: `Top`, `Bottom`, `Left`, `Right`, plus the `Start`/`End` aligned variants for each side. The interactive demo includes a full placement matrix; the issue evidence records browser-measured popup geometry for each value.
| `CanClear` | `bool` | `true`; controls the single-value clear action and multi-value Tag dismissal |
| `EmptyMessage` | `string` | Localized “Select...” fallback when empty |
| `Dropdown` | `RenderFragment` | Required consumer-owned popup content |
| `Options` | `IEnumerable<DropdownOption<TValue>>` | Required selected values rendered by the trigger |
| `ClearOption` | `EventCallback<TValue?>` | Notifies the consumer which selected value should be cleared |

`DropdownOption<TValue>` is the public record `(string Text, TValue? Value)`. The component materializes the incoming `Options` for a stable render snapshot. Inherited component members include `Id`, `Class`, `Style`, `AdditionalAttributes`, and Tooltip properties. Native `disabled`, `aria-label`, `aria-labelledby`, `aria-invalid`, and `data-*` attributes are passed through the component's attribute surface.

Public methods: `Close()` closes the owned Popover; `Refresh()` refreshes the detached popup surface. Neither method changes the caller's selection model.

There is no public `Size`, `Density`, `Search`, `Filter`, `Multiple`, or `ItemsProvider` parameter on `DropdownSelect`.

## `DropdownList<TItem, TValue>` composition

`DropdownList<TItem, TValue>` retains its existing public parameters:

- Data and filtering: `ItemsProvider`, `ItemProvider`, `ItemValue`, `ItemText`, `ItemContent`, `FilterPlaceholder`, `HideFilter`, `MaxHeight`, `ItemSize`, `Placeholder`, and `EmptyContent`.
- Single selection: `Value`, `ValueChanged`, and `SelectedItemChanged`.
- Multiple selection: `Values`, `ValuesChanged`, and `SelectedItemsChanged`.
- Presentation: `DropdownPlacement`, `HideClear`, `EmptyDisplayText`, plus inherited base/Tooltip parameters.

`Values` is the parent-owned multi-select source of truth. When it changes, the component resolves each value through `ItemProvider` and reconstructs its selected item snapshot. Callback collections are detached arrays, so consumers do not receive a live mutable internal list. `HideClear=true` disables both single-value clear and multi-value Tag dismissal through the inner `DropdownSelect.CanClear` contract.

## Minimal examples

### Single selection

```razor
<DropdownList TItem="Department" TValue="int?"
              ItemValue="item => item.Id"
              ItemText="item => item.Name"
              ItemsProvider="LoadDepartments"
              ItemProvider="FindDepartment"
              @bind-Value="SelectedDepartmentId"
              aria-label="Department" />
```

### Multi-selection with initial values

```razor
<DropdownList TItem="Department" TValue="int"
              ItemValue="item => item.Id"
              ItemText="item => item.Name"
              ItemsProvider="LoadDepartments"
              ItemProvider="FindDepartment"
              @bind-Values="SelectedDepartmentIds"
              aria-label="Departments" />
```

### Custom popup content

```razor
<DropdownSelect TValue="string" Options="SelectedOptions"
                ClearOption="ClearSelection"
                aria-label="Choose a category">
    <Dropdown>
        <div class="d-flex flex-column gap-1" aria-label="Category choices">
            <Button Text="Engineering" OnClick="SelectEngineering" />
            <Button Text="Finance" OnClick="SelectFinance" />
        </div>
    </Dropdown>
</DropdownSelect>
```

The sample is a composition sketch: the consumer must implement `SelectedOptions`, `ClearSelection`, `SelectEngineering`, and `SelectFinance`, and provide an appropriate semantic/keyboard contract for its popup content.

## Interaction and accessibility contract

- The trigger is a native Button and supports the browser's Enter/Space activation behavior.
- The shared Popover owns `aria-expanded` / `aria-controls` disclosure state (`AccessibleTriggerState=true`), outside dismissal, Escape dismissal, and trigger focus restoration when closing with `restoreFocus`.
- The generic surface does not move focus on open, trap Tab, or invent menu/listbox option navigation. A custom popup owns its own content semantics and keyboard behavior.
- `DropdownList` exposes a named `role=listbox` surface with `role=option` rows, `aria-selected`, `aria-posinset`, `aria-setsize`, and a live `aria-activedescendant`. The optional filter TextField remains separate from the trigger.
- Focus remains on the listbox viewport while Blazor manages the active option. ArrowUp/ArrowDown, Home/End, PageUp/PageDown and Enter/Space work across the virtualized collection. These semantics are scoped to `DropdownList`; generic `ItemsList` and generic `Popover` behavior is unchanged.
- Custom `ItemContent` inside a listbox option is presentational; do not place nested Buttons, links, inputs or other interactive controls within an option.
- A single selected value's clear action is a sibling native Button with a localized accessible name containing the selected text.
- Multi-value dismissible Tags are siblings of the popup trigger; no interactive control is nested inside the trigger Button. With `CanClear=false` / `HideClear=true`, both clear and per-Tag dismissal are disabled.
- The parent owns `Options`, `Value`, and `Values`; clear/dismiss callbacks request a change but do not mutate consumer state.
- The component has one base visual density (32px minimum field height); it exposes no Size parameter.

## Styling, themes, RTL and responsive behavior

The implementation uses the existing neutral background, stroke, foreground and brand tokens; no global token is added. Native trigger and clear Buttons retain the brand-coloured Button focus ring; the listbox viewport uses the same Button focus-ring token with a dark-theme foreground fallback. Styles use logical inline positioning and `text-align:start`. Selected Tags can wrap within the available field, long single values truncate with an accessible text name, and the shared Popover owns viewport-aware placement. Forced-colors uses system colors and a visible Highlight focus outline; reduced-motion removes the nonessential underline transition.

## Design source

Owned Penpot file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, issue page **80 · DropdownSelect #463** (`6b3b1721-c479-8045-8009-0f67fd8994bf`). The editable page includes anatomy/API, state/placement, and accessibility/keyboard/RTL boards. These are engineering design proposals; they are not independent human sign-off or pixel-diff certification.

## Verification and limitations

**Workflow authorization and completion (2026-12-08):** The maintainer issued a narrow exception for **#463 DropdownSelect only** ([#552 decision](https://github.com/vrassouli/Bluent/issues/552#issuecomment-7482400367); [#463 readiness record](https://github.com/vrassouli/Bluent/issues/463#issuecomment-7482504197)). Foundations #417/#418/#419/#420/#425 are closed. The #421 Component Lab platform prerequisite was independently accepted on 2026-11-02 ([decision](https://github.com/vrassouli/Bluent/issues/421#issuecomment-6573052748)) and integrated via #551/#557; #421 remains In Progress for its broader 66-family coverage ledger, not as a blocker to #463. PR #610 was merged into `bluent-v3`; Issue #463 is closed as completed; Project #5 card status was not independently verified in this audit. The narrow exception applies to #463 only; it does not authorize #464 or reopen the wider family queue. The v3 package remains unreleased.

- Focused HtmlRenderer tests: 7/7 (empty/single/multiple composition, CanClear, caller naming, fa-IR clear name and external multi-value hydration).
- Full Release solution build: 0 warnings / 0 errors; full solution tests: 494/494. Documentation and Skill guards pass with 0 findings/errors.
- Real-browser evidence: Chrome/Edge × WebAssembly/production-published InteractiveServer **208/208** (52/52 per cell), including measured centered LTR and scoped RTL geometry for all 12 `Placement` values, Floating UI direction consumption and visual-viewport-bounded flip/alignment fallback. Coverage includes native disclosure triggers, named listbox/option semantics, keyboard navigation/100-item virtualization, multi-value hydration, Tag/clear actions, Escape/focus return, outside-click, reduced motion, browser-emulated forced-colors, WASM Light/Dark and 320px no-page-overflow. The Chrome/Server probe additionally passed 52/52 in three consecutive runs after adding an explicit Filter-focus readiness wait. See [Issue #463 browser evidence](../quality/evidence/issue-463/README.md).
- Additional native evidence: Windows High Contrast Black and White each pass 38/38 on headed Edge / production-published InteractiveServer, with native `forced-colors: active` and a visible 2px system-colored listbox outline. NVDA 2026.3.2 passes 39/39 on Edge / production InteractiveServer; 13 actual NVDA speech-engine utterances contain all five required trigger/filter/listbox/active-option announcements, and Escape restores trigger focus. Hosted CI on `e9e3df811fb02b3e6df6081ff5cb4c901a4af3e4` passed 14/14 workflows and 36/36 compatibility jobs. Narrator/VoiceOver and physical hardware-keyboard testing were not run. Every possible viewport-edge/clipping/scroll/reflow combination and pixel-diff certification are not claimed.

The component remains unreleased. Do not copy this record into 2.x consumer documentation or publish a NuGet package from this task branch.
