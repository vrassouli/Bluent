# Action Card — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## ActionCard

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.ActionCard
- Family: ActionCard
- Demo route: /components/action-cards
- Consumer role: nested-child
- Parent component: ActionCardGroup
- Composition: ActionCard is a member of ActionCardGroup.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| DeferredLoading | Boolean | parameter | No | Not explicitly initialized in source |
| Description | String | parameter | No | Not explicitly initialized in source |
| DescriptionContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| HeaderAction | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Href | String | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| IconContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| IsExpanded | Boolean | parameter | No | Not explicitly initialized in source |
| IsExpandedChanged | Microsoft.AspNetCore.Components.EventCallback`1<Boolean> | event-callback | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Title | String | parameter | Yes | default! |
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

## Anatomy and interaction contract

The root is a structural div[role=group], not one giant click target. Header controls are separate siblings:

1. OnClick without Href renders a native button[type=button].
2. A non-empty Href renders a native a[href]; it wins over OnClick.
3. ChildContent alone makes the primary header button a disclosure control.
4. ChildContent combined with OnClick or Href renders a separate disclosure button.
5. HeaderAction stays outside the primary button/link and disclosure button.
6. Expanded ChildContent is outside the header controls.

This avoids nested interactive elements and preserves browser-owned Tab, Enter, Space and native link behavior.

| Composition | Primary header | Disclosure |
|---|---|---|
| Static | Non-interactive content | None |
| OnClick only | Native button | None |
| Href only | Native anchor | None |
| ChildContent only | Native disclosure button | Same button |
| OnClick + ChildContent | Native action button | Separate native button |
| Href + ChildContent | Native anchor | Separate native button |
| Disabled action/link | Native disabled button or unavailable non-focusable link | Disabled button where applicable |

IsExpandedChanged is invoked once with the next Boolean state when disclosure is activated. The component updates its local state before invoking the callback. A parent using @bind-IsExpanded remains the source of truth on subsequent renders. DeferredLoading does not repeatedly destroy and recreate the panel after the first expansion, protecting nested form controls and their state.

Tooltip/TooltipContent attaches to the root through the shared base class. The root receives tabindex=0 when a tooltip is present unless the caller supplies tabindex. Root naming uses the card title unless caller-provided aria-label or aria-labelledby is present.
## Visual states and responsive behavior

| State / context | Source behavior |
|---|---|
| Rest | Theme-neutral surface, typography and existing elevation token. |
| Hover / pressed | Separate feedback on native action, link and disclosure controls. |
| Focus-visible | 2px visible outline with 2px offset on the tooltip root and native interactive controls. |
| Expanded | Panel border/elevation; disclosure chevron rotates. |
| Disabled | Native disabled button semantics, unavailable link semantics, no active class. |
| Dark theme | Existing semantic neutral/background/foreground/stroke tokens. |
| Forced colors | System Canvas/CanvasText/Highlight mapping and visible boundaries/focus. Browser emulation is not native OS certification. |
| RTL | Logical text alignment and inline spacing; DOM and keyboard order are not manually reversed. |
| Narrow view | Header may wrap at 480px; title/action regions can shrink, and panel width is safe. |
| Reduced motion | Chevron/control transitions are reduced. |

No new public global design token, size/appearance enum, selection model or custom keyboard manager is introduced.

### Size and density decision
## Verified consumer usage

The source-backed showcase is /components/action-cards in Bluent.UI.Demo.Pages. It covers static information, @bind-IsExpanded, deferred content, HeaderAction, action-plus-disclosure, link-plus-disclosure, disabled action/link and ActionCardGroup.

The core action example is an ActionCard with Title="Monthly reports", Description="Open reporting", OnClick="OpenReports", and ChildContent containing non-interactive report details. For a native link with an independent disclosure, supply both Href and ChildContent. Put additional buttons or inputs in HeaderAction, not inside the primary DescriptionContent.
## 2.x → v3 migration impact

The direct parameter names/types are retained, but interaction and DOM semantics deliberately change. The earlier implementation used a div-based header click handler that could toggle expansion and invoke OnClick together; callback invocation did not reliably pass the next Boolean value. The v3 task implementation uses native buttons/anchors and independent disclosure when action/navigation coexists with expanded content. It adds a semantic group root and retains deferred panel content after first mount.

Consumers relying on the previous whole-header click target, simultaneous action-plus-toggle behavior, root element snapshots, or interactive descendants nested in the primary description must review their usage. Use HeaderAction for independent header controls and ChildContent for expanded controls. Consumers relying on IsExpandedChanged must accept the corrected EventCallback<bool> next-state value. These are behavior/DOM changes even though the parameter types remain unchanged.
