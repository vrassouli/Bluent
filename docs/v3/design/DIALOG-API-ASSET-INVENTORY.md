# Dialog #459 — API and asset inventory

> Isolated v3 development inventory. This is not a released package manifest or approval to add new public API.

## Existing public service contract

- Package `Bluent.UI`; interface `Bluent.UI.Services.Abstractions.IDialogService`.
- Two `ShowMessageBoxAsync` overloads and three `ShowAsync` overloads are inventoried in [the canonical Dialog record](../components/dialog.md#idialogservice).
- Service configuration is `Bluent.UI.Components.DialogConfiguration` and `DialogConfigurator`.
- `DialogSize`: `Small`, `Medium`, `Large`, `FullWidth`.
- `MessageBoxButton` (`[Flags]`): `Ok`, `Yes`, `Cancel`, `No`, `Retry`, `Abort`.
- `MessageBoxResult`: `Ok`, `Cancel`, `Yes`, `No`, `Retry`, `Abort`.
- `DialogAction`: `Text`, `Result`, `Primary`, `FormToSubmit`, `Callback`.
- `Dialog.Close(dynamic? result = null)` and `OnClose` callback form the close/result path.

## Direct and inherited parameters

- Direct Dialog parameters: `AccessibleName`, `CloseButtonLabel`, `IsModal`, `EnableModalKeyboard`, `InitialFocusTargetId`, `UseStandardTitleHeading`, `AccessibleDescription`, `ChildContent`, `Size`, `OnClose`.
- `UseStandardTitleHeading` is service-owned plumbing; do not promote it as a new consumer-facing setting.
- Inherited `BluentComponentBase`: `AdditionalAttributes`, `Class`, `Style`, computed `Id` (user `id` is honored).
- Inherited `BluentUiComponentBase`: `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`.
- Issue #657 adds the init-only `DialogConfiguration.CloseOnOverlayClick` (default `true`), fluent `DialogConfigurator.SetCloseOnOverlayClick(bool enabled = true)`, It does not add a service overload, event, component parameter or enum member.

## Runtime/static assets

| Asset | Purpose | Maturity |
|---|---|---|
| `src/Bluent.UI/Components/DialogComponent/Dialog.razor` | Root surface, ARIA mapping when explicitly named, nested animation event boundary | Existing component source with v3 task changes |
| `Dialog.razor.cs` | Parameter validation, close state, event completion, #418 optional interop | Existing source; experimental opt-in features remain draft |
| `DialogContainer.razor(.cs)` | Stack ownership, Overlay sibling, focus restoration | Existing source; #418 integration |
| `DialogConfiguration.cs` / `DialogConfigurator.cs` | Service configuration and overlay dismissal policy | #657 adds per-instance setting and fluent setter |
| `src/Bluent.UI/Styles/Components/_dialog.scss` | Surface/size/layout/motion | v3 task styling change; must pass browser comparison |
| `src/Bluent.UI/wwwroot/v3/issue-418-dialog-focus.preview.js` | Named modal keyboard, initial focus, focus restoration | Experimental #418 asset, loaded on-demand; not a general/global script |
| `DialogInitialFocusContent.razor` | Showcase-only focus target fixture | Demo asset, not a new library component/API |
| `Dialogs.razor` | Service overloads/sizes/modal/action/MessageBox examples | Demo route `/components/dialogs` |
| `DialogContainerTests.cs` | Renderer/regression assertions | Tests |

## Ownership and exclusions

- `DialogContainer` owns stack entries and creates a separate Overlay sibling only for modal contexts.
- `Dialog` owns the surface and `Close(result)` transition; caller-owned actions with callbacks remain open unless callback explicitly closes.
- Caller owns typed content, RenderFragment content, initial-focus target and any custom close/complete action.
- The browser module is only imported for explicit named/focus behaviors; it is not a global Dialog prerequisite.
- MessageBox message is rendered as `MarkupString`; consumer is responsible for trusted markup/sanitization.
- No new localization resource, token namespace, installation script, package, NuGet artifact or release asset is added by #459 at this checkpoint.

## Audit rules

1. Do not rename `formToSumbit` in `DialogConfigurator.AddAction`; it is source API.
2. Keep legacy unnamed dialogs unchanged in default ARIA/keyboard behavior until the foundation/API gate explicitly accepts a default.
3. Do not claim `aria-modal` for ordinary `Modal=true` legacy dialogs; the current source emits it only for named modals with `EnableModalKeyboard=true`.
4. Do not treat MessageBox HTML as safe for untrusted strings.
5. Re-run the service/renderer tests and live browser flow after edits to DialogContainer, the focus module, or component boundary.