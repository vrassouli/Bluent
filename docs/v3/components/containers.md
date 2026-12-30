# Containers

Containers is the shared, consumer-facing composition host for Bluent's service-driven Dialog, Drawer, Popover, Tooltip and Toast surfaces. It belongs once in the active interactive application layout; consumers request surfaces through the corresponding services.

> **Unreleased v3 work.** This record describes the isolated bluent-v3 development branch, not a released package contract. Existing 2.x documentation and packages remain authoritative for released consumers.

## Package and namespace

- Package: **Bluent.UI**
- Razor component: **Bluent.UI.Components.Containers**
- Source: src/Bluent.UI/Components/ContainersComponent/Containers.razor
- Registration: services.AddBluentUI() from Bluent.UI.Extensions

    @using Bluent.UI.Components

Containers derives from ComponentBase. It declares no direct parameters, child-content slots, callbacks, events, bindable values, public methods or independent styling API.

## Setup and placement

Register Bluent services in the application service collection:

    builder.Services.AddBluentUI();

The default lifetime is ServiceLifetime.Scoped. Keep that default for interactive applications: the overlay services and their host components communicate through scoped service instances and event subscriptions. AddBluentUI(ServiceLifetime) exposes other registration lifetimes for the wider Bluent service set, but Transient/Singleton overlay service lifetimes are not verified as a supported shared-host configuration.

Place one host in the interactive root layout:

    @using Bluent.UI.Components

    <main>
        @Body
    </main>

    <Containers />

Place it in the active interactive layout, not in every routed page, component showcase or dialog/drawer content. Layouts used as separate roots may each contain a host when they execute in independent DI scopes.

### One-host-per-scope invariant

The component acquires an internal scoped host lease during initialization. A second Containers instance in the same DI scope throws InvalidOperationException with a diagnostic explaining that only one host may be mounted. Disposing the host releases the lease, allowing a replacement layout/root to mount a new instance in that scope.

This invariant prevents two hosts from subscribing to the same service events and rendering the same request twice. It does not add a public API or alter the public Containers parameter surface.

## Service ownership

The host composes exactly five internal rendering hosts:

| Internal host | Consumer service | Surface |
| --- | --- | --- |
| DialogContainer | IDialogService | Dialog and message-box requests |
| DrawerContainer | IDrawerService | Drawer requests |
| PopoverContainer | IPopoverService | Service-triggered Popover surfaces |
| TooltipContainer | ITooltipService | Tooltip surfaces through the shared Popover host base |
| ToastContainer | IToastService | Transient notifications and live-region output |

Consumers inject the public service interfaces into their own components. The container is not a replacement for these services and does not expose a generic overlay API. See [Dialog](dialog.md), [Drawer](drawer.md), [Popover](popover.md), [Tooltip](tooltip.md) and [Toast](toast.md) for each service's public methods, configuration and behavior.

The interfaces are consumer invocation contracts. The current container implementations subscribe to Bluent's internal concrete service implementations; replacing those registrations with arbitrary custom implementations is not a supported host extension point.

## Composition and semantics

Containers is infrastructure, not an interactive widget. It adds no role, accessible name, tabindex, focus behavior, keyboard handling, live region, theme provider or independent overlay state. The child host and requested surface own their respective semantics and interaction:

- Dialog owns dialog naming, modality, focus and keyboard behavior according to its configuration.
- Drawer owns drawer presentation and its configured dismissal/focus behavior.
- Popover owns its trigger/surface relationship, placement and dismissal behavior.
- Tooltip remains a non-interactive description capability; interactive content belongs in Popover.
- Toast owns its intent-aware status/alert announcement and dismissal behavior.

Do not add focusable elements or ARIA widget semantics to the composition host. Do not nest another Containers component inside an overlay's content.

## Services, lifetime and lifecycle

AddBluentUI() registers the five overlay services with the supplied lifetime and defaults to Scoped. The scoped ContainersHostRegistry is an internal service registered independently with TryAddScoped; it owns only the one-host lease, not the overlay service state.

The child hosts own their subscriptions and asynchronous work:

- Dialog and Drawer subscribe to service requests and resolve outstanding requests when their host is disposed.
- Popover and Tooltip share PopoverContainerBase, which handles service subscriptions, queued JS operations and asynchronous disposal.
- Toast owns notification presentation, live-region output, dismissal timers and pending completion cleanup.

Disposing Containers releases only its host lease. Its child components dispose their own resources through Blazor's component lifecycle.

## Hosting and render modes

| Hosting mode | Status | Notes |
| --- | --- | --- |
| Interactive Server | Production-published runtime verified in Chrome and Edge for Issue #544 | The issue probe verified the real callback, Toast/live-region output, keyboard activation, LTR/RTL placement, reduced-motion and browser-emulated forced-colors behavior, and 320px overflow. |
| Interactive WebAssembly | Production-published runtime verified in Chrome and Edge for Issue #544 | The issue probe verified the real callback, Toast/live-region output, keyboard activation, LTR/RTL placement, reduced-motion and browser-emulated forced-colors behavior, and 320px overflow. |
| Interactive Auto | Not independently runtime-verified here | Validate the effective interactive renderer and its service scope in the consuming app. |
| Static SSR only | Limited | Static markup does not provide an interactive renderer for service-driven overlays or their JS-dependent behavior. |
| Prerender followed by interactivity | Verified by the production-published InteractiveServer/WASM probes | Treat prerender and the attached interactive renderer as distinct lifetimes/scopes; the host belongs in the active interactive scope. |

A successful .NET build does not prove that JS interop, browser focus, keyboard handling or live announcements work in a production interactive runtime. Record those checks separately.

## Styling, direction and assets

Containers introduces no CSS file, design token, static asset, package dependency or JS module. The individual overlay surfaces consume their own existing Bluent styles and JS interop. Theme, forced-colors, reduced-motion and RTL behavior remain owned by those surfaces and their shared primitives.

The host does not reorder DOM or keyboard content. Logical placement and text direction belong to the child surfaces.

## Common mistakes

### Rendering a host on every page

This can make two hosts subscribe to the same scoped service events. Put one Containers in the active interactive layout. The runtime guard now fails fast when a second host is mounted in one scope.

### Calling an overlay service without an interactive host

The request has no active surface host to render it. Ensure the component that injects the service is rendered under the layout containing Containers, and that the renderer is interactive.

### Registering overlay services with an unverified lifetime

The host and consumers must observe the same service instance. Keep the default Scoped lifetime unless a separately verified architecture establishes the required event and scope behavior.

### Treating service interfaces as host plug-in contracts

The interfaces are designed for consumers to request overlays. Current host subscriptions depend on internal Bluent service implementations; custom interface replacements are not verified.

## Related references

- [Dialog](dialog.md)
- [Drawer](drawer.md)
- [Popover](popover.md)
- [Tooltip](tooltip.md)
- [Toast](toast.md)
- [Hosting models and render modes](../quality/COMPONENT-LAB-RENDER-MODES.md)
- [Issue #544](https://github.com/vrassouli/Bluent/issues/544)

## Source and verification

- Main source: src/Bluent.UI/Components/ContainersComponent/Containers.razor
- Host registry: src/Bluent.UI/Components/ContainersComponent/ContainersHostRegistry.cs
- Registration: src/Bluent.UI/Extensions/ServiceCollectionExtensions.cs
- Interactive layout example: src/Bluent.UI.Demo.Pages/Layout/MainLayout.razor
- Demo: /components/containers, src/Bluent.UI.Demo.Pages/Pages/Components/ContainersShowcase.razor
- Tests: tests/RegexSampleGeneratorTest/ContainersHostTests.cs
- Verification date: 2026-12-19
- Runtime/browser evidence: see docs/v3/quality/evidence/issue-544/README.md and its retained four-cell Chrome/Edge × Server/WASM evidence (17 assertions per cell, including RTL/reduced-motion/browser-emulated forced-colors). The final exact-head hosted CI is tracked in PR #712.
