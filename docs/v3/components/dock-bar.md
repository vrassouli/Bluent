# DockBar — Bluent v3 component reference (#545)

> **Merged v3 integration, not yet released.** PR #717 merged into bluent-v3 on 2026-12-20; Issue #545 is Closed and Project #5 is Done. This page is not a released package contract. Consumers of released 2.x NuGet packages must continue using the [existing DockPanel reference](../../components/dock-panel.md).

## Identity and source

| Item | Value |
| --- | --- |
| Public type | Bluent.UI.Components.DockBar |
| Assembly / package project | Bluent.UI / src/Bluent.UI/Bluent.UI.csproj |
| Parent family | DockPanel, coordinated with [#482](https://github.com/vrassouli/Bluent/issues/482) |
| Task | [#545](https://github.com/vrassouli/Bluent/issues/545), PR [#717](https://github.com/vrassouli/Bluent/pull/717), merged as b4275527201c6d335804cf0a9a8b42c7f89af754 |
| Source | src/Bluent.UI/Components/DockPanelComponent/DockBar.razor(.cs) |
| Styles | src/Bluent.UI/Styles/Components/_dock-panel.scss |
| Demo | src/Bluent.UI.Demo.Pages/Pages/Components/DockPanels.razor |
| Tests | tests/RegexSampleGeneratorTest/DockPanelRenderSemanticsTests.cs |

## Purpose and composition

DockBar renders the registered DockPanel items for one named dock area as a group of Bluent Button components. It lets a consumer activate or deactivate the corresponding panel; it does not render panel content itself.

Use it with DockPanel registrations that share the same DockName, and normally pair it with a DockContainer for the active content. DockService owns panel registration and active state. SplitPanel owns region geometry and resizing.

~~~razor
@using Bluent.UI.Components

<DockBar DockName="inspector"
         DisplayTitle
         aria-label="Inspector panels" />

<DockContainer DockName="inspector" />

<DockPanel DockName="inspector"
           Icon="@FluentIcons.Settings"
           Title="Properties">
    <InspectorProperties />
</DockPanel>
~~~

The runnable consumer fixture is the DockPanels showcase at /components/dock-panels.

## Package and service registration

The component is part of Bluent.UI and uses the Bluent.UI.Components namespace. In an unreleased v3 source checkout, reference the Bluent.UI project/package as configured by the host application. There is no v3 NuGet release implied by this record.

Register the Bluent UI services once at the application composition root with AddBluentUI(). The IDockService registration defaults to Scoped. A DockBar, its matching DockPanel instances, and their DockContainer must resolve the intended shared scoped service instance. Do not create multiple service scopes for the same dock area.

## Parameters

### Direct parameters

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| DockName | string | — | Yes (EditorRequired) | Exact, case-sensitive dock-area key used to query registered panels. |
| DisplayTitle | bool | false | No | Shows each panel title as visible Button text. When false, the panel title is emitted as the child Button's accessible name and Tooltip. |
| Orientation | Orientation | Horizontal | No | Controls the DockBar flex direction and forwards the same orientation to each child Button. Vertical stacks the group and its Buttons. |
| RotateItems | bool | false | No | Forwards Rotated to each child Button. The Button owns the actual rotated text writing mode. |

### Inherited parameters

| Parameter | Owner | Consumer purpose |
| --- | --- | --- |
| Id, Class, Style, AdditionalAttributes | BluentComponentBase | Root group identity, CSS class, inline style, and unmatched root HTML attributes such as aria-label / aria-labelledby. |
| Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow | BluentUiComponentBase | Shared Tooltip configuration inherited by DockBar and forwarded where applicable to the child Buttons. |

The root is a div with role=group. Consumers must supply a meaningful group name using aria-label or aria-labelledby; panel titles name individual icon-only Buttons and do not name the group.

## Events and binding

DockBar declares no public event or callback parameters and has no @bind- contract. Child Buttons own their native click callbacks and aria-pressed state. Clicking the active panel deactivates it; clicking another panel activates that panel through IDockService.

## Semantics and keyboard ownership

- Root semantics are role=group, not role=tablist.
- The consumer owns the group's accessible name.
- Each child is a Bluent Button with native button semantics. The child Button owns focus, the visible focus indicator, Enter/Space activation and aria-pressed (true for the active panel, false otherwise).
- DisplayTitle=false supplies the individual panel title as the icon-only Button's aria-label and Tooltip. With DisplayTitle=true, the title is visible text and the component does not duplicate it as an explicit aria-label.
- DockBar does not implement roving tabindex, arrow-key navigation, selection-following-focus or a second keyboard dispatcher. Do not treat it as a tab strip or Toolbar.
- Disabled-state behavior is not a separate DockBar feature; child disabled semantics remain owned by the child component contract.

## Styling, themes, RTL and responsive behavior

The current root style is a flex row with a small gap; Orientation.Vertical switches it to a column. The root has no built-in wrapping, breakpoint, scroll container or overflow menu. RotateItems is passed to Button; the shared Button stylesheet owns the rotated writing mode, including its direction-aware RTL rule.

The host owns the bar's placement, available size, responsive composition and overflow strategy. Use the existing Bluent theme / shared Button styles; this component introduces no private theme tokens or custom assets. Verify host compositions in both LTR and RTL rather than assuming the DockBar itself reorders items.

## Services, lifecycle and render modes

- DockBar injects IDockService and subscribes to PanelActivated, PanelDeactivated, PanelRegistered, PanelUnregistered and PanelDockModeChanged.
- Notifications are filtered by the exact DockName and marshalled to the Blazor renderer dispatcher with InvokeAsync.
- DisposeAsync marks the component disposed and detaches all five event handlers with -=.
- Queued service-driven renders are ignored after disposal. The disposal subscription correction belongs to parent issue #482 / PR #646; #545 preserves and independently documents the DockBar surface rather than duplicating that fix.
- Static SSR can emit initial group/Button markup, but it does not make click handlers interactive. Panel activation through the buttons requires an interactive Blazor renderer.
- DockBar adds no JavaScript module or dynamic asset of its own. The corresponding DockPanel family runtime may use existing SplitPanel/DOM helpers for the container's interactive geometry; that is not a DockBar dependency.

| Render mode | Contract |
| --- | --- |
| Static SSR | Initial markup only; no interactive panel switching. |
| Interactive Server | Button events and scoped service updates are handled by the interactive renderer. |
| Interactive WebAssembly | Button events and scoped service updates are handled in the client renderer. |
| Interactive Auto | Depends on the active interactive renderer after activation. |

The table describes source ownership, not a claim that a dedicated #545 browser matrix has passed. Exact browser, viewport, theme and direction results are retained in the issue evidence log as they become available.

## Fluent 2 relationship

There is no direct Fluent 2 Web DockBar primitive that this component claims to clone. DockBar is a Bluent composition built from Bluent Buttons and the named DockPanel service model. It follows the general grouped-action / Button visual language while preserving Bluent-specific dock activation and host layout responsibilities. It is not equivalent to a Fluent TabList or Toolbar keyboard model.

The design crosswalk and deliberate ownership differences are recorded in the [DockBar design/API contract](../design/DOCKBAR-DESIGN-AND-API-CONTRACT.md).

## Common mistakes and limitations

- **No buttons appear:** confirm that DockPanel components have registered the same exact DockName with the same scoped IDockService.
- **A vertical bar does not fit:** the host must allocate available inline/block size and decide whether/how to scroll or collapse. DockBar does not add wrapping or responsive overflow.
- **The group is unnamed:** add aria-label or aria-labelledby to DockBar. Individual icon-only button names do not satisfy the root group-name requirement.
- **Expecting arrow-key navigation:** this is a group of native Buttons, not a tablist or application Toolbar. Use Tab / Shift+Tab and the child Buttons' native activation keys.
- **Expecting a static SSR button to activate a panel:** render the host interactively.

## Migration classification

For DockBar itself, #545 is **unchanged public API** plus additive v3 consumer documentation, demo and regression coverage. There is no new DockBar parameter, callback, enum, service event, JavaScript asset or package dependency. The DockPanel family's earlier #482 / M70 entry includes its family-level lifecycle and DockContainer migration details. See [M114](../design/MIGRATION-IMPACT-LEDGER.md).

## Source and verification

- CLR type and parameter inventory: [DockBar API/asset inventory](../design/DOCKBAR-API-ASSET-INVENTORY.md).
- Design decision and Penpot references: [DockBar design/API contract](../design/DOCKBAR-DESIGN-AND-API-CONTRACT.md).
- Demo and tests: src/Bluent.UI.Demo.Pages/Pages/Components/DockPanels.razor and tests/RegexSampleGeneratorTest/DockPanelRenderSemanticsTests.cs.
- Verified branch baseline: fcbe99d94831a6f7374b6ca12440d90ca3e30e25; update this record with the exact final commit and test matrix before Review.
- The existing 2.x reference remains authoritative for released consumers.
