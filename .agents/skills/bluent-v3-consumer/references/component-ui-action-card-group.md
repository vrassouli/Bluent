# Action Card Group — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## ActionCardGroup

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.ActionCardGroup
- Family: ActionCard
- Demo route: /components/action-card-groups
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

## Semantics and ownership

The root is a `div[role="group"]`. The component owns the role and filters a caller-supplied `role` attribute, while supported caller ARIA/data attributes pass through. Supply `aria-label` or `aria-labelledby` to give the group an accessible name.

ActionCardGroup is a structural composition boundary only:

- It does not become a click target or receive an extra Tab stop.
- It does not implement radio, listbox, toolbar, menu, selection, roving-focus, arrow-key, focus-trap or exclusive-expansion behavior.
- It does not change the native button/link/disclosure behavior of each ActionCard.
- DOM order remains the keyboard order. HeaderAction, primary action/navigation, disclosure and panel descendants remain separate native controls according to the ActionCard contract.
- Interactive descendants belong in a static/composite group. Do not nest controls inside another active button/link/whole-card control.

The parent group does not own content lifecycle, disabled state, route matching or callbacks of any child. Those remain with the child ActionCard and its consumer.
## Layout and visual contract

The current component-owned stylesheet establishes a vertical seamless stack. The group provides the shared outer boundary, radius, surface, foreground and elevation. Direct child ActionCards remove their independent outer radius/shadow and use separators between adjacent items. This is not an orientation API and is not a generic layout container.

The component consumes existing semantic neutral surface/stroke and typography tokens. It introduces no global token. Child ActionCard owns its header wrapping at 480px and its own control-level focus, forced-colors and reduced-motion behavior. RTL follows surrounding writing direction; the component does not reverse DOM or Tab order.
## Verified usage

The independent showcase is `/components/action-card-groups`. It covers multiple cards in one named group, native link with independent disclosure, native button action and controlled expansion, independent HeaderAction button, caller data attributes and accessible group name, and Persian content inside `dir="rtl"` / `lang="fa-IR"`.
