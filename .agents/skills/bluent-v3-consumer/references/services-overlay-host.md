# Overlay host and service ownership

Containers is the shared composition host for Bluent's service-driven Dialog, Drawer, Popover, Tooltip and Toast surfaces.

- Register services with AddBluentUI(); the documented default lifetime is Scoped.
- Mount one Containers host in the active interactive layout/DI scope.
- Do not mount a host on every routed page or inside overlay content.
- Static SSR alone cannot render interactive service-driven overlays.

| Service | Surface | Reference |
|---|---|---|
| IDialogService | Dialog and message-box requests | component-ui-dialog.md |
| IDrawerService | Drawer requests | component-ui-drawer.md |
| IPopoverService | Service-triggered Popover surfaces | component-ui-popover.md |
| ITooltipService | Non-interactive descriptions | services-theme-and-utilities.md |
| IToastService | Transient operation feedback | component-ui-toast.md |

Dialog owns modality/focus/keyboard behavior. Drawer owns its presentation and configured dismissal. Popover owns anchored positioning and dismissal. Tooltip is descriptive and exposed through inherited tooltip parameters or ITooltipService; it is not a standalone widget. Interactive content belongs in Popover. Toast owns announcement and dismissal lifecycle. Read the linked component reference before calling a service method; do not invent overloads, options, result types or lifetimes.
