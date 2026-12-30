# ToolbarButtonItem — Design and API Contract

> Issue #528 · standalone compatibility component · unreleased v3 · engineering draft, not human design sign-off.

## Design provenance

- Owned Penpot file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Page: `113 · ToolbarButtonItem independent API & states · #528` (`a65f3fc3-f6d0-80b7-8009-1caa201f0e50`).
- Editable board: `ToolbarButtonItem · Standalone command contract · #528` (`a65f3fc3-f6d0-80b7-8009-1caa203ad97d`).
- Board covers the three source-backed composition modes, exact direct API, adjacent component ownership, RTL/theme/state verification and known API limitations. It is labelled as an AI engineering draft; it is not independent human designer approval or pixel-diff certification.

## Source-backed composition

| Condition | Primary control | Popup trigger | Surface |
| --- | --- | --- | --- |
| `Dropdown == null` | One native command button | none | none |
| `Dropdown != null` and `OnClick` unset | Native button with chevron | same button | Popover at `BottomStart` |
| `Dropdown != null` and `OnClick` assigned | Primary native command button | sibling native chevron button | Popover at `BottomEnd` |

`ToolbarButtonItem` inherits `BluentUiComponentBase`; it is not an `OverflowItemComponentBase`. It does not register with `Toolbar`, does not contribute to responsive Overflow measurement, and does not own toolbar roving focus or arrow-key movement. The v3 `ToolbarButton` (#522) is a separate composition API; do not collapse the two components into one undocumented contract.

## CLR contract

Namespace: `Bluent.UI.Components.ToolbarComponent` · assembly/package: `Bluent.UI`.

Direct parameters are exactly:

- `Text : string` (required visible label)
- `MenuLabel : string?` (preserved public compatibility parameter; currently unused by this markup)
- `Icon : IconDefinition?`
- `OnClick : EventCallback`
- `Dropdown : RenderFragment?`
- `Appearance : ToolbarButtonAppearance` (default `Default`; values `Default`, `Primary`, `Subtle`)

Inherited parameters include `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, and `DisplayTooltipArrow`. Disabled continues to use native Boolean `disabled` unmatched attributes.

No new public parameter, enum, service, JavaScript module, design token, package dependency or localization resource is needed for the compatibility correction. The rendered controls retain the legacy `toolbar-button` class and add `bui-toolbar-button` so the shared v3 ToolbarButton styling is actually applied; this mirrors the selector-alignment correction documented for Toolbar #473.

## ID and unmatched-attribute contract

- Simple mode: the component's `Id` and unmatched attributes apply to its one button.
- Dropdown-only mode: the one button is the Popover trigger and owns `Id` and unmatched attributes.
- Split mode: `Id` belongs to the trailing Popover trigger. The primary command receives all unmatched attributes except `id`, so one caller ID is not emitted twice. Other ARIA/data/Boolean attributes continue to the primary control; native disabled state is reflected on both the primary command and the popup trigger. String-valued `disabled` attributes follow HTML Boolean-attribute semantics: any present non-null string, including `"false"`, disables the control.
- Do not synthesize a second public ID or change the public ID-generation contract.

## Semantics and interaction ownership

- Visible `Text` is the natural native button name. `MenuLabel` is preserved as a public compatibility parameter, but the current `ToolbarButtonItem` markup does not consume it. Do not infer modern `ToolbarButton` naming semantics for this legacy type.
- Buttons retain native Tab, Enter and Space behavior. The component does not create a `role=toolbar`, roving tabindex, arrow/Home/End handling or menu role.
- `Popover` owns popup lifecycle, placement, outside/Escape dismissal and focus restoration. A generic `RenderFragment` does not imply `MenuList`, `role=menu`, a focus trap or menu keyboard navigation.
- If popup content is a menu, compose the existing `MenuList` / `MenuItem` components and retain their ownership of menu semantics and navigation.
- The v3 `Toolbar` owns its own horizontal/vertical, RTL-aware roving focus. Do not embed this legacy standalone component as if it were the modern `ToolbarButton`.

## Visual states and review matrix

The owned Penpot board records Default / Primary / Subtle, split and non-split geometry, menu-trigger ownership, icon/text variants and a source-grounded acceptance matrix.

Required verification before acceptance:

1. All three render paths and all three appearances, with and without icons and text.
2. Native button name, disabled propagation, consumer `aria-*`/`data-*`, class/style and click callback.
3. Split controls have distinct IDs; the supplied ID remains on the Popover trigger.
4. Keyboard: native Tab order and Enter/Space; separately verify Popover Escape/outside close and focus restoration. Do not assert toolbar arrow-key behavior here.
5. Generic popup versus explicit MenuList semantics; no implied menu roles.
6. LTR and Persian RTL, narrow viewport wrapping, Light/Dark theme, focus-visible, forced-colors and reduced-motion browser emulation.
7. InteractiveServer and WebAssembly runtime paths when supported by the existing showcase hosts.
8. Confirm both the legacy `toolbar-button` class and shared `bui-toolbar-button` style hook are present on simple, dropdown-only and split controls.

`HtmlRenderer` is useful for source markup and public API tests but cannot establish detached Popover surface behavior, browser layout, actual focus movement, OS contrast or spoken assistive-technology behavior. Those require their dedicated runtime evidence and must be labelled accurately.

## Adjacent component boundaries

- `ToolbarButtonItem`: retained standalone legacy command / optional generic Popover.
- `ToolbarButton` (#522): modern overflow-aware Toolbar command.
- `Toolbar` (#473): root semantics, orientation, roving focus and RTL keyboard movement.
- `Overflow`: responsive measurement and relocation.
- `Popover`: trigger, popup lifecycle, placement, dismissal and focus restoration.
- `MenuList` / `MenuItem`: menu semantics and menu keyboard model.

## Migration impact

Additive documentation, independent demo discovery, tests and API inventory. The only component rendering delta removes the duplicate caller ID from the Split primary command while retaining it on the actual Popover trigger. No public CLR API migration is required. Released 2.x docs/assets/packages and stable branches remain unchanged.
