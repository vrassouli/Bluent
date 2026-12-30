# Popover — public API, events, types and asset inventory (#457)

This inventory is checked against the current `bluent-v3` source. It separates consumer-visible API from the internal detached-surface portal and JavaScript interop machinery. `Popover` declares no nested public C# types and no public Blazor `EventCallback` parameters.

## Consumer-facing Blazor contract

| Surface | Public member | Type / signature | Default / notes |
|---|---|---|---|
| Component | `Popover` | `public partial class Popover : IDisposable` | Namespace `Bluent.UI.Components`. |
| Required fragment | `Trigger` | `[Parameter, EditorRequired] RenderFragment` | Rendered in the consumer's Blazor tree. |
| Required fragment | `Surface` | `[Parameter, EditorRequired] RenderFragment` | Detached contextual content rendered by the shared portal host. |
| Parameter | `Placement` | `Bluent.Core.Placement` | `Top`; all 12 existing enum members are accepted. |
| Parameter | `Offset` | `int` | `6`, Floating UI offset. |
| Parameter | `Padding` | `int` | `5`, viewport `shift` padding. |
| Parameter | `DisplayArrow` | `bool` | `true`, decorative CSS/DOM arrow. |
| Parameter | `KeepSurface` | `bool` | `false`, retain a hidden detached surface. |
| Parameter | `AccessibleTriggerState` | `bool` | `false`, experimental opt-in for supported button-trigger `aria-expanded` / `aria-controls`. |
| Parameter | `SurfaceRole` | `string?` | `null`, explicit canonical ARIA role. |
| Parameter | `SurfaceAriaLabel` | `string?` | `null`, author-provided surface name. |
| Parameter | `SurfaceAriaLabelledBy` | `string?` | `null`, space-separated ID references; mutually exclusive with `SurfaceAriaLabel`. |
| Parameter | `TriggerEvents` | `string?` | `"click"`; `null` disables automatic trigger binding. |
| Parameter | `HideEvents` | `string?` | `null`, optional trigger events that hide the surface. |
| Parameter | `SameWidth` | `bool` | `false`, match surface width to trigger. |
| Parameter | `Appearance` | `PopoverAppearance` | `Default`; values `Default`, `Brand`, `Inverted`. |
| Cascading value | `ThemeScope` | `PortalThemeScope?` | Inherited portal theme; not a configurable Popover parameter. |
| Owner method | `SetTrigger(IBluentComponent)` | `public void` | Registers trigger and detached surface. |
| Owner method | `Show()` | `public void` | Shows the registered surface. |
| Owner method | `Close()` | `public void` | Closes the registered surface. |
| Owner method | `RefreshSurface(bool updatePosition = false)` | `public void` | Refreshes fragment; optional position refresh. |
| Owner lifecycle | `Dispose()` | `public void` | Destroys this trigger registration and owned JS resources. |

### Events and callbacks

- `Popover` has **no public .NET events or `EventCallback` parameters**.
- `TriggerEvents` and `HideEvents` are DOM event-name lists, not callback delegates. `TriggerEvents` defaults to `click`; `HideEvents` defaults to `null`. The component splits supplied lists on comma, whitespace and semicolon. `null` trigger events allows imperative owner control.
- The public `IPopoverService` abstraction exposes five commands: `SetTrigger(RenderFragment, PopoverConfiguration)`, `Show(string triggerId)`, `Close(string triggerId)`, `RefreshSurface(string triggerId)`, and `Destroy(string triggerId)`.
- The concrete `PopoverService` is internal. Its `OnSetTrigger`, `OnShowSurface`, `OnHideSurface`, `OnRefreshSurface`, and `OnDestroy` notifications are internal portal plumbing, not consumer subscriptions. Async service paths and event argument classes are internal.

## Public and internal types

| Type | Visibility / location | Contract |
|---|---|---|
| `PopoverAppearance` | Public enum, `Bluent.UI.Components` | `Default`, `Brand`, `Inverted`. |
| `Placement` | Public enum, `Bluent.Core` | `Top`, `TopStart`, `TopEnd`, `Bottom`, `BottomStart`, `BottomEnd`, `Left`, `LeftStart`, `LeftEnd`, `Right`, `RightStart`, `RightEnd`. It is not nested in Popover. |
| `PopoverSettings` | Public record, `Bluent.UI.Components` | JS-facing settings: trigger ID, nullable trigger/hide event arrays, placement, offset, padding, `SameWidth`, `AccessibleTriggerState`. `IsTooltip` is internal compatibility state, not a Popover option. |
| `PopoverConfiguration` | Public class, `Bluent.UI.Components`; constructor internal | Public read-only `Appearance` and `KeepSurface`; surface settings, theme, visibility, detached ID, arrow and ARIA state are internal implementation details. |
| `PopoverContext` | Public class, `Bluent.UI.Components.PopoverComponent` | Public constructor; public `Content: RenderFragment` and `Config: PopoverConfiguration`; internal surface reference. |
| `PopoverContainer` | Public partial Razor host, `Bluent.UI.Components.PopoverComponent` | Portal infrastructure used by the shared `Containers` host; not a replacement for consumer-facing `Popover`. |
| `PopoverContainerBase<TPopoverService>` | Public generic host base | Shared detached-surface rendering/lifecycle infrastructure. |
| `PopoverSurfaceAccessibilityContract` | Internal helper | Validates explicit surface role/name contract. |
| `PopoverService` | Internal concrete service | Publishes host lifecycle notifications. |
| `IPopoverEventHandler` | Internal interface | Container/service event handling. |
| `PopoverInterop`, `PopoverCommandQueue` | Internal interop types | JavaScript module and ordered command lifecycle. |
| `*Popover*EventArgs` | Internal service types | Trigger registration, show/hide, refresh and destroy event payloads. |

There are **no nested public types declared inside `Popover`**. A public member on an internal declaring type does not become consumer-facing package API.

## Interop and runtime events

`PopoverSettings` is mirrored by `src/Bluent.UI.Scripts/src/Popover/PopoverSettings.ts`. `PopoverInterop` imports the packaged ES module `./_content/Bluent.UI/bluent.ui.js`; the JS `Popover.create(dotNetRef)` factory owns one registration per trigger.

The runtime uses Floating UI `computePosition` with `flip`, `shift`, `offset` and optional arrow middleware; `autoUpdate`; and owned `ResizeObserver` / `MutationObserver` resources. Configured trigger events open the surface; optional hide events, outside-pointer interaction and scoped Escape handling dismiss it. Escape closes the latest active surface and restores focus to its connected, enabled trigger. Outside click closes without stealing focus. Nested surfaces are separate registrations. Reopening cancels a pending hide; reduced-motion and interrupted transitions are accounted for. Disposal releases only the owner's listeners, timers and observers and does not dispose sibling Popovers.

## Source and package asset inventory

| Asset | Path | Purpose |
|---|---|---|
| Razor component | `src/Bluent.UI/Components/PopoverComponent/Popover.razor` | Trigger and required surface fragments. |
| Component implementation | `Popover.razor.cs` | Parameters, service wiring, owner methods, initialization diagnostic. |
| Detached surface | `PopoverSurface.razor` | Portal surface markup and ARIA role/name attributes. |
| Portal host | `PopoverContainer.razor`, `PopoverContainer.razor.cs`, `PopoverContainerBase.cs` | Shared detached-surface host. |
| Public config/data | `PopoverAppearance.cs`, `PopoverSettings.cs`, `PopoverConfiguration.cs`, `PopoverContext.cs` | Public enum, settings record and content/configuration context. |
| Service | `src/Bluent.UI/Services/Abstractions/IPopoverService.cs`, `PopoverService.cs` | Public five-method abstraction and internal concrete implementation. |
| Internal service events | `src/Bluent.UI/Services/EventArguments/*Popover*EventArgs.cs` | Internal lifecycle notifications. |
| Interop | `src/Bluent.UI/Interops/PopoverInterop.cs`, `Abstractions/IPopoverEventHandler.cs`, `PopoverCommandQueue.cs` | JS module, callbacks and ordered lifecycle commands. |
| TypeScript | `src/Bluent.UI.Scripts/src/Popover/Popover.ts`, `PopoverSettings.ts` | Runtime positioning, DOM events, dismissal/focus and settings. |
| Component style | `src/Bluent.UI/Styles/Components/_popover.scss` | Surface, arrow and appearance rules. |
| Compiled CSS | `src/Bluent.UI/Styles/Components/components.css`, `src/Bluent.UI/wwwroot/bluent.ui.components.min.css` | Compiled source/package styles. |
| Demo | `src/Bluent.UI.Demo.Pages/Pages/Components/Popovers.razor` | Interactive public-feature/state showcase. |
| Runtime probe | `scripts/quality/probe_v3_popover_runtime.mjs` | Real Chrome/Edge lifecycle and placement coverage. |

No dedicated Popover image, SVG, font or icon file exists; the arrow is component markup/CSS. The stylesheet uses existing tokens including `--zIndexPopover`, `--colorNeutralBackground1`, `--colorNeutralForeground1`, `--spacingVerticalS`, `--spacingHorizontalS`, `--shadow16`, `--borderRadiusMedium`, `--colorTransparentStroke`, `--fontFamilyBase`, `--fontSizeBase300`, `--fontWeightRegular`, `--lineHeightBase300`, `--durationSlower`, `--curveDecelerateMid`, `--colorNeutralForegroundOnBrand`, `--colorBrandBackground`, `--colorNeutralForegroundStaticInverted`, and `--colorNeutralBackgroundStatic`. `prefers-reduced-motion: reduce` sets transition duration and delay to zero.

## Explicit exclusions / Bluent-specific departures

- No public `Size` enum, `MaxWidth`, `MinWidth`, `Delay`, `IsModal`, `FocusTrap`, content-direction, or generic menu-keyboard parameter exists.
- Width and rich-content sizing are consumer-owned. The shared surface uses `width: max-content`, `max-height: 100vh`, `overflow: auto`, and optional `SameWidth`; consumers may bound inline size and provide inner scrolling.
- Light/Dark theme is inherited through `PortalThemeScope`; the three `PopoverAppearance` values are independent appearance modes. The component has no separate public size matrix.
- `SurfaceRole="dialog"` does not turn Popover into modal Dialog. Menu/listbox semantics and their specialized keyboard model are not inferred from arbitrary children.
- Browser-emulated forced-colors, source checks and screenshots do not prove native Windows Contrast Themes, spoken screen-reader conformance, or a human-approved visual parity baseline.