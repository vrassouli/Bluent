# Drawer — Bluent v3 implementation record

> **In progress · unreleased v3 task branch.** This page documents Issue [#460](https://github.com/vrassouli/Bluent/issues/460). It is not a released NuGet API. Existing 2.x consumers must use the current 2.x component reference and installed package.

## Identity and maturity

| Field | Verified value |
|---|---|
| Family | Drawer / DrawerContent |
| Issue | [#460](https://github.com/vrassouli/Bluent/issues/460) |
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | src/Bluent.UI/Components/DrawerComponent/ |
| Styles | src/Bluent.UI/Styles/Components/_drawer.scss |
| Task branch | v3/issue-460-drawer → bluent-v3 |
| Demo | /components/drawers |
| Tests | tests/RegexSampleGeneratorTest/DrawerContainerTests.cs |
| Design | Owned Penpot file Bluent v3 Design System, page 77. The page title is marked AI REVIEWED; the three editable boards remain DESIGN DRAFT pending their own verified status/sign-off. |
| Maturity | Local implementation and automated checks are complete; Draft PR / hosted CI and remaining acceptance evidence are pending. No merge or release is implied. |

See the [design/API contract](../design/DRAWER-DESIGN-AND-API-CONTRACT.md) and [full public API/asset inventory](../design/DRAWER-API-ASSET-INVENTORY.md).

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
- EnableModalKeyboard is an explicit opt-in requiring a named modal Drawer and no responsive Breakpoint. The shared #418 module owns Escape, Tab/Shift+Tab containment, background inertness and the top stacked modal owner.
- InitialFocusTargetId is scoped to the Drawer; invalid or non-focusable targets fall back to focusing the Drawer root.
- ReturnFocusTargetId is explicit. Focus returns after the surface is removed only if the launcher is still connected and is not behind a remaining higher stacked surface.
- The icon-only close Button has a localized accessible name; DismissButtonLabel / configuration can override it.

The Overlay remains a generic sibling scrim. It does not become a dialog, keyboard or focus manager.

## Validation and evidence

Current local checkpoint:

| Check | Result |
|---|---|
| Bluent solution Release build, including Bluent.UI, Demo.Pages and Demo host | Pass, 0 warnings / 0 errors. |
| Full solution Release tests | Pass, 487/487. |
| Compiled CLR public API baseline | Pass, 140 types / 825 component properties / 200 methods; exact Drawer/DrawerContent migration regression 18/18 and canonical metadata checker pass. |
| Demo.Pages Release build | Pass, 0 warnings / 0 errors. |
| v3 docs and Skills contracts | Pass, 0 findings / 0 errors. |
| Overlay regression contract | Pass, 6/6. |
| Whitespace validation | Pass after Razor EOF cleanup (git diff --check). |
| Focused Drawer HtmlRenderer tests | Pass, 11/11 (including ThemeScope, nested-request disposal, result completion and dismiss-label regressions). |
| Sass source compilation | Pass; existing Sass dependency deprecation notices remain. |
| JavaScript syntax | Pass (node --check). |
| Demo host Debug build | Pass, 0 warnings / 0 errors (after typed OnClose callback fix). |

A final local Chrome / Debug WebAssembly smoke on 2026-12-07, after rebuilding the Demo host, verified a named surface with role=dialog and the expected accessible name; visible fixed header/footer with a long scrollable body; explicit Cancel closing the service Drawer; a detached Popover opening and Escape hiding it while the parent Drawer stays open; a nested Drawer opening and closing without removing its parent; and a scoped Dark/RTL Drawer opening and dismissing with Escape. The typed object? OnClose callback removed the previous BindToVoidMethodButExpectResult runtime exception. Diagnostics showed no Blazor/JavaScript runtime exception; one network 404 was reported without a surfaced URL. This was a targeted Chrome smoke, not a complete keyboard/focus acceptance matrix: final Tab/Shift+Tab containment and active-element focus-return were not independently asserted in this run. Edge, native OS contrast, spoken AT and pixel-diff evidence remain outstanding. Exact-head hosted CI and PR review remain outstanding.

## 2.x → v3 migration

The service overloads and existing enum values are retained. The v3 additions are opt-in: accessible name/description, explicit keyboard modality, initial/return focus targets, localized close labels, theme scope and the footer slot. Surface AccessibleName is emitted as aria-label; the visible DrawerContent title remains a separate h2. Existing unnamed usages do not silently become focus-trapping dialogs.

The visual geometry is corrected for the block axis: Top/Bottom Full uses viewport height rather than viewport width. Side Medium/Large widths are 592/940px (the earlier source used 600/950px). Content layout changes from a single overflow surface to a fixed header, scrollable body and fixed footer. Consumers should move persistent action buttons into DrawerContent.FooterContent rather than keeping them inside the scrollable body.

The existing 2.x Drawer reference remains authoritative for released packages. This task branch does not modify stable 2.x source, assets or NuGet packages.
