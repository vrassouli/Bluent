# Menu List — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## MenuList

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.MenuList
- Family: MenuList
- Demo route: /components/menu-lists
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DisplayTooltipArrow | Boolean | parameter | No | Not explicitly initialized in source |
| Tooltip | String | parameter | No | Not explicitly initialized in source |
| TooltipAppearance | Bluent.UI.Components.PopoverAppearance | parameter | No | PopoverAppearance.Default |
| TooltipContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| TooltipPlacement | Bluent.UI.Components.Placement | parameter | No | Placement.Top |
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0


### Enum members

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and composition

`MenuList` is the semantic command-list container used by Bluent menus. It renders one `role="menu"` element and cascades itself to its `MenuItem` children. Use the root `Menu` component for trigger, surface and dismissal behavior; MenuList owns the list name and the sibling navigation sequence.

```razor
@using Bluent.UI.Components

<Menu aria-label="File commands">
    <Trigger>
        <Button Text="File" />
    </Trigger>
    <Items>
        <MenuItem Title="Open" OnClick="OpenFile" />
        <MenuItem Title="Save" OnClick="SaveFile" />
        <MenuItem Title="Delete" disabled />
    </Items>
</Menu>
```

The example uses the existing Menu composition contract; it does not introduce a new MenuList collection API.
## Keyboard and focus behavior

The active MenuList navigates its visible `role="menuitem"` descendants in current rendered DOM order when their nearest `role="menu"` ancestor is this list. Structural `MenuItemGroup` wrappers do not split or reorder this sequence and are not focus stops. Nested submenu items are excluded from the parent sequence. Hidden, inert, `display:none`, and non-visible entries are excluded. The sequence is read from the live DOM rather than the private layout registry, so item registration order is not treated as the keyboard order.

| Key | Behavior |
| --- | --- |
| ArrowDown / ArrowUp | Move to the next/previous item and wrap at either end. |
| Home / End | Move to the first/last item in this list. |
| Printable character | Move to the next item whose accessible label starts with the normalized input. |
| Tab / Shift+Tab | Dismiss through the shared Popover lifecycle and continue native tab navigation; no focus trap is introduced. |
| Escape | Close the active surface level through Popover and restore focus to its invoker when the surface still owns focus. |
| Enter / Space | Delegate activation to the MenuItem contract; MenuList does not activate a leaf itself. |

### Typeahead and language

Typeahead preserves the existing 700ms input buffer and repeated-character cycling. Input and accessible labels are normalized to Unicode NFC, then locale-lowercased using the nearest `lang` context (falling back to `document.documentElement.lang`). In `fa` locale only, Arabic Yeh (`ي`) and Arabic Kaf (`ك`) are treated as their Persian equivalents (`ی`, `ک`). Diacritics are preserved; broad NFKC folding and transliteration are not applied. Matching uses the item's `aria-labelledby`, then `aria-label`, then the visible `.title` label, not decorative icon/check/chevron text.

A detached menu surface copies the nearest scoped `lang` from its trigger context while open, unless the surface already declares its own language. The shared Popover owner observes relevant `dir`/`lang` context changes and restores the original surface language on close/disposal.
## Visual behavior and RTL

The existing source layout is retained: vertical list, 2px row gap, 128–300px list width; MenuItem max-width 290px, min-height 32px and 4px content gap; 16px check column and 20px icon slot. Icon/checkmark columns are reserved list-wide when any child needs them. These are current implementation measurements, not public density or size variants.

Keyboard focus uses a 2px `:focus-visible` outline with the existing Button focus-ring host variable and theme fallbacks. Browser `forced-colors: active` uses the system `Highlight` outline. RTL placement, submenu direction and language context are coordinated by the shared Popover portal; no second positioning, overlay or event registry is added.
