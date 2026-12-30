# Dialog — Bluent v3 implementation record (#459)

> **Development-only, unreleased v3 task branch.** This record describes `v3/issue-459-dialog` targeting `bluent-v3`. It does not change a released package or the 2.x consumer API. The existing [Dialog 2.x reference](../../components/dialog.md) remains authoritative for released packages.

## Identity and maturity

| Field | Value |
|---|---|
| Family / issue | Dialog / [#459](https://github.com/vrassouli/Bluent/issues/459) |
| Task branch / target | `v3/issue-459-dialog` → `bluent-v3` |
| Package / namespaces | `Bluent.UI` / `Bluent.UI.Components`, `Bluent.UI.Services.Abstractions` |
| Component source | `src/Bluent.UI/Components/DialogComponent/` |
| Service source | `src/Bluent.UI/Services/DialogService.cs`, `src/Bluent.UI/Services/Abstractions/IDialogService.cs` |
| Styles | `src/Bluent.UI/Styles/Components/_dialog.scss` |
| Showcase | `/components/dialogs` — `src/Bluent.UI.Demo.Pages/Pages/Components/Dialogs.razor` |
| Design | Owned Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `0a018e3b-8cb1-80f0-8009-0e3de20573c1` |
| Design boards | Anatomy `0a018e3b-8cb1-80f0-8009-0e3e4524c39c`; size/stack `0a018e3b-8cb1-80f0-8009-0e3e47a4d023`; responsive/a11y `0a018e3b-8cb1-80f0-8009-0e3e4cbe7745` |
| Status | In progress; local Chrome/WASM and production-published InteractiveServer probes each pass 31/31, including RTL, actual Light/Dark themes and browser-emulated Forced Colors. A four-cell Chrome/Edge × Server/WASM CI lane has been added; hosted results for the latest head are pending. The previous exact-head compatibility run had one unrelated Label Info / Chrome / `fa-IR` failure. PR [#604](https://github.com/vrassouli/Bluent/pull/604) remains Draft. |

The editable Penpot page and its three boards are now titled **AI REVIEWED · V3 PROPOSAL**. This is a technical/source-parity review, not independent designer approval. The size/stack board was reconciled to the implementation: Small 300px, Medium 600px, Large 900px and FullWidth fills the available viewport while preserving 16px safe insets. No pixel-diff certification, native OS or spoken assistive-technology acceptance is claimed.

## Issue #657 — configurable overlay click dismissal

**Completion:** [PR #732](https://github.com/vrassouli/Bluent/pull/732) merged into bluent-v3 on 2026-12-20 as 976b2a2b47b838c2f5a729f83d2e818dcc7a5c0f; Issue #657 is Closed and Project #5 is Done. This is unreleased v3 work and does not change the released 2.x package.

The modal overlay remains a sibling owned by `DialogContainer`; the Dialog surface does not absorb or own the backdrop. Each service-created instance now has an independent `DialogConfiguration.CloseOnOverlayClick` setting, also exposed through `DialogConfigurator.SetCloseOnOverlayClick(bool enabled = true)`. The default is **true** to preserve the previous behavior. Set it to `false` to ignore pointer clicks on that instance's overlay.

```csharp
// Direct configuration
await DialogService.ShowAsync(content, new DialogConfiguration
{
    CloseOnOverlayClick = false
});

// Fluent standard-title overload
await DialogService.ShowAsync<ConfirmationContent>(
    "Confirm changes", null,
    options => options.SetCloseOnOverlayClick(false));
```

This controls only the overlay click path. It does not change clicks inside the Dialog surface, explicit `Dialog.Close`/close-button actions, or the separately opted-in #418 Escape behavior. Keep a reachable explicit close path when disabling backdrop dismissal. Non-modal dialogs have no overlay, so the setting has no effect. Every overlay callback retains its own `DialogContext`; it may close only that context's Dialog.

Design reference: owned Penpot file **Bluent v3 Design System**, page `0a018e3b-8cb1-80f0-8009-0e3de20573c1`, board `7a328fe9-730b-808a-8009-202bc71c4029` (`#657 · Dialog overlay dismissal`). The board contrasts enabled/disabled backdrop behavior and records surface, explicit-close and stack ownership.

## Fluent 2 mapping and deliberate Bluent scope

Dialog is a focused surface presented above the application context, not a general-purpose page container. The v3 direction uses Fluent 2 surface/elevation, typography and spacing tokens already present in the host theme; the backdrop remains the separate Overlay sibling owned by `DialogContainer`. Header, scrollable content and action footer are distinct regions. Header and action row stay available while long content scrolls. Action order follows the inline end, with the primary action visually explicit. The surface is viewport-clamped rather than allowed to escape a short or narrow screen.

The task preserves the existing service and component API. It does not add a new public size, a second dialog service, a new generic Overlay, a new global token family, a custom focus manager or a new message-box content model. Modal visual composition and experimental keyboard modality remain separate: `Modal=true` creates the Overlay; the #418 draft keyboard contract is enabled only with the explicit named-modal opt-in.

## Source-derived public API

### `IDialogService`

| Signature | Result / behavior |
|---|---|
| `ShowAsync(RenderFragment content, DialogConfiguration? config = null)` | Opens caller-owned fragment content; returns `Task<dynamic?>` |
| `ShowAsync<TContentComponent>(IDictionary<string, object?>? parameters = null, DialogConfiguration? config = null)` | Opens a typed component with caller-owned layout/content; returns `Task<dynamic?>` |
| `ShowAsync<TContentComponent>(string title, IDictionary<string, object?>? parameters = null, Action<DialogConfigurator>? builder = null)` | Opens typed content in the standard title/header/actions composition; returns `Task<dynamic?>` |
| `ShowMessageBoxAsync(string title, string message)` | Standard OK message box; returns `Task<MessageBoxResult>` |
| `ShowMessageBoxAsync(string title, string message, MessageBoxButton buttons, MessageBoxButton? primaryButton = null)` | Selected message-box action; returns `Task<MessageBoxResult>` |

### `DialogConfiguration` and `DialogConfigurator`

`DialogConfiguration(bool modal = true, DialogSize size = DialogSize.Medium)` exposes immutable `Modal` and `Size`, plus init-only configuration values:

| Property | Type | Source contract |
|---|---|---|
| `ThemeScope` | `PortalThemeScope?` | Experimental #418 detached-portal theme snapshot |
| `AccessibleName` | `string?` | Null preserves the existing unnamed behavior; nonempty enables named-dialog semantics |
| `CloseButtonLabel` | `string?` | Localized accessible text alternative for the icon-only close control |
| `ReturnFocusTargetId` | `string?` | Explicit launcher element ID used by `DialogContainer` when the final dialog closes |
| `EnableModalKeyboard` | `bool` | Experimental #418 opt-in for modal Tab/Shift+Tab/Escape behavior |
| `InitialFocusTargetId` | `string?` | Experimental #418 target ID, scoped to a visible enabled element within the dialog |
| `AccessibleDescription` | `string?` | Visible description connected with `aria-describedby`; requires an accessible name |
| `CloseOnOverlayClick` | `bool` (default `true`) | Per-instance modal overlay pointer dismissal; `false` ignores only the overlay click |
| `UseStandardTitleHeading` | internal | Set by the title-bearing service overload; not a consumer API |

`DialogConfigurator` provides `SetModal(bool)`, `SetSize(DialogSize)`, `SetThemeScope(PortalThemeScope?)`, `SetAccessibleDialog(string)`, `SetAccessibleDialog(string, string closeButtonLabel)`, `SetAccessibleDescription(string)`, `SetReturnFocusTargetId(string)`, `SetModalKeyboardNavigation(bool enabled = true)`, `SetInitialFocusTargetId(string)`, `SetCloseButton(bool)` and `AddAction(string text, object? result = null, bool primary = false, string? formToSumbit = null, Action<Dialog, object?>? callback = null)`.

The `formToSumbit` spelling is the existing source API and is intentionally not renamed here. It maps to `DialogAction.FormToSubmit` and the HTML submit button `form` attribute.

Configuration validates that keyboard navigation requires both `Modal=true` and a nonempty `AccessibleName`. Initial focus and an accessible description also require an explicit name. When the icon-only close button is visible, a named dialog must also provide a nonempty localized `CloseButtonLabel`; alternatively hide that button and provide a separate reachable exit path in custom content.

### `Dialog` direct component and inherited parameters

| Parameter / member | Type | Default / source behavior |
|---|---|---|
| `AccessibleName` | `string?` | `null`; when set, emits `role="dialog"` and a programmatic focus target |
| `CloseButtonLabel` | `string?` | `null`; used as the close button's accessible label |
| `IsModal` | `bool` | `false` on direct component construction; service configuration defaults to modal |
| `EnableModalKeyboard` | `bool` | `false`; experimental named-modal keyboard opt-in |
| `InitialFocusTargetId` | `string?` | `null`; experimental scoped initial-focus target |
| `AccessibleDescription` | `string?` | `null`; visible description, only linked when a name is supplied |
| `ChildContent` | `RenderFragment?` | `null`; caller-owned content |
| `Size` | `DialogSize` | `Medium` |
| `OnClose` | `EventCallback<dynamic?>` | Empty callback; receives the close result once |
| `UseStandardTitleHeading` | `bool` | Service-owned parameter set by the standard title overload; not a general consumer option |
| `Close(dynamic? result = null)` | method | Starts dismissal and supplies the returned result |

Inherited from `BluentComponentBase`: `AdditionalAttributes` (`Dictionary<string, object>?`, captures unmatched HTML attributes), `Class`, `Style`, and computed `Id` (a supplied HTML `id` is respected). Inherited from `BluentUiComponentBase`: `Tooltip`, `TooltipContent`, `TooltipPlacement` (default `Placement.Top`), `TooltipAppearance` (default `PopoverAppearance.Default`) and `DisplayTooltipArrow` (default `false`). The Dialog root renders its component class and consumer style/attributes.

### Enums and action contract

- `DialogSize`: `Small`, `Medium`, `Large`, `FullWidth`.
- `MessageBoxButton` is a flags enum: `Ok`, `Yes`, `Cancel`, `No`, `Retry`, `Abort`.
- `MessageBoxResult`: `Ok`, `Cancel`, `Yes`, `No`, `Retry`, `Abort`.
- `DialogAction` exposes `Text`, `Result`, `Primary`, `FormToSubmit` and optional `Callback`.

A result action without a callback closes the Dialog and resolves its service task with `Result`. A callback action is caller-owned and does **not** close automatically; the callback must call `Dialog.Close(result)` when appropriate. Form submission remains native HTML form submission.

### Size and viewport behavior

| `DialogSize` | Surface width |
|---|---:|
| `Small` | 300px |
| `Medium` | 600px |
| `Large` | 900px |
| `FullWidth` | Available viewport width minus the 16px safe inset on each inline edge |

Every size is viewport-clamped; at an available layout viewport width of 1280px, `FullWidth` measures 1248px. Browsers with a classic 15px vertical scrollbar expose a 1265px layout client width inside a 1280px physical viewport, so the resulting surface is 1233px while preserving the same 16px inset on both sides. Short viewports constrain the surface height, while only the content body scrolls. A real Chrome browser probe measures all four sizes after the entrance animation has settled in both WebAssembly and production-published InteractiveServer.

### Theme, RTL and Forced Colors

Dialog surface colors continue to use host Light/Dark theme tokens; the portal inherits the document's logical direction and the action row follows RTL without creating horizontal overflow. Under `@media (forced-colors: active)`, the Dialog opts into system color adjustment, uses `Canvas`/`CanvasText`, exposes a `CanvasText` border and removes the shadow that may disappear in high-contrast modes. The 31-check Chrome probe verifies real theme token changes, RTL geometry and Chromium Forced Colors emulation; it is not native Windows Contrast Themes or spoken assistive-technology acceptance.

## Usage

### Typed content with the standard title and close button

```razor
@using Bluent.UI.Components
@using Bluent.UI.Services.Abstractions

@inject IDialogService DialogService

<Button Text="Review" OnClick="OpenReview" />

@code {
    private async Task OpenReview()
    {
        var result = await DialogService.ShowAsync<ReviewDialogContent>(
            "Review details",
            parameters: null,
            builder: config => config.SetSize(DialogSize.Medium));

        // result is null when the user dismisses without a result action.
    }
}
```

### Caller-owned RenderFragment

```csharp
RenderFragment content = builder =>
{
    builder.OpenElement(0, "p");
    builder.AddContent(1, "Caller-owned dialog content.");
    builder.CloseElement();
};

var result = await DialogService.ShowAsync(content);
```

### Explicit experimental named modal (foundation #418)

```razor
<Button id="review-launcher" Text="Open review" OnClick="OpenNamedReview" />

@code {
    private Task OpenNamedReview() => DialogService.ShowAsync<ReviewDialogContent>(
        "Review details",
        null,
        config => config
            .SetAccessibleDialog("Review details", "Close review details")
            .SetAccessibleDescription("Review the information, then continue or close this dialog.")
            .SetModalKeyboardNavigation()
            .SetInitialFocusTargetId("review-first-field")
            .SetReturnFocusTargetId("review-launcher"));
}
```

This is an experimental v3 opt-in inherited from #418, not the default behavior of an unnamed or ordinary legacy Dialog. The content component owns `review-first-field`; the target must exist within the rendered dialog and be visible/enabled when initial focus is applied. The named modal's keyboard module owns Tab/Shift+Tab wrapping and Escape while it is the top modal. The container restores focus to the explicit launcher after the final dialog closes and avoids restoring behind an active nested dialog. Custom content must still provide a logical and reachable close/complete action.

### Message box

```csharp
var result = await DialogService.ShowMessageBoxAsync(
    "Delete project?",
    "This action cannot be undone.",
    MessageBoxButton.Yes | MessageBoxButton.Cancel,
    MessageBoxButton.Yes);
```

`MessageBoxDefaultContent` currently renders its message as `MarkupString`. Pass only trusted, application-authored markup. Do not pass untrusted user input, database text or externally supplied HTML as the message without an explicit safe encoding/sanitization boundary. This v3 record does not change the existing message representation.

## Composition, layout and interaction

- `DialogContainer` owns the stack. It renders a separate `dialog-wrapper` for each context and, for modal contexts, an Overlay sibling behind that Dialog. A non-modal dialog has no Overlay; the underlying page remains available.
- Nested dialogs are independent stack entries. Closing a child returns to its parent context; closing the final dialog can restore focus to the explicit launcher.
- `Small` is 300px; `Medium` is the 600px default; `Large` is 900px; `FullWidth` stretches within the fixed viewport insets. These are maximum design widths, not promises to overflow a narrow viewport.
- The surface is inset from viewport edges and constrained by viewport height. Header and action footer are non-scrolling flex regions; the body is the vertical scroll region and uses contained overscroll. Actions can wrap when available inline width is insufficient.
- At widths up to 480px, internal padding tightens while the surface retains safe viewport gutters. The host's `dir="rtl"` is inherited; actions use flex-end/inline-end intent rather than forcing an LTR order.
- Standard and reduced-motion CSS use the existing Fluent token animation duration; the reduced-motion rule makes the animation imperceptibly short while retaining the existing animation-end lifecycle hook. Dialog exit completion is idempotent; nested content animation-end events are stopped at the inner event boundary.
- Light/Dark surfaces, text, borders, scrim and elevation rely on the current host token/theme context. `SetThemeScope` remains an experimental #418 portal opt-in and does not create a new public theme system.

## Accessibility and maturity boundaries

The plain legacy Dialog path does not silently acquire a role, accessible name, `aria-modal`, keyboard trap or Escape dismissal merely because it is visually modal. The #418 path is explicitly opt-in: supply a name, use the localized close label when the icon button is present, and call `SetModalKeyboardNavigation()` only for a modal dialog. A visible description is linked only when a name and description are provided. `aria-modal="true"` is emitted only for a named modal with the keyboard opt-in. The initial focus helper accepts a visible, enabled target inside the dialog and otherwise falls back to focusing the Dialog root.

These are experimental v3 foundation semantics on the isolated task branch; the broader native OS, spoken screen-reader, physical keyboard and cross-browser acceptance gates remain separate. Chromium DOM/AX inspection and browser-emulated forced colors are not equivalent to spoken Narrator/NVDA/VoiceOver or native Windows Contrast Themes, and no blanket WCAG certification is claimed here.

## Source and verification

- Component: `src/Bluent.UI/Components/DialogComponent/Dialog.razor` and `.razor.cs`.
- Stack/configuration: `DialogContainer.razor`, `DialogContainer.razor.cs`, `DialogConfiguration.cs`, `DialogConfigurator.cs`, `DialogContext.cs`.
- Service/types: `IDialogService.cs`, `DialogService.cs`, `DialogAction.cs`, `DialogSize.cs`, `MessageBoxButton.cs`, `MessageBoxResult.cs`.
- Styles: `src/Bluent.UI/Styles/Components/_dialog.scss`.
- Experimental keyboard/focus helper from #418: `src/Bluent.UI/wwwroot/v3/issue-418-dialog-focus.preview.js` (loaded on demand for explicit named/focus opt-ins only).
- Showcase: `src/Bluent.UI.Demo.Pages/Pages/Components/Dialogs.razor` and `DialogInitialFocusContent.razor`.

Focused renderer tests: `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DialogContainerTests`.
Builds: `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror`, plus the Demo.Pages and WebAssembly Demo projects. Browser, native OS/AT and hosted CI evidence must be recorded with their exact test environment and task head before Review.

## Migration and compatibility

This work is isolated to `bluent-v3`. No new package, stable release, `Dev`/`main` merge, 2.x package change, deployment or installation syntax is implied. Existing 2.x consumers continue to use [the released Dialog reference](../../components/dialog.md). The viewport/scroll/reduced-motion behavior is covered by retained long-content and constrained-viewport browser evidence; the public API signatures and enum values remain unchanged. The change remains unreleased until the wider v3 release process.

Migration impact is tracked in [M47](../design/MIGRATION-IMPACT-LEDGER.md). Design and acceptance decisions are in the [Dialog design/API contract](../design/DIALOG-DESIGN-AND-API-CONTRACT.md) and [API/asset inventory](../design/DIALOG-API-ASSET-INVENTORY.md).