# Containers — API and asset inventory

| Surface | Classification | Source-backed result |
| --- | --- | --- |
| Containers | Public Razor component | Bluent.UI.Components.Containers |
| Base type | Inheritance | ComponentBase |
| Direct parameters | Public API | None |
| Child content | Public API | No slots |
| Events/callbacks/binding | Public API | None |
| Public methods | Public API | None |
| Shared services | Public API | IDialogService, IDrawerService, IPopoverService, ITooltipService, IToastService |
| Internal registration | DI | ContainersHostRegistry, scoped, registered via TryAddScoped |
| Render composition | Internal component dependencies | Five hosts: Dialog, Drawer, Popover, Tooltip, Toast |
| CSS | Assets | No Containers-specific stylesheet or stable CSS selector contract |
| JavaScript | Assets | No Containers-specific module; child hosts own their JS interop |
| Design tokens | Assets | No Containers-specific tokens |
| Localization | Assets | No Containers-specific resources; child surfaces own localized strings |
| Package dependencies | Assets | No new package dependency |

The public service interfaces are consumer-facing invocation contracts. The current host implementations depend on the library's internal concrete service implementations; arbitrary custom replacements are not an established extension point.

Compiled consumer references were verified by Release builds of the library and its Demo.Pages, Demo.SSR and Interactive.Client consumers. See the issue evidence README for exact branch-head results.
