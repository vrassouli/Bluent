# Shared base contracts — Bluent 3.0.0

These are inherited contracts, not standalone widgets. Their parameters are included in component references where applicable.

## Bluent.Core.BluentComponentBase

- Base type: Microsoft.AspNetCore.Components.ComponentBase
- Abstract: True
- Source: src/Bluent.Core/BluentComponentBase.cs

### Public properties

- AdditionalAttributes — System.Collections.Generic.Dictionary`2<String,Object>
- Class — String
- Id — String
- Style — String

### Derived consumer components

- Accordion
- AccordionPanel
- ActionCard
- ActionCardGroup
- AudioCapture
- Avatar
- Badge
- Breadcrumb
- BreadcrumbItem
- Button
- ButtonGroup
- Calendar
- Card
- CardContent
- CardFloatingAction
- CardFooter
- CardHeader
- CardPreview
- Chart
- ContextMenu
- DataGrid
- DataList
- DataPager
- Diagram
- Dialog
- DockBar
- DockContainer
- Drawer
- DrawingCanvas
- DropdownList
- DropdownSelect
- FileSelect
- Gauge
- HierarchyItemBrowser
- HierarchyTreeBrowser
- Icon
- ItemsList
- Label
- Link
- ListItem
- MasterContainer
- Menu
- MenuDivider
- MenuItem
- MenuItemGroup
- MenuList
- MessageBar
- NavItem
- NavList
- Overlay
- ProgressBar
- PropertyEditor
- Radio
- RangeSlider
- Skeleton
- Slider
- Spacer
- Spinner
- SplitPanelContainer
- Stack
- Tab
- TabList
- Tag
- TileLayout
- Toast
- Toolbar
- ToolbarButton
- ToolbarButtonItem
- ToolbarDivider
- Tree
- TreeItem
- Wizard
- WizardStep

## Bluent.UI.Charts.Components.ChartJs

- Base type: Bluent.Core.BluentComponentBase
- Abstract: True
- Source: src/Bluent.UI.Charts/Components/Chart.cs

### Public properties


### Derived consumer components

- Chart

## Bluent.UI.Charts.Components.Dataset

- Base type: Microsoft.AspNetCore.Components.ComponentBase
- Abstract: True
- Source: src/Bluent.UI.Charts/Components/Dataset.cs

### Public properties


### Derived consumer components

- Dataset

## Bluent.UI.Charts.Components.Scale

- Base type: Microsoft.AspNetCore.Components.ComponentBase
- Abstract: True
- Source: src/Bluent.UI.Charts/Components/Scale.cs

### Public properties

- Chart — Bluent.UI.Charts.Components.ChartJs
- Display — Boolean
- Text — String

### Derived consumer components

- XScale
- YScale

## Bluent.UI.Components.BluentFieldComponentBase`1

- Base type: Bluent.UI.Components.BluentInputComponentBase`1<!0>
- Abstract: True
- Source: src/Bluent.UI/Components/BluentFieldComponentBase.cs

### Public properties

- BindValueEvent — String
- EndAddon — Microsoft.AspNetCore.Components.RenderFragment
- Size — Bluent.UI.Components.FieldSize
- StartAddon — Microsoft.AspNetCore.Components.RenderFragment

### Derived consumer components

- DateField
- MaskedField
- NumericField
- OtpField
- SelectField
- TextField
- TimeField

## Bluent.UI.Components.BluentInputComponentBase`1

- Base type: Microsoft.AspNetCore.Components.Forms.InputBase`1<!0>
- Abstract: True
- Source: src/Bluent.UI/Components/BluentInputComponentBase.cs

### Public properties

- Class — String
- Element — System.Nullable`1<Microsoft.AspNetCore.Components.ElementReference>
- Field — Microsoft.AspNetCore.Components.Forms.FieldIdentifier
- Id — String
- Style — String

### Derived consumer components

- Checkbox
- DateField
- MaskedField
- NumericField
- OtpField
- RadioGroup
- SelectField
- Switch
- TextField
- TimeField

## Bluent.UI.Components.BluentUiComponentBase

- Base type: Bluent.Core.BluentComponentBase
- Abstract: True
- Source: src/Bluent.UI/Components/BluentUiComponentBase.cs

### Public properties

- DisplayTooltipArrow — Boolean
- Tooltip — String
- TooltipAppearance — Bluent.UI.Components.PopoverAppearance
- TooltipContent — Microsoft.AspNetCore.Components.RenderFragment
- TooltipPlacement — Bluent.UI.Components.Placement

### Derived consumer components

- Accordion
- AccordionPanel
- ActionCard
- ActionCardGroup
- AudioCapture
- Avatar
- Badge
- Breadcrumb
- BreadcrumbItem
- Button
- ButtonGroup
- Calendar
- Card
- CardContent
- CardFloatingAction
- CardFooter
- CardHeader
- CardPreview
- ContextMenu
- DataGrid
- DataList
- DataPager
- Dialog
- DockBar
- DockContainer
- Drawer
- DropdownList
- DropdownSelect
- FileSelect
- Icon
- ItemsList
- Label
- Link
- ListItem
- Menu
- MenuDivider
- MenuItem
- MenuItemGroup
- MenuList
- MessageBar
- NavItem
- NavList
- Overlay
- ProgressBar
- Radio
- RangeSlider
- Skeleton
- Slider
- Spacer
- Spinner
- SplitPanelContainer
- Stack
- Tab
- TabList
- Tag
- TileLayout
- Toast
- Toolbar
- ToolbarButton
- ToolbarButtonItem
- ToolbarDivider
- Tree
- TreeItem
- Wizard
- WizardStep

## Bluent.UI.Components.OverflowItemComponentBase

- Base type: Bluent.UI.Components.BluentUiComponentBase
- Abstract: True
- Source: src/Bluent.UI/Components/OverflowItemComponentBase.cs

### Public properties

- Overflow — Bluent.UI.Components.Overflow
- RenderContext — Bluent.UI.Components.OverflowComponent.OverflowRenderContext

### Derived consumer components

- Tab
- ToolbarButton
- ToolbarDivider

## Consumer rules

- BluentComponentBase supplies common attributes and component identity behavior.
- BluentUiComponentBase supplies tooltip-related parameters; this is not a standalone Tooltip widget.
- BluentInputComponentBase and BluentFieldComponentBase define shared Blazor input/field behavior; use concrete fields.
- ChartJs, Dataset and Scale are chart composition/base contracts; use concrete chart components.
- OverflowItemComponentBase is abstract shared behavior, not a consumer-created widget.
