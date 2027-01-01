# Popover — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Popover

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Popover
- Family: Popover
- Demo route: /components/popovers
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AccessibleTriggerState | Boolean | parameter | No | Not explicitly initialized in source |
| Appearance | Bluent.UI.Components.PopoverAppearance | parameter | No | PopoverAppearance.Default |
| DisplayArrow | Boolean | parameter | No | true |
| HideEvents | String | parameter | No | Not explicitly initialized in source |
| KeepSurface | Boolean | parameter | No | Not explicitly initialized in source |
| Offset | Int32 | parameter | No | 6 |
| Padding | Int32 | parameter | No | 5 |
| Placement | Bluent.UI.Components.Placement | parameter | No | Placement.Top |
| SameWidth | Boolean | parameter | No | Not explicitly initialized in source |
| Surface | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | Yes | default! |
| SurfaceAriaLabel | String | parameter | No | Not explicitly initialized in source |
| SurfaceAriaLabelledBy | String | parameter | No | Not explicitly initialized in source |
| SurfaceRole | String | parameter | No | Not explicitly initialized in source |
| Trigger | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | Yes | default! |
| TriggerEvents | String | parameter | No | "click" |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ThemeScope | Bluent.UI.Components.PortalThemeScope | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Close():Void | generic=0
- Dispose():Void | generic=0
- RefreshSurface(Boolean):Void | generic=0
- SetTrigger(Bluent.Core.IBluentComponent):Void | generic=0
- Show():Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.Placement
- Bluent.UI.Components.PopoverAppearance
- Bluent.UI.Components.PortalThemeScope


### Enum members

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and Fluent 2 mapping

Popover is an anchored, non-modal contextual surface for structured content. It may contain links, form controls, or other interactive components. The consumer owns the content, semantics, and content-specific size/scroll region. Use Tooltip for a short, non-interactive text hint and Dialog for a blocking workflow that requires a modal boundary.

A Popover with `SurfaceRole="dialog"` receives only that explicit ARIA role and accessible name. It does not acquire modal behavior, `aria-modal`, a focus trap, or Dialog lifecycle semantics. Fluent 2 supplies interaction/design guidance; this Blazor API is not a one-to-one wrapper around Fluent React props.
## Interaction and accessibility

- The generic surface has no implicit ARIA role or accessible name. Consumers opt in through `SurfaceRole`, `SurfaceAriaLabel` or `SurfaceAriaLabelledBy`; the source contract validates supplied role/name combinations.
- The two name sources cannot both be supplied. Roles requiring an author-provided name must receive one.
- `AccessibleTriggerState` is opt-in and author-preserving; it does not overwrite consumer-owned ARIA values.
- Opening an ordinary Popover does not automatically move focus into the surface. Descendants follow browser Tab order; the generic component does not create a focus trap or intercept ordinary Tab / Shift+Tab navigation.
- Escape dismisses the most recently opened active surface and restores focus to its connected, enabled trigger. Outside-pointer dismissal does not steal focus from the clicked target.
- Explicit menu composition uses its existing menu-specific keyboard path; that is not the generic Popover keyboard model. Merely containing controls does not make a surface a `menu`, `listbox`, or `dialog`.
- Nested surfaces are separate registrations; Escape closes the most recently opened surface first.
- Consumers own content-specific max-width and inner scroll regions. The shared detached surface uses `max-height: 100vh` and `overflow: auto`.
- Reduced-motion styles use zero transition duration under `prefers-reduced-motion: reduce`. Native OS contrast and spoken screen-reader acceptance are separate gates.
## Positioning, theme and lifecycle

Floating UI `computePosition` uses `flip`, `shift` (configured `Padding`), `offset`, and optional arrow middleware. `autoUpdate` tracks active trigger/surface geometry. `SameWidth` observes the trigger and synchronizes surface width. `DisplayArrow=false` omits the arrow node; positioning remains anchored.

The stylesheet uses existing Bluent theme variables for neutral/brand/inverted appearance, typography, spacing, elevation and corner radius; no global token vocabulary is added. The active theme scope is carried to the detached surface through the shared container. The trigger stays in page layout; the surface renders through `Containers` outside page clipping.
The surface is portalled outside the trigger local DOM subtree, so the shared Popover copies the trigger computed CSS direction to every detached surface before positioning. A shared observer tracks scoped dir changes while surfaces remain open. This preserves logical Start/End alignment for RTL triggers and applies uniformly to menus, listboxes and generic Popover content.
## Usage

```razor
@using Bluent.UI.Components

<Popover Placement="Placement.BottomStart" SameWidth="true" KeepSurface="true">
    <Trigger><Button Text="Filters" /></Trigger>
    <Surface>
        <div class="p-3">
            <h3>Filter records</h3>
            <Checkbox @bind-Checked="_includeArchived">Include archived</Checkbox>
            <Button Text="Apply" OnClick="ApplyFilters" />
        </div>
    </Surface>
</Popover>
```

Register Bluent services and render the shared `<Containers />` host in the interactive layout. For click-triggered use, provide a keyboard-accessible control with an accessible name. Bound long content with a consumer-owned scroll region.
## Migration and compatibility

No existing public Popover parameter, event, enum value, callback, or method signature is removed or renamed. All 12 `Placement` values and three `PopoverAppearance` values are retained. The source fix in this task corrects the initialization diagnostic: a missing service now names `IPopoverService` rather than the unrelated `ITooltipService`.
