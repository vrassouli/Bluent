# Public API data types, configuration and DI extensions

This reference covers consumer-facing CLR contracts outside the Razor component parameter surface.

## Dependency injection extensions

### AddBluentUI

- Package: Bluent.UI
- Namespace: Bluent.UI.Extensions
- Default lifetime: Scoped
- Signature: IServiceCollection AddBluentUI(this IServiceCollection services, ServiceLifetime lifetime = ServiceLifetime.Scoped)
- Registers: IBluentTheme, IDomHelper, IDialogService, IDrawerService, IPopoverService, IToastService, ITooltipService, IDockService

### AddBluentUtilities

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities.Extensions
- Default lifetime: Scoped
- Signature: IServiceCollection AddBluentUtilities(this IServiceCollection services, ServiceLifetime lifetime = ServiceLifetime.Scoped)
- Registers: IMdiService, IBusyIndicator

### AddService<TService,TImplementation>

- Package: Bluent.UI
- Namespace: Bluent.UI.Extensions
- Default lifetime: caller-supplied
- Signature: void AddService<TService,TImplementation>(this IServiceCollection services, ServiceLifetime lifetime)
- Registers: No Bluent service registrations.
- Usage: Low-level helper; prefer AddBluentUI or AddBluentUtilities.

## Configuration and option types

### DialogConfiguration

- Namespace: (global namespace)
- Package: Bluent.UI
- Source: src/Bluent.UI/Components/DialogComponent/DialogConfiguration.cs
- Publicly constructible: True
- Public constructors: bool modal = true, DialogSize size = DialogSize.Medium
- Public properties: AccessibleDescription, AccessibleName, CloseButtonLabel, CloseOnOverlayClick, EnableModalKeyboard, InitialFocusTargetId, Modal, ReturnFocusTargetId, Size, ThemeScope

### DrawerConfiguration

- Namespace: Bluent.UI.Components
- Package: Bluent.UI
- Source: src/Bluent.UI/Components/DrawerComponent/DrawerConfiguration.cs
- Publicly constructible: True
- Public constructors:
        DrawerPosition position = DrawerPosition.End,
        DrawerSize size = DrawerSize.Small,
        bool modal = true
- Public properties: AccessibleDescription, AccessibleName, CloseButtonLabel, EnableModalKeyboard, InitialFocusTargetId, Modal, Position, ReturnFocusTargetId, Size, ThemeScope

### ToastConfiguration

- Namespace: Bluent.UI.Components
- Package: Bluent.UI
- Source: src/Bluent.UI/Components/ToastComponent/ToastConfiguration.cs
- Publicly constructible: True
- Public constructors: int? duration = 2500,
                              ToastPlacement placement = ToastPlacement.BottomEnd
- Public properties: Duration, Placement

### PopoverConfiguration

- Namespace: Bluent.UI.Components
- Package: Bluent.UI
- Source: src/Bluent.UI/Components/PopoverComponent/PopoverConfiguration.cs
- Publicly constructible: False
- Public properties: Appearance, KeepSurface

### DialogConfigurator

- Namespace: Bluent.UI.Components
- Package: Bluent.UI
- Source: src/Bluent.UI/Components/DialogComponent/DialogConfigurator.cs
- Publicly constructible: True

### DrawerConfigurator

- Namespace: Bluent.UI.Components
- Package: Bluent.UI
- Source: src/Bluent.UI/Components/DrawerComponent/DrawerConfigurator.cs
- Publicly constructible: True

### ToastConfigurator

- Namespace: Bluent.UI.Components
- Package: Bluent.UI
- Source: src/Bluent.UI/Components/ToastComponent/ToastConfigurator.cs
- Publicly constructible: True

### PopoverSettings

- Namespace: Bluent.UI.Components
- Package: Bluent.UI
- Source: src/Bluent.UI/Components/PopoverComponent/PopoverSettings.cs
- Publicly constructible: True
- Public constructors: string triggerId, Placement placement, int offset, int padding
- Public properties: AccessibleTriggerState, HideEvents, Offset, Padding, Placement, SameWidth, TriggerEvents, TriggerId

### PortalThemeScope

- Namespace: Bluent.UI.Components
- Package: Bluent.UI
- Source: src/Bluent.UI/Components/PortalThemeScope.cs
- Publicly constructible: True
- Public constructors: string mode, string direction = "ltr", string density = "comfortable", bool useV3Tokens = true, string? brand = null
- Public properties: Brand, Density, Direction, Mode, UseV3Tokens

## Public data and extension contracts

### ChartTitlePlugin

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.ChartJs
- Source: src/Bluent.UI.Charts/ChartJs/ChartTitlePlugin.cs

### ChartTooltipPlugin

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.ChartJs
- Source: src/Bluent.UI.Charts/ChartJs/ChartTooltipPlugin.cs

### ChartPlugin

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.ChartJs
- Source: src/Bluent.UI.Charts/ChartJs/ChartPlugin.cs

### IMdiDocument

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities.Abstractions
- Source: src/Bluent.UI.Utilities/Abstractions/IMdiDocument.cs

### IMdiTab

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities.Abstractions
- Source: src/Bluent.UI.Utilities/Abstractions/IMdiTab.cs

### DocumentToolbarItem

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities.Abstractions
- Source: src/Bluent.UI.Utilities/Abstractions/DocumentToolbarItem.cs

### DocumentToolbarCommand

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities.Abstractions
- Source: src/Bluent.UI.Utilities/Abstractions/DocumentToolbarItem.cs

### DocumentToolbarDivider

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities.Abstractions
- Source: src/Bluent.UI.Utilities/Abstractions/DocumentToolbarItem.cs

### CommandManager

- Package: Bluent.UI.Core
- Namespace: Bluent.Core
- Source: src/Bluent.Core/CommandManager.cs

### ICommand

- Package: Bluent.UI.Core
- Namespace: Bluent.Core
- Source: src/Bluent.Core/ICommand.cs

### BatchCommand

- Package: Bluent.UI.Core
- Namespace: Bluent.Core.Utilities
- Source: src/Bluent.Core/Utilities/BatchCommand.cs

### HierarchyItem

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- Source: src/Bluent.UI.Utilities/Hierarchy/HierarchyItem.cs

### HierarchyRootItem

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- Source: src/Bluent.UI.Utilities/Hierarchy/HierarchyRootItem.cs

### HierarchyItemSelection

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- Source: src/Bluent.UI.Utilities/Hierarchy/HierarchyItemSelection.cs

### HierarchyPathSelection

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- Source: src/Bluent.UI.Utilities/Hierarchy/HierarchyPathSelection.cs

### DropdownOption

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- Source: src/Bluent.UI/Components/DropdownSelectComponent/DropdownOption.cs

### SelectedFile

- Package: Bluent.UI
- Namespace: Bluent.UI.Components.FileSelectComponent
- Source: src/Bluent.UI/Components/FileSelectComponent/SelectedFile.cs

### ReadHierarchyItemsDelegate

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- Source: src/Bluent.UI.Utilities/Hierarchy/HierarchyTreeBrowser.razor.cs

### DomRect

- Package: Bluent.UI
- Namespace: Bluent.UI.Services.Abstractions
- Source: src/Bluent.UI/Services/Abstractions/DomRect.cs

### DockAreaUpdateEventArgs

- Package: Bluent.UI
- Namespace: Bluent.UI.Services.Abstractions
- Source: src/Bluent.UI/Services/Abstractions/IDockService.cs

### DockPanelUnregisteredEventArgs

- Package: Bluent.UI
- Namespace: Bluent.UI.Services.Abstractions
- Source: src/Bluent.UI/Services/Abstractions/IDockService.cs
