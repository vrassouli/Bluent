# Containers — design and API contract

> **Status:** editable engineering proposal and delegated AI source review for Issue #544. This is not an independent human designer signature, a pixel-diff certification or a released v3 API.

## Provenance

- Penpot file: **Bluent v3 Design System**
- File ID: b64f6665-c9ab-80b5-8008-c4ac99d9d000
- Page 127 — **Containers Host & DI Contract**
- Page ID: 0d68bf3d-d0b1-80ec-8009-1e9aecc89aa0
- Board 1, public host composition: 0d68bf3d-d0b1-80ec-8009-1e9aecfa1d33
- Board 2, DI scope and render-mode contract: 0d68bf3d-d0b1-80ec-8009-1e9aeed719cb
- Board 3, lifecycle/accessibility/acceptance: 0d68bf3d-d0b1-80ec-8009-1e9af014eb6f

The boards are native editable Penpot shapes in the owned design file. Page 39 (#494) remains the public component routing inventory and is not treated as this issue's component design.

## Source-backed inventory

- Public Razor component: Bluent.UI.Components.Containers, package Bluent.UI.
- Base type: ComponentBase.
- Direct parameters: none.
- Slots, events, callbacks, public methods and binding: none.
- Root purpose: compose the five service rendering hosts once within the interactive app root.
- Internal children: DialogContainer, DrawerContainer, PopoverContainer, TooltipContainer, ToastContainer.
- Public services: IDialogService, IDrawerService, IPopoverService, ITooltipService, IToastService.
- Registration entry point: AddBluentUI(ServiceLifetime lifetime = ServiceLifetime.Scoped).
- Dedicated public styling tokens, CSS, JS module or assets: none.

## Fluent 2 alignment and ownership

Containers is not a visual surface in the Fluent 2 component catalog. It is Blazor application infrastructure analogous to a shared portal/overlay host. Its design goal is predictable ownership and lifecycle, not a new branded panel or widget.

The host therefore stays visually and semantically neutral: no background, border, radius, focus target, role, accessible name, keyboard model or live region. The Dialog, Drawer, Popover, Tooltip and Toast surfaces own their corresponding Fluent 2 surface patterns, visual tokens, semantics and interaction. Their individual component references remain authoritative for those decisions.

## API and lifetime decision

1. Keep the public component as a parameterless composition root. Do not add a generic overlay child API, arbitrary host slots, configuration parameters or public host registration handle.
2. Keep AddBluentUI() defaulting to Scoped. Host and callers need to observe shared service instances through the same interactive DI scope. Other lifetimes are accepted by the broader registration overload but are not verified as a supported multi-host rendering contract.
3. Register an internal ContainersHostRegistry as scoped with TryAddScoped. Acquire() returns an idempotent disposable lease; a second acquisition in the same scope throws a diagnostic InvalidOperationException; disposal releases the lease.
4. The registry is a host-cardinality guard only. It does not own overlay requests, events, results, timeouts, JS references or child host lifecycle.
5. The public service interfaces remain consumer request APIs. The current concrete host implementations subscribe to Bluent's own internal service classes, so arbitrary interface replacement is not documented as a supported host extension point.
6. Static SSR does not become interactive because a host is rendered. A consumer must place the host under an active interactive renderer. Prerender and interactive attachment are distinct lifetimes.

## Accessibility and responsive ownership

The root component introduces no accessibility node and no focus stop. Each child surface retains the semantics, naming, keyboard handling, focus lifecycle, announcements and dismissal contract described in its own canonical reference. RTL affects child surface layout and logical placement, not declaration or keyboard order. Containers introduces no viewport sizing or responsive CSS.

## Acceptance matrix

| Area | Required evidence |
| --- | --- |
| Compiled public API | CLR public type, package/namespace, zero direct parameters and no API drift |
| Host cardinality | Duplicate host fails in one scope; independent scopes may each host one; disposal permits remount |
| Service behavior | All five services render through the one composed host |
| Lifecycle | Subscriptions and pending work are cleaned by child hosts; lease release is idempotent |
| Render modes | WebAssembly and production InteractiveServer; prerender/static SSR limitations recorded |
| Accessibility | No wrapper role/focus/ARIA semantics; inspect each child surface's keyboard/focus/name/live behavior |
| Layout | 320px and desktop; Light/Dark; Persian RTL; no horizontal overflow |
| Contrast/motion | Browser forced-colors and reduced-motion checks; native OS contrast/spoken AT reported only if run |
| Documentation | Canonical reference, examples, migration, task Skill, links and evidence |
| Compatibility | No v2.x source/assets, stable branch, release, NuGet or deployment changes |

## Current validation evidence

- Focused ContainersHostTests: 5/5 pass (2026-12-19).
- The tests cover zero direct parameters, duplicate rejection, idempotent lease release, independent scoped registries, root remount after renderer disposal and duplicate root fail-fast behavior.
- Consumer Release builds and real-browser/assistive-technology checks remain separately tracked in docs/v3/quality/evidence/issue-544/README.md.

## References

- [Canonical Containers component reference](../components/containers.md)
- [Issue #544](https://github.com/vrassouli/Bluent/issues/544)
- [Public Dialog contract](../components/dialog.md), [Drawer](../components/drawer.md), [Popover](../components/popover.md), [Tooltip](../components/tooltip.md), [Toast](../components/toast.md)
- [Penpot workflow](../PENPOT-WORKFLOW.md)
