# Master Container — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## MasterContainer

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.MasterContainer
- Family: Dialog
- Demo route: /components/master-containers
- Consumer role: composition-container
- Composition: Use only in the documented master/detail composition.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Breakpoint | Bluent.UI.Components.Breakpoints | parameter | No | Breakpoints.Md |
| DetailPanel | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| DrawerHeader | String | parameter | No | Not explicitly initialized in source |
| MasterPanel | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| MasterWidth | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| OnClose | Microsoft.AspNetCore.Components.EventCallback`1<Object> | event-callback | No | Not explicitly initialized in source |
| OpenDetails | Boolean | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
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

- Bluent.UI.Components.Breakpoints


### Enum members

#### Bluent.UI.Components.Breakpoints

Xs = 0, Sm = 576, Md = 768, Lg = 992, Xl = 1200, Xxl = 1400

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

MasterContainer composes a master region and a detail region. It renders the caller's master fragment in a constrained flex region and wraps the caller's detail fragment in the existing responsive Drawer / DrawerContent composition.

The component owns only the master/detail layout shell and the request to open the nested responsive Drawer. The consuming application owns data retrieval, selection, navigation, authorization, and the contents and semantics of both fragments.

- Package / CLR namespace: Bluent.UI / Bluent.UI.Components.
- Design/API contract: MasterContainer design and API contract.
- API/asset inventory: MasterContainer API and asset inventory.
## Composition

~~~razor
@using Bluent.UI.Components

<section aria-label="Accounts and account details">
    <MasterContainer
        Breakpoint="Breakpoints.Md"
        MasterWidth="300"
        DrawerHeader="@SelectedAccount.Name"
        OpenDetails="_detailsOpen"
        OnClose="HandleDetailsClosed">
        <MasterPanel>
            <nav aria-label="Accounts">
                @foreach (var account in Accounts)
                {
                    <button type="button" @onclick="() => SelectAccount(account)">
                        @account.Name
                    </button>
                }
            </nav>
        </MasterPanel>
        <DetailPanel>
            <h2>@SelectedAccount.Name</h2>
            <p>@SelectedAccount.Description</p>
        </DetailPanel>
    </MasterContainer>
</section>

@code {
    private bool _detailsOpen;

    private void SelectAccount(Account account)
    {
        SelectedAccount = account;
        _detailsOpen = true;
    }

    private Task HandleDetailsClosed(dynamic? result)
    {
        _detailsOpen = false;
        return Task.CompletedTask;
    }
}
~~~

The snippet is illustrative; Account, Accounts, and SelectedAccount belong to the consuming page.
## Responsive behavior

The default breakpoint is Md (768px). The master region receives max-width: MasterWidth ?? (int)Breakpoint in pixels. It is not a fixed width; the region can be narrower when its parent is constrained.

The nested Drawer receives the same Breakpoint and DrawerSize.Full:

- At or above the configured breakpoint, the Drawer uses the existing in-flow responsive presentation. Master and detail are simultaneously available in the flex layout.
- Below the configured breakpoint, the Drawer starts hidden and OpenDetails=true asks it to open.
- When the Drawer closes, OnClose receives the result. The consumer must set its controlled OpenDetails value back to false; leaving it true requests the Drawer to open again on a later render.

DrawerHeader supplies the visible DrawerContent heading. It does not automatically set an accessible name for the Drawer surface.
## Accessibility and interaction boundary

MasterContainer does not add a role, named region, modal aria-modal, Overlay sibling, modal keyboard handling, focus containment, focus-return target, or independent keyboard model. It must not be described as an accessible modal dialog.

The nested responsive Drawer is in-flow at or above its breakpoint. Below the breakpoint, the consumer must ensure that users have a reachable way to close or leave the detail content, including when DrawerContent.ShowDismissButton is disabled. The consumer should also provide an appropriately named surrounding region and meaningful labels for controls in the master and detail fragments.

Use native buttons or anchors for actions and navigation. Do not assume that the component supplies list selection, arrow-key navigation, focus management, record loading, or persistence.

The component uses logical flex layout. Validate both LTR and RTL direction in the host rather than assuming DOM order changes with direction. Browser-emulated forced-colors/reduced-motion checks do not establish native OS contrast or spoken assistive-technology acceptance.
## Migration and compatibility

There is no new package dependency and no public parameter was added, removed, or renamed. Existing MasterContainer markup remains source-compatible. The root now forwards inherited id, style, and unmatched attributes consistently with Bluent component conventions; applications that previously supplied those attributes may now observe them on the root element.

The unused MediaQuery observer and private breakpoint mirror were removed: responsive presentation is already owned by the nested Drawer and its CSS. OnClose now returns the consumer callback Task to the Drawer pipeline so asynchronous callback completion is not lost.

Keep the existing 2.x reference and shipped assets unchanged. This v3 work is not a stable NuGet release.
