# DropdownSelect — design and API contract (#463)

> DRAFT · engineering-reviewed · implementation in progress · unreleased

## Design source

- File: **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`)
- Page: **80 · DropdownSelect anatomy, behavior & accessibility · #463 DRAFT** (`6b3b1721-c479-8045-8009-0f67fd8994bf`)
- Editable boards: anatomy/API; states and placement; accessibility, keyboard, responsive and RTL.
- The design is an editable proposal, not independent human approval or a pixel-perfect parity certificate.

## Fluent 2 mapping

| Bluent surface | Fluent 2 relationship | Decision |
|---|---|---|
| `DropdownSelect<TValue>` | Dropdown trigger + selected-value display | Retain Bluent's composable generic primitive; render a native Button trigger. |
| Single selected value | Selected value + clear action | Keep the clear action a separate native Button with a value-specific localized accessible name. |
| Multiple selected values | Selected-value chips / Tags | Retain existing Tag composition; every dismiss action is a sibling control. |
| Popup | Dropdown / Popover composition | Use the shared Popover for placement, disclosure state and dismissal lifecycle. |
| `DropdownList<TItem,TValue>` | Data-backed list / ComboBox-like composition | Keep provider-backed filtering and item selection in this wrapper; do not make the generic trigger a text-entry Combobox. |
| `SelectField` | Native HTML select | Separate component and platform behavior; do not conflate it with this custom popup. |

Bluent-specific departures: consumer-owned popup `RenderFragment`, `DropdownOption<TValue>` snapshots, provider-driven `DropdownList`, and Tag-based multi-value rendering. These differences are intentional and should not be described as exact Fluent React/Web Components parity.

## Public API inventory and boundaries
[Complete public API, callback, type and asset inventory](DROPDOWNSELECT-API-ASSET-INVENTORY.md) (source-audited direct/inherited parameters, callbacks, public types, localized keys and static assets).

`DropdownSelect<TValue>` direct parameters: `DropdownPlacement : Placement`, `CanClear : bool`, `EmptyMessage : string`, required `Dropdown : RenderFragment?`, required `Options : IEnumerable<DropdownOption<TValue>>`, and `ClearOption : EventCallback<TValue?>`. Public methods: `Close()` and `Refresh()`. Public nested model: `DropdownOption<TValue>(string Text, TValue? Value)`. Inherited identity, styling, Tooltip and unmatched-attribute surface remains on `BluentUiComponentBase` / `BluentComponentBase`.

`DropdownList<TItem,TValue>` owns `ItemsProvider`, `ItemProvider`, item projection delegates, filtering, virtualized item rendering, scalar `Value` and collection `Values` binding, and selection callbacks. `Values` is parent-owned and now hydrates initial/externally changed selections by resolving values with `ItemProvider`; emitted `ValuesChanged` and `SelectedItemsChanged` collections are detached snapshots.

No new public Size, Density, Search, Filter, Multiple, or option-navigation parameter is introduced on `DropdownSelect`. The existing public API is retained.

## Semantics and lifecycle

- `Popover.AccessibleTriggerState=true` supplies trigger disclosure state; the Popover remains the owner of `aria-expanded`, `aria-controls`, Escape/outside dismissal and registered-trigger focus restoration.
- Trigger activation uses a native Button. Do not put Tags or clear buttons inside that Button.
- Single clear and multiple Tag-dismiss are sibling native controls; localized labels include the selected value.
- Generic `Dropdown` content has no automatic listbox/menu role and no generic arrow-key model. Consumer-rendered content defines role, name and keyboard behavior.
- `DropdownList` owns a named `role=listbox` surface and `role=option` rows, exposes `aria-selected`, option position/set size and a valid `aria-activedescendant`; its filter remains a separate TextField.
- The listbox keeps focus on its viewport and uses a Blazor-managed active option for ArrowUp/ArrowDown, Home/End, PageUp/PageDown, Enter and Space. The wrapper scopes option semantics and keyboard handling to this DropdownList composition; it does not change generic ItemsList or generic Popover behavior. Custom `ItemContent` must remain presentational and must not introduce nested interactive controls.
- Disabled/invalid states are conveyed with native disabled / `aria-invalid` inputs and visual token states; caller-owned accessible names/descriptions remain authoritative.
- Closing after a single item selection restores focus through the connected Popover trigger; clearing or dismissing a value requests focus restoration to the current trigger after the parent-owned options render.
- Popup content remains consumer-owned; no modal behavior or focus trap is introduced.

## Visual contract

- 32px base minimum height; no Size/Density variant.
- Neutral surface and stroke; brand underline/focus accent; separate hover/pressed/focus-visible states. Native trigger and clear Buttons retain the Button component brand-coloured focus ring; the listbox viewport uses the same Button focus-ring token with a dark-theme foreground fallback. Do not override Buttons with the neutral Focus2 token.
- Tag values wrap, while a long single display value truncates visually.
- Logical CSS preserves RTL alignment; placement is delegated to shared Popover.
- Forced-colors uses system colors; reduced motion suppresses the nonessential transition.
- No new global theme tokens or generic Popover keyboard engine. DropdownList keeps keyboard state in Blazor; its component-scoped JS module only suppresses browser default scrolling and scrolls the fixed-size virtualized viewport, and is detached on disposal.

## Acceptance limits

Current verification: focused HtmlRenderer tests 7/7; full Release solution build 0 warnings / 0 errors; full solution tests 494/494; Chrome/Edge × WebAssembly/production-published InteractiveServer browser matrix 156/156 (39/39 per cell). The matrix covers pointer opening, named listbox/option state, ArrowUp/ArrowDown/Home/End/PageUp/PageDown/Enter/Space, navigation through a 100-item virtualized collection, Escape/focus return, outside-click, all 12 `Placement` values with measured popup side/alignment geometry, selection hydration/dismissal, WASM Light/Dark, forced-colors emulation, reduced-motion, RTL and a 320px no-page-overflow check.

Review still requires native Windows Contrast Themes, spoken assistive-technology evidence, exact-head hosted CI and human design sign-off/pixel parity. The 12-placement browser matrix checks centered LTR geometry; viewport-edge collision/reflow and all-placements RTL geometry remain outside its claim. Browser-emulated forced-colors, real Light/Dark switching in the WASM showcase, outside-click dismissal, reduced-motion and 320px no-page-overflow have been exercised in the local four-cell matrix. Native OS/AT behavior must not be inferred from browser emulation or Chromium accessibility-tree inspection.
