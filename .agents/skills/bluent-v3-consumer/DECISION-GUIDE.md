# Bluent 3.0 Component Decision Guide

Choose by responsibility and interaction contract, not visual similarity. Open the selected reference before writing Razor.

| User need | Preferred capability | Alternatives | Selection rule |
|---|---|---|---|
| Tabular records | DataGrid | DataList for card templates; ItemsList for simple rows | Choose by data density and column behavior, not by whether the data is enumerable. |
| Repeated record cards | DataList | ItemsList for compact rows; DataGrid for columns | Use the documented item template and selection contract. |
| Simple selectable rows | ItemsList | DataList for rich templates; MenuList for commands | ItemsList/ListItem is the list family; MenuList is for commands. |
| Hierarchical data | Tree | HierarchyTreeBrowser / HierarchyItemBrowser for specialized workflows | Use TreeItem only in the documented Tree composition. |
| Blocking decision | Dialog / IDialogService | Drawer for a larger side workflow | Dialog is service-driven and uses the shared Containers host. |
| Large side workflow | Drawer / IDrawerService | Dialog for blocking decisions; Popover for anchored content | DrawerContent is not a standalone widget. |
| Anchored interactive content | Popover | Menu for commands; inherited Tooltip parameters for descriptions | There is no standalone general Tooltip widget; use the documented inherited Tooltip parameters or ITooltipService. |
| Target-anchored commands | Menu / MenuList | ContextMenu for native context invocation | MenuList owns menu semantics and keyboard behavior. |
| Right-click or long-press context actions | ContextMenu | Menu for explicit trigger-based commands | Preserve native editing context menus. |
| Transient operation feedback | Toast / IToastService | MessageBar for persistent status | Use the shared host; do not hand-build live regions. |
| Persistent page warning | MessageBar | Toast for transient feedback | Choose by persistence and interruption level. |
| Indeterminate activity | Spinner / AppBusyIndicator | Skeleton for known content; ProgressBar for measurable progress | Do not show a percentage without determinate progress. |
| Known content loading | Skeleton | Spinner for compact activity | Preserve layout stability. |
| Determinate completion | ProgressBar | Gauge for a bounded value | Use ProgressBar for task completion. |
| Scalar value with range zones | Gauge | ProgressBar for task progress; Chart for series | Read the Gauge reference for bounds and color precedence. |
| Multi-series visualization | Chart | DataGrid for exact values; Gauge for one value | Chart uses the Charts package and separate Dataset/Title/Legend/Tooltip contracts. |
| Editable diagram or drawing | Diagram / DrawingCanvas | Chart for quantitative series | Do not model editable geometry as a chart. |
| Primary navigation | NavList | Breadcrumb for location; TabList for peer views; Menu for commands | Navigation, tabs and command menus have different semantics. |
| Dockable IDE workspace | DockPanel family | SplitPanelContainer for fixed resizable regions | DockService owns active panel state; SplitPanelContainer owns region geometry. |
| Multi-document workspace | MdiTab family | TabList for ordinary peer views | Do not emulate MDI with ordinary tabs. |
| Structured property editing | PropertyEditor | Fixed form fields for known schemas | Use documented type mappings and extension points. |
| Guided multi-step workflow | Wizard / WizardStep | TabList for peer views | Wizard owns step navigation and lifecycle. |
| Responsive layout | Stack / TileLayout / SplitPanelContainer / MediaQuery | CSS grid/flex only when Bluent has no matching responsibility | Do not recreate component-owned resize behavior. |
| Persian / RTL UI | Same semantic component with RTL foundations | No separate Persian-only widget choice | Set document direction and validate component-specific behavior. |

## Application composition patterns

- [Application Shell](references/pattern-application-shell.md)
- [CRUD Pages](references/pattern-crud-pages.md)
- [Master / Detail](references/pattern-master-detail.md)
- [Forms and Validation](references/pattern-forms-validation.md)
- [Search and Filtering](references/pattern-search-filtering.md)
- [Data Management](references/pattern-data-management.md)
- [Dashboard](references/pattern-dashboard.md)
- [Navigation](references/pattern-navigation.md)
- [Enterprise Workspace / IDE](references/pattern-enterprise-workspace.md)
- [Multi-document Interface](references/pattern-mdi.md)
- [Property Editor](references/pattern-property-editor.md)
- [Dialog, Drawer and Overlay Workflows](references/pattern-overlay-workflows.md)
- [Charts and Diagrams](references/pattern-charts-diagrams.md)
- [Responsive Layout](references/pattern-responsive-layout.md)
- [Persian and RTL Applications](references/pattern-persian-rtl.md)
- [Loading and Feedback](references/pattern-loading-feedback.md)
- [Wizard Workflows](references/pattern-wizard-workflows.md)

## Selection rules

- Prefer a dedicated Bluent component when it owns the semantics, keyboard model, state synchronization, responsive behavior or service lifecycle required.
- DataGrid, DataList and ItemsList are not interchangeable.
- Dialog, Drawer, Popover, Tooltip, Menu and ContextMenu are not interchangeable.
- Do not instantiate internal hosts, abstract bases or composition-only implementation types as standalone widgets.
- If no verified Bluent capability satisfies the requirement, state the gap and propose the smallest justified custom implementation.
