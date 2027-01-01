# Message Bar — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## MessageBar

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.MessageBar
- Family: MessageBar
- Demo route: /components/message-bars
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Actions | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| DismissButtonLabel | String | parameter | No | Not explicitly initialized in source |
| Dismissable | Boolean | parameter | No | Not explicitly initialized in source |
| Dismissed | Boolean | parameter | No | Not explicitly initialized in source |
| DismissedChanged | Microsoft.AspNetCore.Components.EventCallback`1<Boolean> | event-callback | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| Multiline | Boolean | parameter | No | Not explicitly initialized in source |
| OnDismiss | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Type | Bluent.UI.Components.MessageBarType | parameter | No | MessageBarType.Default |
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

- Bluent.UI.Components.MessageBarType


### Enum members

#### Bluent.UI.Components.MessageBarType

Default, Warning, Danger, Success, Information

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and Fluent 2 mapping

MessageBar is persistent, contextual feedback that belongs near the content or workflow it describes. Use it for information, warnings, failures and successful completion that must remain visible. Use Toast for transient feedback that does not need to remain attached to the current content.

The v3 visual proposal maps the existing MessageBarType values to Fluent 2 status roles:

| Bluent type | Intent | Live-region role |
| --- | --- | --- |
| **Default** | Neutral | **status** (polite) |
| **Information** | Info | **status** (polite) |
| **Success** | Success | **status** (polite) |
| **Warning** | Warning | **alert** (assertive) |
| **Danger** | Danger / Error | **alert** (assertive) |

Warning and Danger are assertive because they communicate urgency. Do not mark routine Information or Success messages as alerts.
## Dismissal state

- The component synchronizes external Dismissed transitions in both directions. An incoming value that changes from the last received parameter value is authoritative; this allows a parent to hide and reopen the same component instance.
- A local dismiss remains effective when the parent re-renders with the same unchanged Dismissed value.
- With no OnDismiss handler, the component hides itself and invokes DismissedChanged(true).
- With OnDismiss supplied, the callback retains its existing override semantics. The component does not also hide itself or invoke DismissedChanged; the parent must update its own visibility state.
## Accessible composition

The message body alone receives the live-region role and aria-atomic="true". The decorative icon has aria-hidden="true". The Dismiss button and supplied Actions remain siblings of the live region so their labels and interactive controls are not swept into assertive announcements.

The Dismiss button uses a Bluent Button with a built-in English/Persian accessible name. Consumers may override it with DismissButtonLabel. Preserve its native button keyboard behavior; no custom arrow-key model, focus trap or programmatic focus theft is introduced.
## Styling, themes, RTL and responsive behavior

The component uses the existing Fluent semantic theme variables: neutral surface/stroke/foreground, and the Success, Info, Warning and Danger status families. CSS uses logical inline/block padding, grid layout, wrapping action content and a narrow-screen reflow at 480px. The forced-colors rule uses system Canvas/CanvasText colors and retains a visible boundary.
## Minimal consumer example

~~~razor
@using Bluent.UI.Components

<MessageBar Type="MessageBarType.Warning"
            Dismissable
            DismissButtonLabel="Dismiss warning"
            @bind-Dismissed="_warningDismissed">
    <ChildContent>
        <strong>Review required.</strong>
        Some profile details are incomplete.
    </ChildContent>
    <Actions>
        <Button Text="Review profile" Size="ButtonSize.Small" OnClick="ReviewProfile" />
    </Actions>
</MessageBar>

@code {
    private bool _warningDismissed;

    private void ReviewProfile()
    {
        // Navigate to or reveal the affected workflow.
    }
}
~~~

Follow the canonical getting started pages for application registration and asset loading. The CSS source is included in the existing Bluent.UI component stylesheet; MessageBar introduces no separate JS or static asset.
## Combined v3 validation after syncing the latest base

- Full solution Release build: **0 warnings / 0 errors**.
- Compiled CLR contract regression: **21/21**; additive API ledger regression: **8/8**; combined inventory: 140 types / 827 properties / 201 methods.
- Documentation contract: 0 findings; Skills contract: 0 errors; Markdown links: 373 files, 0 broken.
- Local Chrome and Edge InteractiveServer MessageBar parity: 11/11 each; Native Windows High Contrast Black: 9/9. No High Contrast White, spoken screen-reader or pixel-diff certification is claimed.
## Combined validation after syncing the latest v3 base

- Compiled CLR contract regression: **21/21**; additive API ledger regression: **8/8**; canonical combined inventory: 140 component types / 827 properties / 201 methods.
- Documentation contract: 0 findings; Skills contract: 0 errors; Markdown links: 373 files, 0 broken.
- Local Chrome/Edge InteractiveServer MessageBar parity: 11/11 each; native Windows High Contrast Black: 9/9. No High Contrast White, spoken-screen-reader or pixel-diff certification is claimed.
