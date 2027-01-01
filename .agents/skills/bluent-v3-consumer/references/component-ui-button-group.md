# Button Group — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## ButtonGroup

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.ButtonGroup
- Family: ButtonGroup
- Demo route: /components/button-groups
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

## Composition and behavior

- The wrapper is a visual/semantic grouping container. It does not implement `Toolbar`, `RadioGroup` or toggle-selection behavior.
- Child controls retain native button semantics and their original DOM order. Tab visits each enabled child in order; Enter/Space activate the focused child. ButtonGroup does not intercept arrow keys or add roving `tabindex`.
- `Appearance`, `Size`, `Shape`, `Toggled`, `Disabled`, links, callbacks and menu behavior remain owned by the child `Button`.
- The supported Bluent split-button composition remains two distinct focus targets: the primary action and the menu trigger. The existing Button/Popover lifecycle owns menu semantics, Escape, dismissal and focus restoration.
- The Popover trigger is rendered directly within its parent, so a split ButtonGroup still consists of direct Button children. Styling intentionally targets direct `.bui-button` children only; nested buttons in arbitrary child content are not restyled.
- A one-button group does not flatten its child's corners. Multiple children retain their outside shape; only interior adjoining corners are squared and the shared border seam is collapsed.

Use a Toolbar pattern when arrow-key navigation and one tab stop are required. Use RadioGroup when the interaction represents a single choice. A set of independently toggled Buttons remains independently toggled; ButtonGroup does not synthesize a selection model.
## Styling and themes

The group uses `inline-flex` and logical CSS properties. The first/last child keeps the outer corners and loses only the adjoining corners; middle buttons lose all corners. The border seam uses `border-inline-start-color`, and Subtle/Transparent children keep their visible separator. The layout mirrors in RTL without reversing the DOM or keyboard order.

Child Buttons remain the source of appearance, size, shape, disabled and focus styling. Dark mode, theme scope and forced-colors behavior inherit from the shared Button styles; ButtonGroup introduces no new global token family or JavaScript interop. The Button focus-visible ring stays owned by the child Button and is inset for adjacent group composition.
## Fluent 2 mapping

The group is a Bluent composition utility, not a one-to-one wrapper around a standalone Fluent 2 ButtonGroup primitive. Fluent-aligned concepts apply to its child Buttons (including primary/secondary action and menu-trigger behavior); grouping itself is the Bluent-specific joining of related actions. Danger remains a Bluent-specific child Button appearance. Do not claim upstream pixel or API identity.
## Migration and compatibility

No direct public parameter, event, enum or binding signature is added or removed. The additive `role="group"` changes the root's accessibility-tree semantics; consumers that explicitly assigned a different root role may override it through unmatched attributes. The internal grouping CSS now targets direct child Buttons and uses logical corner/seam properties. Released 2.x sources, assets, NuGet packages and deployments are unchanged.
