# ToolbarButtonItem

> **Standalone legacy public component · v3 compatibility review · unreleased v3 documentation.** This type remains public in `Bluent.UI`, but it is not the v3 `ToolbarButton` and is not a child item of the v3 `Toolbar`.

## Purpose and ownership

`ToolbarButtonItem` renders a standalone command button. Depending on its parameters, it renders one native button, one Popover-trigger button, or a split pair consisting of a command button and a separate Popover trigger.

It does **not** derive from `OverflowItemComponentBase`. It is not measured or relocated by responsive `Overflow`, and it does not receive `Toolbar`'s roving Tab stop, arrow-key navigation, orientation or RTL keyboard behavior. Use the v3 [`ToolbarButton`](toolbar-button.md) when composing commands inside [`Toolbar`](toolbar.md).

The component delegates popup placement, dismissal and focus restoration to `Popover`. `Dropdown` is a generic `RenderFragment`; it does not automatically receive `role="menu"`, menu-item semantics or arrow-key navigation. Use `MenuList` explicitly when the supplied surface is intended to be an application menu.

## Public API

Namespace: `Bluent.UI.Components.ToolbarComponent`
Package: `Bluent.UI`

| Parameter | Type | Default | Source-backed behavior |
| --- | --- | --- | --- |
| `Text` | `string` | required | Visible command text when non-empty. |
| `MenuLabel` | `string?` | `null` | Preserved public compatibility parameter; current component markup does not consume it. |
| `Icon` | `IconDefinition?` | `null` | Optional Fluent icon. |
| `OnClick` | `EventCallback` | default | Primary command action. Its presence with `Dropdown` selects split mode. |
| `Dropdown` | `RenderFragment?` | `null` | Optional content rendered in a Popover surface. |
| `Appearance` | `ToolbarButtonAppearance` | `Default` | `Default`, `Primary` or `Subtle`. |

Inherited component parameters include `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance` and `DisplayTooltipArrow`. The showcase includes an inherited class/style example and a rich-content tooltip with an explicit placement, appearance and arrow. The rendered control retains the legacy `toolbar-button` class and also includes `bui-toolbar-button` to opt into the shared v3 appearance, focus-visible, theme, forced-colors and reduced-motion styles.

Disabled state is supplied through the native Boolean `disabled` unmatched attribute; there is no direct `Disabled` parameter.

## Render modes

### Simple command

When `Dropdown` is `null`, a single native `<button>` renders the optional icon and text. `OnClick` is attached to that button. `Id` and unmatched attributes apply to it.

```razor
<ToolbarButtonItem Text="Save"
                   Icon="@FluentIcons.Save"
                   Appearance="ToolbarButtonAppearance.Primary"
                   Tooltip="Save document"
                   OnClick="@SaveAsync" />
```

### Dropdown-only

When `Dropdown` is provided and `OnClick` has no delegate, the visible button is the Popover trigger. The component adds a chevron and renders the fragment in the Popover surface.

```razor
<ToolbarButtonItem Text="Insert" Icon="@FluentIcons.Add">
    <Dropdown>
        <MenuList>
            <!-- Explicit menu items when menu semantics are required. -->
        </MenuList>
    </Dropdown>
</ToolbarButtonItem>
```

### Split command

When both `Dropdown` and an `OnClick` delegate are present, the component renders two sibling native buttons: the primary command and a trailing Popover trigger. The primary button receives `AdditionalAttributes` except `id`; the component `Id` is reserved for the trailing trigger so the split controls do not emit duplicate DOM IDs. The trigger retains its source-backed native button naming behavior; `MenuLabel` is not consumed by the current markup. A native `disabled` Boolean attribute is propagated to the trigger using HTML Boolean-attribute semantics.

```razor
<ToolbarButtonItem Text="Publish"
                   Appearance="ToolbarButtonAppearance.Primary"
                   OnClick="@PublishAsync">
    <Dropdown>
        <MenuList>
            <!-- Publish options. -->
        </MenuList>
    </Dropdown>
</ToolbarButtonItem>
```

## Accessibility and keyboard boundaries

- Prefer visible `Text` for the button's accessible name.
- For icon-only simple and dropdown-only commands, `MenuLabel` is preserved as a public compatibility parameter, but the current `ToolbarButtonItem` markup does not consume it. Do not infer modern `ToolbarButton` naming semantics for this legacy type.
- Native buttons provide their normal Tab, Enter and Space activation behavior. The shared `bui-toolbar-button` style supplies a visible `:focus-visible` ring (with a Dark-theme variant and system Highlight in browser-emulated forced-colors); reduced-motion preference disables the transition. This component does not implement a toolbar composite-widget keyboard model.
- `Popover` owns popup lifecycle, dismissal and focus restoration. Generic dropdown fragments do not imply menu roles, focus trapping or menu navigation.
- In split mode, the provided `id` belongs to the dropdown trigger. Do not expect the same ID on the primary action button. Boolean `disabled` values are mirrored; a present non-null string value follows native HTML Boolean-attribute semantics (even the string `"false"` means disabled).
- The component has no independent responsive, compact-width, forced-colors or reduced-motion policy beyond its existing native controls and shared styling.

## Verification and compatibility

The direct public parameter surface and three render paths are covered by `ToolbarButtonItemContractTests`. In v3, this page and its standalone showcase document the retained compatibility API separately from `ToolbarButton` and `Toolbar`.

The split-path duplicate-ID correction is an internal rendering fix. It preserves the component's public CLR API and retains the caller ID on the Popover trigger while forwarding the remaining unmatched attributes to the primary command.

This is unreleased v3 work. Existing released 2.x documentation and packages remain authoritative for 2.x consumers.
