# MasterContainer — Bluent v3 component reference

> **Unreleased v3 component integrated into bluent-v3 via [PR #718](https://github.com/vrassouli/Bluent/pull/718) for [Issue #548](https://github.com/vrassouli/Bluent/issues/548).** This page documents the existing consumer-facing MasterContainer API and its preservation. It is not a released NuGet contract; the existing 2.x reference and installed package remain authoritative for released applications.

## Purpose and ownership

MasterContainer composes a master region and a detail region. It renders the caller's master fragment in a constrained flex region and wraps the caller's detail fragment in the existing responsive Drawer / DrawerContent composition.

The component owns only the master/detail layout shell and the request to open the nested responsive Drawer. The consuming application owns data retrieval, selection, navigation, authorization, and the contents and semantics of both fragments.

- Package / CLR namespace: Bluent.UI / Bluent.UI.Components.
- Source: src/Bluent.UI/Components/MasterContainer/MasterContainer.razor and MasterContainer.razor.cs.
- Styles: src/Bluent.UI/Styles/Components/_master-container.scss and the shared Drawer stylesheet.
- Demo: /components/master-containers, src/Bluent.UI.Demo.Pages/Pages/Components/MasterContainers.razor.
- Tests: tests/RegexSampleGeneratorTest/MasterContainerRenderSemanticsTests.cs.
- Design/API contract: [MasterContainer design and API contract](../design/MASTERCONTAINER-DESIGN-AND-API-CONTRACT.md).
- API/asset inventory: [MasterContainer API and asset inventory](../design/MASTERCONTAINER-API-ASSET-INVENTORY.md).
- Evidence: [Issue #548 quality record](../quality/evidence/issue-548/README.md).

## Direct public parameters

The compiled public component exposes exactly these seven direct parameters. Preserve their names and CLR types.

| Parameter | CLR type | Default | Behavior |
| --- | --- | --- | --- |
| MasterPanel | RenderFragment? | null | Consumer-owned content for the master region. |
| DetailPanel | RenderFragment? | null | Consumer-owned content inside DrawerContent. |
| Breakpoint | Breakpoints | Breakpoints.Md | Responsive threshold passed to the nested Drawer and used by the detail-region CSS. |
| MasterWidth | int? | null | CSS max-width in pixels. When null, the numeric Breakpoint value is used. |
| DrawerHeader | string? | null | Visible DrawerContent.Title value. |
| OpenDetails | bool | false | Controlled request that opens the nested Drawer after render when true. |
| OnClose | EventCallback<dynamic?> | default callback | Receives the nested Drawer close result; the callback Task is awaited by the Drawer close pipeline. |

The common Class, Style, AdditionalAttributes and computed Id members are inherited from Bluent.Core.BluentComponentBase. Id is computed from an unmatched root id attribute rather than being an additional direct parameter. The root forwards AdditionalAttributes, Id, GetComponentClass() and GetComponentStyle() using the same convention as other Bluent components.

No DI service, service-registration extension, scoped host, duplicate-host registry, or host-owned disposal contract is part of MasterContainer. Its only consumer extension points are the two render fragments and the seven parameters above.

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
