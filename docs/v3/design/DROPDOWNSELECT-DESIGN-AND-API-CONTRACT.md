# DropdownSelect — design and API contract (#463)

> AI-reviewed · implementation and native accessibility verified locally · hosted CI pending for the next exact head · unreleased

## Design source

- File: **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`)
- Page: **80 · DropdownSelect anatomy, behavior & accessibility · #463** (`6b3b1721-c479-8045-8009-0f67fd8994bf`)
- Editable boards: anatomy/API (`6b3b1721-c479-8045-8009-0f67fdc084d1`); states, placement and visual tokens (`6b3b1721-c479-8045-8009-0f68013def9d`); accessibility, keyboard, responsive and RTL (`6b3b1721-c479-8045-8009-0f6806076e7f`); implementation parity and native accessibility evidence (`b6acb7b9-393b-80c1-8009-106cf2aaad91`).
- All four boards are editable Penpot shapes/text, use the Bluent v3 visual language, and were checked against the implemented source and retained browser/OS evidence. The self-review status is explicitly **AI reviewed**; it is not represented as a separate human signature.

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
- Popover rebinds its managed disclosure record to the current trigger node and reconciles JS-owned `aria-expanded` / `aria-controls` after Blazor DOM updates. This covers InteractiveServer render replacement without capturing every shared Button or inserting an extra cascading wrapper into the trigger tree.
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

## Acceptance and verified evidence

The implementation is locally verified on the current task tree:

- Focused HtmlRenderer semantics: **7/7**.
- Full Release solution build: **0 warnings / 0 errors**.
- Full solution tests: **494/494**.
- DropdownSelect real-browser matrix: **156/156** (Chrome and Edge × WebAssembly and production-published InteractiveServer; 39 assertions per cell).
- Shared root Menu Edge / production-published InteractiveServer regression after the Popover fix: **120/120** across three independent 40-assertion runs, including Escape close, `aria-expanded=false` and trigger focus return. This is a repeated single-cell regression check, not a four-cell Menu matrix.
- Popover JavaScript bundle contract: **28 tests**; foundation compatibility: **5 tests**.
- Post-Popover-fix NVDA 2026.3.2 rerun / Edge / production-published InteractiveServer: UI Automation observed trigger/filter/listbox/option and focus restoration; Speech Viewer captured no usable announcement text (0/4 required accessibility tokens), so spoken AT acceptance is **not passed**. The earlier 39/39 scripted run predates this Popover correction and is historical only.
- Native Windows High Contrast White / headed Edge / production InteractiveServer: **38/38**, with `forced-colors: active`, `prefers-contrast: more` and visible 2px system-colored listbox outline. High Contrast Black: **37/38** because Edge reported `forced-colors: false` / `prefers-contrast: false` despite Windows API scheme readback. Both runs restored the original Windows state (flags=127, High Contrast White).

Machine-readable reports and PNGs are retained under `docs/v3/quality/evidence/issue-463/`. The editable design source and implementation parity record are on Penpot Page 80, including the dedicated fourth evidence board.

## Coverage boundaries

- The 12 public `Placement` values are measured in centered LTR geometry. This does not certify every viewport-edge collision/reflow or all 12 positions in RTL.
- The 320px assertion verifies no page-level horizontal overflow; it does not certify every internal shell/sidebar scrolling descendant as overflow-free.
- NVDA speech was tested. Narrator and VoiceOver were not run in this Windows session; do not infer their spoken output from NVDA or DOM/ARIA evidence.
- Keyboard interactions were dispatched through the real browser automation path, not a physical hardware keyboard.
- Browser-emulated forced-colors remains a separate cell in the four-way component matrix. Only the dedicated `native-windows-high-contrast/black` and `/white` evidence is classified as native OS contrast coverage.
- Hosted CI must be green on the final pushed commit before the PR is marked Ready for Review. No v2.x branch merge, stable package publication or deployment is part of this issue.
