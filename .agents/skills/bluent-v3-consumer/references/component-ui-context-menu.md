# Context Menu — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## ContextMenu

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.ContextMenu
- Family: ContextMenu
- Demo route: /components/context-menus
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | Yes | default! |
| Items | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | Yes | default! |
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

## Basic usage

```razor
<ContextMenu aria-label="Document actions">
    <ChildContent>
        <button type="button" class="btn btn-outline-secondary">
            Project document
        </button>
    </ChildContent>
    <Items>
        <MenuItem Title="Open" OnClick="OpenDocument" />
        <MenuItem Title="Rename" OnClick="RenameDocument" />
        <MenuDivider />
        <MenuItem Title="Delete" OnClick="DeleteDocument" />
    </Items>
</ContextMenu>
```

The target should be focusable if users must invoke its context menu from the keyboard. Use the browser's Context Menu key or Shift+F10 while the target is focused. Right-click opens the same surface at the pointer location.
## Accessibility and layout

- `aria-label` and `aria-labelledby` supplied to ContextMenu are routed to its MenuList, not the layout host. They are mutually exclusive. If neither is supplied, the MenuList receives the fallback accessible name "Context menu".
- MenuList remains the single `role="menu"` owner. MenuItem and nested MenuList retain their existing semantics and keyboard behavior.
- A focusable target is required for keyboard invocation. ContextMenu does not automatically add a tab stop to arbitrary consumer content. Eligible focusable descendants outside native form controls, contenteditable regions and explicit ignore regions receive `aria-haspopup="menu"`, `aria-expanded` and `aria-controls` so native HTML buttons, links and tabindex targets expose the disclosure state.
- Dynamic ChildContent insertions are observed while the menu is closed, so newly added native targets receive the collapsed disclosure state before first invocation. Existing caller-authored `aria-haspopup`, `aria-expanded` or `aria-controls` are preserved; when any are supplied, the consumer owns that target's disclosure relationship.
- The trigger host uses `display: contents` so the composition wrapper does not create a new layout box. Consumer id/class/style and unrelated data/ARIA attributes are retained except for component-owned disclosure and naming attributes.
- The existing Popover surface supplies viewport flip/shift, portal placement, theme propagation, Light/Dark styling, RTL direction and lifecycle cleanup. Keyboard invocation anchors to the target's logical lower edge; pointer invocation anchors to the event's viewport coordinates.
