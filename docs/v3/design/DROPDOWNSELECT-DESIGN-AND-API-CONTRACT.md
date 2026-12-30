# DropdownSelect — design and API contract (#463)

> Delegated AI design/API review · implementation and native accessibility verified · PR #610 merged into `bluent-v3` on 2026-12-08 · unreleased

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
- Popover surfaces are portalled away from the trigger local DOM direction context. Before positioning, the shared Popover copies the trigger computed direction to every detached surface (listboxes, menus and generic surfaces) and observes scoped dir changes while those surfaces remain open. Logical Start / End therefore follows the originating RTL/LTR context; this is shared infrastructure, not a DropdownSelect-specific positioning engine.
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

- Focused HtmlRenderer semantics on the original #463 implementation/evidence head: 7/7. The current Issue #424 audit branch has an expanded `DropdownSelectRenderSemanticsTests` selection: 10/10.
- Full Release solution build: 0 warnings / 0 errors.
- Full solution tests: 494/494.
- DropdownSelect real-browser matrix: 208/208 (Chrome and Edge × WebAssembly and production-published InteractiveServer; 52/52 per cell). Each cell measures all 12 public Placement values in centered LTR and scoped RTL, checks the detached surface and Floating UI computed direction, and validates safe viewport fallback geometry.
- Shared root Menu runtime regression after the shared Popover change: 160/160 (Chrome and Edge × WebAssembly and production-published InteractiveServer; 40/40 per cell). This validates shared disclosure/focus/RTL behavior; it is separate from the DropdownSelect matrix.
- Popover JavaScript bundle contract: 28/28; foundation compatibility: 5/5.
- Native Windows High Contrast Black and White / headed Edge / production InteractiveServer: 38/38 each, with native forced-colors: active, prefers-contrast: more, and a visible 2px system-colored listbox outline. Both runs restored the initial Windows state exactly (flags=126, High Contrast disabled).
- NVDA 2026.3.2 / Edge / production InteractiveServer: **39/39 assertions in two consecutive runs**. The corrected probe captures 13 actual speech-engine utterances from the NVDA debug log and matches all five required announcements (`Select departments`, `Filter options`, `Options`, `Name 0`, `1 of 100`). UI Automation confirms filter/listbox/active-option transitions; Escape restores trigger focus and closes the popup (`aria-haspopup=listbox`, `aria-expanded=false`). Narrator and VoiceOver were not run.
- All four Penpot Page 80 boards are editable and AI-reviewed. This records engineering/agent self-review, not a separate human signature or pixel-diff approval.

Machine-readable reports and PNGs are retained under docs/v3/quality/evidence/issue-463/. Exact-head GitHub Actions on implementation/evidence head `e9e3df811fb02b3e6df6081ff5cb4c901a4af3e4` passed **14/14 workflows**, including **36/36** Real Compatibility Browser jobs. The final docs-sync head `0c3f649156b2864f2eeee13d0b4cecd291eab0e4` was also rechecked at **14/14 workflows**. PR #610 merged into `bluent-v3` as `4ab6b03347a36cff769e13fb2e6305a8dce02e4b`; Issue #463 is closed and Project #5 is Done. The v3 package remains unreleased; no stable package publication or deployment is included.

## Coverage boundaries

- All 12 public Placement values are measured in centered LTR and scoped RTL geometry in Chrome/Edge × WebAssembly/InteractiveServer. Valid Floating UI flip/alignment fallbacks are checked against the visual viewport. Other viewport dimensions, every clipping-ancestor/scroll-position combination and exhaustive responsive reflow are not claimed.
- The 320px assertion verifies no page-level horizontal overflow; it does not certify every internal shell/sidebar scrolling descendant as overflow-free.
- An earlier post-Popover NVDA run captured no usable speech transcript; it was superseded by the final NVDA 2026.3.2 run on Edge / production InteractiveServer: 39/39 assertions in two consecutive runs, 13 actual speech-engine utterances and 5/5 required control announcements. Narrator and VoiceOver were not run.
- Keyboard interactions were dispatched through the real browser automation path, not a physical hardware keyboard.
- Browser-emulated forced-colors remains a separate cell in the four-way component matrix. Only native-windows-high-contrast/black and /white evidence is classified as native OS contrast coverage.
- Hosted CI must be green on the final pushed commit before the PR is marked Ready for Review. No v2.x branch merge, stable package publication or deployment is part of this issue.
