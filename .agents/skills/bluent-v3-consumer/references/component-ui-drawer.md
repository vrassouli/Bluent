# Drawer — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Drawer

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Drawer
- Family: Drawer
- Demo route: /components/drawers
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AccessibleDescription | String | parameter | No | Not explicitly initialized in source |
| AccessibleName | String | parameter | No | Not explicitly initialized in source |
| Breakpoint | System.Nullable`1<Bluent.UI.Components.Breakpoints> | parameter | No | Not explicitly initialized in source |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | default! |
| CloseButtonLabel | String | parameter | No | Not explicitly initialized in source |
| EnableModalKeyboard | Boolean | parameter | No | Not explicitly initialized in source |
| InitialFocusTargetId | String | parameter | No | Not explicitly initialized in source |
| IsModal | Boolean | parameter | No | Not explicitly initialized in source |
| OnClose | Microsoft.AspNetCore.Components.EventCallback`1<Object> | event-callback | No | Not explicitly initialized in source |
| Position | Bluent.UI.Components.DrawerPosition | parameter | No | DrawerPosition.End |
| Size | Bluent.UI.Components.DrawerSize | parameter | No | DrawerSize.Small |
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

- Close(Object):Void | generic=0
- DismissOnEscape():Void | generic=0
- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0
- Open():Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.DrawerPosition
- Bluent.UI.Components.DrawerSize


### Enum members

#### Bluent.UI.Components.Breakpoints

Xs = 0, Sm = 576, Md = 768, Lg = 992, Xl = 1200, Xxl = 1400

#### Bluent.UI.Components.DrawerPosition

Start, End, Top, Bottom

#### Bluent.UI.Components.DrawerSize

Small, Medium, Large, Full

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

## DrawerContent

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.DrawerContent
- Family: Drawer
- Demo route: /components/drawer-contents
- Consumer role: service-content
- Parent component: Drawer
- Composition: DrawerContent is hosted by Drawer; service workflows use IDrawerService.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | default! |
| ContentComponentType | System.Type | parameter | No | default! |
| ContentParameters | System.Collections.Generic.IDictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| DismissButtonLabel | String | parameter | No | Not explicitly initialized in source |
| FooterContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| ShowDismissButton | Boolean | parameter | No | true |
| Title | String | parameter | No | default! |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Drawer | Bluent.UI.Components.Drawer | cascading-parameter | No | Not explicitly initialized in source |
### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## API and composition

The existing public DrawerPosition and DrawerSize enum values and IDrawerService overloads are retained. The task adds opt-in accessibility/keyboard configuration, the DrawerContent.FooterContent slot, localized dismiss labels and verified lifecycle ownership. The component and configuration surface are listed in the API inventory.

### Service-owned accessible modal

~~~razor
@using Bluent.UI.Components
@using Bluent.UI.Services.Abstractions

<Button id="review-launcher" Text="Review request" OnClick="OpenReview" />

@code {
    [Inject] private IDrawerService DrawerService { get; set; } = default!;

    private Task<dynamic?> OpenReview() =>
        DrawerService.ShowAsync<ReviewDrawerContent>(
            "Review request",
            null,
            options => options
                .SetAccessibleDrawer("Request review", "Close request review")
                .SetAccessibleDescription("Review the submitted request.")
                .SetModalKeyboardNavigation()
                .SetInitialFocusTargetId("request-reference")
                .SetReturnFocusTargetId("review-launcher"));
}
~~~

Drawer surface naming is always explicit: set AccessibleName (or SetAccessibleDrawer on the configurator) to emit aria-label on the surface. The title overload continues to render the visible DrawerContent h2 separately; a visible title does not implicitly label the surface. This avoids an internal heading mode in the consumer API.

### Footer slot

~~~razor
<DrawerContent Title="Review request">
    <ChildContent>
        <p>Review the request details.</p>
    </ChildContent>
    <FooterContent>
        <Button Text="Cancel" OnClick="Cancel" />
        <Button Text="Approve" Appearance="ButtonAppearance.Primary" OnClick="Approve" />
    </FooterContent>
</DrawerContent>
~~~

The containing Drawer cascades to DrawerContent; action handlers can call Drawer.Close(result). Footer composition and action order remain consumer-owned.

`DrawerContent` is the visible content composition inside an existing `Drawer`. It does not create the overlay, own modal keyboard/focus policy, register a service host, or dispose the host. Its public type remains `Bluent.UI.Components.DrawerContent` in `Bluent.UI`; keep this namespace to avoid an application-owned `DrawerContent` import collision (`CS0104`).

| Direct parameter | Type / default | Consumer behavior |
|---|---|---|
| `Title` | `string` / `default!` | Visible level-two heading; callers supply the title. It does not implicitly name the Drawer surface. |
| `ChildContent` | `RenderFragment?` / null | Body fallback when `ContentComponentType` is not supplied. |
| `ContentComponentType` | `Type?` / null | When non-null, renders this component through Blazor `DynamicComponent` instead of `ChildContent`. |
| `ContentParameters` | `IDictionary<string, object?>?` / null | Parameter dictionary forwarded to the dynamic component. |
| `FooterContent` | `RenderFragment?` / null | When non-null, renders the semantic footer; null omits the footer wrapper. |
| `ShowDismissButton` | `bool` / true | Controls the built-in icon-only dismiss button. When false, the consumer must provide another reachable close action. |
| `DismissButtonLabel` | `string?` / null | Optional direct accessible-name override for the built-in dismiss button. |

The dismiss button's `aria-label` and `title` use the first non-whitespace value in this order: `DismissButtonLabel`, the cascading `Drawer.CloseButtonLabel`, then the localized fallback (`Dismiss` for a blank title, otherwise `DismissTitle(Title)`). A blank/whitespace direct override therefore falls through to the Drawer label. The handler closes only the cascading Drawer (`Drawer?.Close()`).

#### Dynamic-component service overloads are not interchangeable

The title/configurator overload wraps the requested component in `DrawerContent` and assigns its `ContentComponentType` and `ContentParameters`:

~~~csharp
var values = new Dictionary<string, object?>
{
    [nameof(ReviewBody.RequestId)] = requestId
};

await DrawerService.ShowAsync<ReviewBody>(
    "Review request",
    values,
    options => options.SetAccessibleDrawer("Request review", "Close request review"));
~~~

The untitled `ShowAsync<TContentComponent>(parameters, config)` overload instead renders `TContentComponent` directly as the Drawer body; it does not create `DrawerContent` or populate its dynamic-component parameters.

Direct composition can hide the built-in button and place a caller-owned close action in `FooterContent`:

~~~razor
<Drawer @ref="_drawer">
    <DrawerContent Title="Review request" ShowDismissButton="false">
        <ChildContent>
            <p>Review the request details.</p>
        </ChildContent>
        <FooterContent>
            <Button Text="Close details" OnClick="CloseDrawer" />
        </FooterContent>
    </DrawerContent>
</Drawer>
~~~
## Visual and responsive behavior

| Position | Small | Medium | Large | Full |
|---|---:|---:|---:|---:|
| Start / End | 320px inline | 592px inline | 940px inline | 100dvw |
| Top / Bottom | 320px block | 592px block | 940px block | 100dvh |

Header and footer stay available while the body scrolls. Narrow layouts wrap footer actions and use smaller safe horizontal insets. Start/End use logical positioning and mirror their entrance motion in RTL. Short viewports bound the Drawer surface and preserve access to its content.

The interactive showcase includes nested Drawer and detached Popover scenarios, long body overflow, and an isolated Dark/RTL theme scope; nested focus return is explicit and the Popover is designed to dismiss before its owning modal. A Breakpoint Drawer becomes in-flow content at/above the configured breakpoint. It does not automatically create a scrim or focus trap; on compact viewports the host must provide a reachable close action and any optional page dimming.
## Accessibility contract

- A non-empty AccessibleName is required before dialog semantics are emitted. AccessibleDescription also requires a name and renders visible descriptive text.
- The visual Modal setting and keyboard modality are separate. A named visual modal without EnableModalKeyboard is not given aria-modal=true and does not silently trap focus.
- InitialFocusTargetId is scoped to the Drawer; invalid or non-focusable targets fall back to focusing the Drawer root.
- ReturnFocusTargetId is explicit. Focus returns after the surface is removed only if the launcher is still connected and is not behind a remaining higher stacked surface.
- The icon-only close Button has a localized accessible name; DismissButtonLabel / configuration can override it.

The Overlay remains a generic sibling scrim. It does not become a dialog, keyboard or focus manager.
## 2.x → v3 migration

The service overloads and existing enum values are retained. The v3 additions are opt-in: accessible name/description, explicit keyboard modality, initial/return focus targets, localized close labels, theme scope and the footer slot. Surface AccessibleName is emitted as aria-label; the visible DrawerContent title remains a separate h2. Existing unnamed usages do not silently become focus-trapping dialogs.

The visual geometry is corrected for the block axis: Top/Bottom Full uses viewport height rather than viewport width. Side Medium/Large widths are 592/940px (the earlier source used 600/950px). Content layout changes from a single overflow surface to a fixed header, scrollable body and fixed footer. Consumers should move persistent action buttons into DrawerContent.FooterContent rather than keeping them inside the scrollable body.
