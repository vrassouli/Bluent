# Containers — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Containers

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Containers
- Family: Dialog
- Demo route: /components/dialogs
- Consumer role: shared-overlay-host
- Composition: Mount once in the interactive layout/DI scope for service-driven overlays.

### Direct parameters

None recorded in the compiled contract.
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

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

Consumers inject the public service interfaces into their own components. The container is not a replacement for these services and does not expose a generic overlay API. See Dialog, Drawer, Popover, Tooltip and Toast for each service's public methods, configuration and behavior.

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
| Static SSR only | Limited | Static markup does not provide an interactive renderer for service-driven overlays or their JS-dependent behavior. |
| Prerender followed by interactivity | Verified by the production-published InteractiveServer/WASM probes | Treat prerender and the attached interactive renderer as distinct lifetimes/scopes; the host belongs in the active interactive scope. |
## Styling, direction and assets

Containers introduces no CSS file, design token, static asset, package dependency or JS module. The individual overlay surfaces consume their own existing Bluent styles and JS interop. Theme, forced-colors, reduced-motion and RTL behavior remain owned by those surfaces and their shared primitives.

The host does not reorder DOM or keyboard content. Logical placement and text direction belong to the child surfaces.
