# Accordion — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Accordion

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Accordion
- Family: Accordion
- Demo route: /components/accordions
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| HeaderAction | Bluent.UI.Components.AccordionHeaderAction | parameter | No | AccordionHeaderAction.Expand |
| Multiple | Boolean | parameter | No | Not explicitly initialized in source |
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

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.AccordionHeaderAction


### Enum members

#### Bluent.UI.Components.AccordionHeaderAction

Expand, Toggle

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

## AccordionPanel

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.AccordionPanel
- Family: Accordion
- Demo route: /components/accordion-panels
- Consumer role: nested-child
- Parent component: Accordion
- Composition: AccordionPanel belongs inside Accordion content.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| CollapsedClasses | String | parameter | No | Not explicitly initialized in source |
| CollapsedHeaderClasses | String | parameter | No | Not explicitly initialized in source |
| DeferredLoading | Boolean | parameter | No | Not explicitly initialized in source |
| Disabled | Boolean | parameter | No | Not explicitly initialized in source |
| Expanded | Boolean | parameter | No | Not explicitly initialized in source |
| ExpandedChanged | Microsoft.AspNetCore.Components.EventCallback`1<Boolean> | event-callback | No | Not explicitly initialized in source |
| ExpandedClasses | String | parameter | No | Not explicitly initialized in source |
| ExpandedHeaderClasses | String | parameter | No | Not explicitly initialized in source |
| Header | String | parameter | Yes | default! |
| HeaderAction | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| HeaderIcon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| HeadingLevel | Int32 | parameter | No | 3 |
| PanelClasses | String | parameter | No | Not explicitly initialized in source |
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

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Accordion | Bluent.UI.Components.Accordion | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Collapse():Void | generic=0
- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- Expand():Void | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0
- GetHeaderClasses():String | generic=0
- Toggle():Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.Accordion


### Enum members

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose

Accordion groups related sections and lets a reader reveal the content they need. Each item has a disclosure trigger, an optional leading icon, an optional independent header action, and a content panel.

- Package: `Bluent.UI`
- Namespace: `Bluent.UI.Components`
- Source: `src/Bluent.UI/Components/AccordionComponent/`
- Styles: `src/Bluent.UI/Styles/Components/_accordion.scss`
## Quick start

Import the component namespace and the Bluent UI extensions in the app:

```razor
@using Bluent.UI.Components
@using Bluent.UI.Extensions
@using Bluent.UI.Interops.Abstractions
```

Register Bluent once in the application service collection with `builder.Services.AddBluentUI()`.

```razor
<Accordion HeaderAction="AccordionHeaderAction.Toggle">
    <AccordionPanel Header="Order summary" HeaderIcon="@FluentIcons.Receipt" HeadingLevel="3">
        <p>Three items are ready to ship.</p>
    </AccordionPanel>
    <AccordionPanel Header="Shipping address" HeadingLevel="3">
        <p>221B Baker Street</p>
    </AccordionPanel>
</Accordion>
```

Use the application's existing Bluent stylesheet links; Accordion does not add a separate JavaScript asset.
## State and rendering behavior

- With `Multiple=false`, expanding one panel collapses any other expanded panel in the same Accordion. This is enforced even if several panels were open before the parent changed to single-open mode.
- With `Multiple=true`, each panel retains its own expanded state. The component does not add a group-level selection or roving-focus model.
- `Expand`, `Collapse`, and `Toggle` are idempotent for a panel already in the requested state. `ExpandedChanged` is raised only when the state changes.
- The panel container is kept in the DOM with its stable ID even while collapsed. This keeps the disclosure's `aria-controls` reference valid.
- `DeferredLoading` controls only the child subtree. When the panel is collapsed its content is removed; when expanded it is rendered again. It is not a cache or a data-loading service.
- `HeaderAction` is a sibling of the disclosure button. Clicking an action does not invoke the panel's disclosure handler.
- `Disabled=true` sets the native `disabled` state on the disclosure button and blocks pointer/keyboard disclosure activation. It does not change `Expanded` and does not disable independent controls inside the separate `HeaderAction` slot. The public `Expand()`, `Collapse()` and `Toggle()` methods remain callable by the owning application.
## Accessibility contract

The header is a native `button type="button"` inside a heading container with `role="heading"` and the configured `aria-level`. The trigger exposes:

- `aria-expanded` for the current state;
- `aria-controls` pointing to the stable panel ID;
- `aria-disabled="true"` only when the panel is expanded in non-collapsible `Expand` mode.

The controlled panel has `aria-labelledby` pointing back to the trigger. A `role="region"` landmark is added for single-open accordions; it is omitted when `Multiple=true` to avoid generating a large set of simultaneously available landmarks. The panel remains labelled in both cases.

The browser provides native Tab / Shift+Tab navigation and Enter / Space button activation. Accordion does not add arrow-key navigation, a roving tab stop, a custom key handler, or a focus trap. The action slot must contain its own accessible controls and remains a separate focus stop. When a collapse hides or removes the currently focused panel subtree, focus is restored to that panel's disclosure button after rendering; collapse does not steal focus when it was already outside the panel.

The disclosure uses a visible `:focus-visible` outline, a system `Highlight` fallback under `forced-colors: active`, and reduced-motion handling. Layout uses logical inline properties for RTL. Consumers remain responsible for choosing an appropriate `HeadingLevel` in the surrounding page outline and for giving icon-only action buttons an accessible name.
## Migration notes

The v3 DOM intentionally replaces the legacy clickable header wrapper with a semantic heading and native disclosure button. Consumers styling private descendants of the old `.header` structure may need to update selectors. Keep using the documented parameters and the existing inherited base attributes; do not make assumptions about private DOM structure.

`HeadingLevel` is an additive v3 parameter. The default is level 3; specify a different level when the accordion is nested under a different page heading. No released 2.x API or asset is changed.
