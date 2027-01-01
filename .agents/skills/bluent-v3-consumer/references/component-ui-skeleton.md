# Skeleton — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Skeleton

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Skeleton
- Family: Skeleton
- Demo route: /components/skeletons
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Animation | Bluent.UI.Components.SkeletonAnimation | parameter | No | SkeletonAnimation.Wave |
| Shape | Bluent.UI.Components.SkeletonShape | parameter | No | SkeletonShape.Rectangle |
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

- Bluent.UI.Components.SkeletonAnimation
- Bluent.UI.Components.SkeletonShape


### Enum members

#### Bluent.UI.Components.SkeletonAnimation

Wave, Pulse, None

#### Bluent.UI.Components.SkeletonShape

Rectangle, Circle

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## DOM, loading state and accessibility

- Skeleton contains no content and is not an actionable control. It has no tab stop, role, live region, focus behavior, keyboard interaction, progress value or completion callback.
- The placeholder is always hidden from the accessibility tree with aria-hidden="true".
- The host owns the pending operation and applies aria-busy="true" to the affected content region when appropriate. The host clears it when real content is ready.
- If completion needs to be announced, the host supplies one concise status announcement for that region. Do not create a status/live region for every placeholder.
- A focusable control being replaced must retain a stable focus strategy and meaningful accessible name at the host level.

Example:

    <section aria-busy="true">
        <div class="d-flex align-items-center gap-3">
            <Skeleton Shape="SkeletonShape.Circle"
                      Style="width: 3rem; height: 3rem; flex: 0 0 3rem;" />
            <div class="flex-grow-1">
                <Skeleton Class="mb-3" Style="width: 60%;" />
                <Skeleton Animation="SkeletonAnimation.None" Style="width: 35%;" />
            </div>
        </div>
    </section>
    <p role="status">Loading profile details.</p>

The role=status belongs to the host announcement, not to any Skeleton instance.
## Shape, animation and layout

| Setting | Behavior |
|---|---|
| Rectangle | Fills the available inline width; default block size is 1rem. |
| Circle | Uses a circular radius and defaults to a 1rem × 1rem square; consumer CSS can change its dimensions. |
| Wave | Default synchronized 3-second linear shimmer using the existing neutral stencil roles. |
| Pulse | Subtle synchronized opacity rhythm; no gradient sweep. |
| None | Static neutral stencil; no CSS animation. |

The shared theme roles --colorNeutralStencil1 and --colorNeutralStencil2 remain the component's base colors. No new global tokens are introduced.

prefers-reduced-motion: reduce removes both animations and shimmer backgrounds. Under browser forced-colors: active, Skeleton uses Canvas / CanvasText, a visible one-pixel boundary and no animation. Browser media emulation is not native Windows Contrast Themes certification.

Use normal flex/grid/layout composition around placeholders. Skeleton has no internal text direction; the parent owns RTL/LTR composition and narrow viewport reflow.
## Fluent 2 mapping and intentional differences

The API preserves Bluent's existing strongly typed Shape and adds only the approved strongly typed Animation selector. Fluent React's polymorphic root, children, appearance and dedicated size/width properties are not copied into the Blazor primitive. The Fluent Web Components pattern/SVG surface is also intentionally excluded. None is an explicit Bluent static-mode extension.

See the complete Fluent 2 crosswalk and API decision.
## Migration impact

This is additive for consumers: existing Shape values and defaults, inherited parameters and CSS sizing remain. Existing markup continues to compile unchanged. Animation defaults to Wave, matching the prior shimmer presentation; callers can explicitly choose Pulse or None.
