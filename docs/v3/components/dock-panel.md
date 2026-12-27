# DockPanel family

> **Issue #482 · Bluent v3 · unreleased.** This is the v3 task-branch contract, not a released package reference. The existing 2.x DockPanel reference remains authoritative for released 2.x consumers.

The DockPanel family composes named application tool areas. DockPanel registers content under a DockName. DockBar presents registered panels as native toggle-button actions. DockContainer displays the active panel and coordinates its containing SplitPanel region. IDockService owns registration, active panel and dock-mode state. SplitPanel continues to own region sizing, workspace-level floating overlay layering, constraints and resize interaction.

DockPanel is an application-shell composition primitive. It is not a drag-and-drop docking framework, tab tear-off surface, modal dialog or persisted workspace layout system.

## Package and registration

Package: Bluent.UI. Namespace: Bluent.UI.Components.

Register services through AddBluentUI(). The default service lifetime is scoped; applications that override the lifetime must keep the dock service consistent with the component scope.

## Public component API

### DockPanel

| Parameter | Type | Default / contract |
|---|---|---|
| DockName | string | EditorRequired |
| Icon | IconDefinition? | EditorRequired |
| Title | string | EditorRequired |
| ChildContent | RenderFragment | EditorRequired |
| HeaderContent | RenderFragment? | null |
| MoreActionsContent | RenderFragment? | null |

Public methods: Activate(), SetDockName(string), SetStateHasChanged().

The component registers itself during initialization and unregisters on disposal. A dynamic DockName change removes the old registration before the new one is added. Disposal is idempotent and removes any remaining registration/active reference.

### DockBar

| Parameter | Type | Default |
|---|---|---|
| DockName | string | required |
| DisplayTitle | bool | false |
| Orientation | Orientation | Horizontal |
| RotateItems | bool | false |

Each panel is represented by a Bluent Button with Toggled bound to service active-panel state. When DisplayTitle is false, the button exposes the panel title as aria-label and tooltip. When titles are displayed, the visible text is the accessible name.

The root is a role=group; the application supplies an accessible group name through aria-label or aria-labelledby. Native Tab order and Button activation are retained. DockBar does not implement a tablist, roving tabindex or a second arrow-key model.

### DockContainer

| Parameter | Type | Default | Contract |
|---|---|---|---|
| DockName | string | required | Area whose active panel is displayed. |
| DefaultSize | int | 150 | Initial size used when the area enters Floating mode and has no current size. |
| DockMode | DockMode | Pinned | Initial/parent-controlled mode. |
| DockModeChanged | EventCallback<DockMode> | default | Change notification; enables @bind-DockMode. |
| DismissOnOutsideInteraction | bool | true | When true in Floating mode, auto-focuses the floating panel on open and dismisses it on outside pointerdown, focusout, or Escape. |

#### Compiled DockContainer parameter surface

The compiled public type is **Bluent.UI.Components.DockContainer** in **Bluent.UI**. Its direct Blazor parameters are DockName : string (EditorRequired), DefaultSize : int = 150, DockMode : DockMode = Pinned, DockModeChanged : EventCallback<DockMode> (the standard @bind-DockMode callback) and DismissOnOutsideInteraction : bool = true.

It inherits eight common parameters: AdditionalAttributes (captures unmatched HTML attributes, including id), Class, Style, Tooltip, TooltipContent, TooltipPlacement = Top, TooltipAppearance = Default and DisplayTooltipArrow = false. These are inherited from Bluent.Core.BluentComponentBase and BluentUiComponentBase, not declared by DockContainer itself.

The public Id property is computed (provided through unmatched id or generated), not a component parameter. SplitPanel is a cascading parameter supplied by its containing SplitPanel composition. Pointer callbacks are JS interop entry points, not extra consumer parameters. See the [compiled API/asset inventory](../design/DOCKPANEL-API-ASSET-INVENTORY.md#compiled-clr-consumer-surface-issue-546) and [#546 Penpot API map](https://penpot.matemcp.com/?screen=workspace&team-id=b64f6665-c9ab-80b5-8008-c3c17dfc1705&file-id=b64f6665-c9ab-80b5-8008-c4ac99d9d000&page-id=d4e4783c-f3fd-80a3-8009-1fcaf672f447).

DockMode currently contains Pinned and Floating.

Representative composition:

    <SplitPanelContainer>
        <Start>
            <DockContainer DockName="navigation" />
        </Start>
        <Center>
            <Workspace />
        </Center>
    </SplitPanelContainer>

    <DockBar DockName="navigation" Orientation="Orientation.Vertical" />

    <DockPanel DockName="navigation" Title="Explorer" Icon="@FluentIcons.Folder">
        <ExplorerContent />
    </DockPanel>

The built-in header presents the active panel title, a named More actions menu button and a named Close button. More actions can move the active panel to another registered dock area or switch between Pinned and Floating. The region is labelled from the active panel title.

**Pinned** keeps the content in normal `SplitPanelContainer` CSS Grid track allocation, sharing space with `Center` and neighboring pinned regions. **Floating** removes the containing `SplitPanel` from normal Grid track sizing and places it into the `SplitPanelContainer`-owned workspace overlay layer—anchored to the workspace content area (below `Header`, above `Footer`, and inside persistent `StartSide`/`EndSide` rails)—so `Center` retains its full geometry. Floating uses `DefaultSize` only when no floating size is already available. The open DockContainer uses the neutral background surface; Floating adds the existing subtle elevation (`--shadow4`) and stays constrained to the workspace content bounds. `SplitPanelContainer` remains the owner of overlay positioning, independent Pinned vs. Floating dimensions, region constraints, resize handles, pointer/keyboard resize behavior, deterministic multi-overlay stacking, and sizing API. `DockContainer` does not add its own resize model.

When a `DockContainer` is rendered outside a `SplitPanelContainer` (standalone or custom local host), `.bui-dock-container.floating` retains its standalone absolute-positioning fallback inside that host. Inside `@ActivePanel.ChildContent`, `DockContainer` breaks the cascading `SplitPanel` parameter (`Value="@((SplitPanel?)null)"`) so nested dock hosts cannot leak floating or resize state into an outer `SplitPanel`.

When a DockContainer can enter Floating mode, place any persistent DockBar rail in the corresponding side slot rather than as a sibling inside the same content region. For example, pair the navigation DockContainer in `Start` with its DockBar in `StartSide`, and pair an inspector DockContainer in `End` with its DockBar in `EndSide`. A Floating container overlays the workspace content area while its sibling side slot remains visible and outside the overlay's interactive surface. This also keeps the dock content region independently resizable and avoids inventing a second positioning or z-index system. In a flex-based host wrapper, let the DockContainer grow (`flex: 1 1 auto`) and keep its minimum inline/block sizes at zero so it can consume the available slot.

All DockContainer instances with the same DockName observe the service's mode changes and active-panel state. When `DockName` changes dynamically on an existing `DockContainer`, it synchronizes its mode from `IDockService` without mutating the `[Parameter] DockMode` property and resets stale region sizing before applying the new area's state. When a parent binds DockMode, it should bind all views of the same logical dock area to the same owner value.

## Service contract

IDockService is registered by AddBluentUI() and exposes:

- Events: PanelActivated, PanelDeactivated, PanelRegistered, PanelUnregistered, PanelStateHasChanged, PanelDockModeChanged.
- Operations: ActivatePanel, DeactivatePanel, GetActivePanel, GetDockNames, GetRegisteredPanels, NotifyStateHasChanged, RegisterPanel, SetDockMode, UnregisterPanel.

DockAreaUpdateEventArgs retains its existing DockAreaUpdateEventArgs(string dockName) CLR constructor. The additive DockMode property carries the new value only for PanelDockModeChanged; a two-argument constructor is also available for that payload. The IDockService method/event signatures remain otherwise unchanged.

An explicitly deactivated area remains empty until a panel is activated. A panel cannot be registered twice or left registered under its previous name after a move. Empty registration buckets are not presented as available dock targets.

## Accessibility and keyboard behavior

- DockBar is a named group of native Button toggle actions, not a tablist. The Button owns aria-pressed.
- Icon-only DockBar buttons have the panel title as their accessible name; visible-title buttons use their text.
- An active DockContainer is a named role=region using the visible panel title. No empty region landmark is emitted when no panel is active.
- More actions and Close are native buttons with localized accessible names. Menu traversal, popup positioning, dismissal and focus ownership stay with the existing MenuList/Popover implementation.
- Tab / Shift+Tab move through native controls; Enter / Space use native Button activation. There is no dock-owned focus trap.
- When `DockMode == DockMode.Floating` and `DismissOnOutsideInteraction == true` (default, Issue #774), the open `DockContainer` exposes `tabindex="-1"`, moves focus into the floating surface when opened, and dismisses the panel on outside `pointerdown`, `focusout` (when focus moves outside the floating surface), or `Escape` (returning focus to the matching `DockBar` toggle button identified by `data-dock-name`). Interactions or focus inside the floating panel, its sibling floating `PanelResizer`, its matching `DockBar`, or Bluent portal surfaces (`.bui-popover-surface`, `.bui-dialog`, `.bui-drawer`, `.bui-overlay`, `.bui-toast`, `.bui-toast-stack`) do not dismiss the panel. When an inner Popover/MenuList is open, `Escape` dismisses that Popover first without dismissing the floating panel. Set `DismissOnOutsideInteraction="false"` when a floating panel should stay open during outside workspace clicks.
- Consumers supplying HeaderContent or custom actions remain responsible for naming their own controls.

## Theme, RTL and responsive composition

The component uses existing Bluent neutral, stroke, stacking and focus styling; no new global design token, public density or size API is introduced. English and fa-IR resources cover More actions, Close and the two dock modes. The built-in `DockContainer` header title uses `--colorNeutralForeground1` against the existing `--colorNeutralBackground2` header surface, allowing the active Light/Dark theme to supply a readable foreground without a theme-specific override. This applies equally to nested and independent dock areas in LTR and RTL. A caller-provided `HeaderContent` replaces the built-in title and remains consumer-owned; the built-in title color rule does not style consumer markup.

Floating placement and sizing use logical inline/block positioning (`inset-inline-start`, `inset-inline-end`, `inset-block-start`, `inset-block-end`) so Start/End follow document direction across LTR and RTL. Pinned and Floating region sizing remain independently managed under `SplitPanelContainer`. The host chooses how DockBars and areas reflow at compact widths; the DockPanel family does not promise a built-in responsive tab rail or persistent layout.

Reduced-motion styles suppress the floating entrance animation. Forced-colors styling uses system colors for the dock boundary. These source-level CSS decisions are not evidence of native Windows Contrast Themes or spoken assistive-technology acceptance.

## Render modes and lifecycle

Static SSR can render the initial panel and header. Browser measurement and pointer-handler registration occur only in an interactive renderer. InteractiveServer and InteractiveWebAssembly supply runtime behavior through the existing IDomHelper interop abstraction.

DockBar and DockContainer detach service events during disposal. DockContainer also clears its SplitPanel floating/resize/size state, releases its pointer handlers, and tolerates a disconnected/cancelled JS interop teardown. Applications should register DockPanel and its matching DockBar/DockContainer within the same intended Bluent service scope.

## Explicit non-goals

No drag-and-drop docking targets, tab tear-off, floating OS window, persistence/restore, docking serialization, pin-state persistence, data-provider, virtualization, loading/empty/error parameters, keyboard tablist model or new SplitPanel resize API is added. Consumers compose their own content and states inside ChildContent.
