"""Regression controls for compiled Bluent CLR component parameter signatures.

Run only after building 4 shipped libraries and V3CompiledInventory (CI compiled-clr job).
Edits temporary snapshots only; canonical contract is never modified.
"""
from __future__ import annotations

import json
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ORIGINAL = ROOT / "docs/v3/inventory/public-component-contracts.json"
CLI = [
    "dotnet", "run", "--project",
    str(ROOT / "scripts/quality/v3_compiled_inventory/V3CompiledInventory.csproj"),
    "-c", "Release", "--no-build", "--", str(ROOT),
]


# The pre-#539 compiled snapshot contained 863 public properties. Issue #539
# adds ten localized HierarchyItemBrowser parameters without changing prior APIs.
HIERARCHY_ITEM_BROWSER_539_PROPERTIES = {
    "BackButtonTitle": "String | get=True set=True | ParameterAttribute",
    "DeleteButtonTitle": "String | get=True set=True | ParameterAttribute",
    "ForwardButtonTitle": "String | get=True set=True | ParameterAttribute",
    "ItemsListTitle": "String | get=True set=True | ParameterAttribute",
    "NavigationTreeTitle": "String | get=True set=True | ParameterAttribute",
    "NewItemNameLabel": "String | get=True set=True | ParameterAttribute",
    "PathNavigationTitle": "String | get=True set=True | ParameterAttribute",
    "RenameButtonTitle": "String | get=True set=True | ParameterAttribute",
    "RenameItemNameLabel": "String | get=True set=True | ParameterAttribute",
    "UpButtonTitle": "String | get=True set=True | ParameterAttribute",
}
# Issue #540 adds three opt-in MdiTabList reorder parameters to the CLR contract.
MDI_TAB_LIST_540_PROPERTIES = {
    "Reorderable": "Boolean | get=True set=True | ParameterAttribute",
    "TabOrder": "System.Collections.Generic.IReadOnlyList" + chr(96) + "1<String> | get=True set=True | ParameterAttribute",
    "TabOrderChanged": "Microsoft.AspNetCore.Components.EventCallback" + chr(96) + "1<System.Collections.Generic.IReadOnlyList" + chr(96) + "1<String>> | get=True set=True | ParameterAttribute",
}
# Issue #774 adds opt-out DismissOnOutsideInteraction to DockContainer (default true).
DOCK_CONTAINER_774_PROPERTIES = {
    "DismissOnOutsideInteraction": "Boolean | get=True set=True | ParameterAttribute",
}
# Issue #765 adds optional OnClick callback to BreadcrumbItem.
BREADCRUMB_ITEM_765_PROPERTIES = {
    "OnClick": "Microsoft.AspNetCore.Components.EventCallback | get=True set=True | ParameterAttribute",
}
CURRENT_PUBLIC_PROPERTY_COUNT = (
    865
    + len(HIERARCHY_ITEM_BROWSER_539_PROPERTIES)
    + len(MDI_TAB_LIST_540_PROPERTIES)
    + len(DOCK_CONTAINER_774_PROPERTIES)
    + len(BREADCRUMB_ITEM_765_PROPERTIES)
)


class CompiledContractTests(unittest.TestCase):
    def run_check(self, snapshot: Path) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [*CLI, "--check-contracts", "--contracts-path", str(snapshot)],
            cwd=ROOT, capture_output=True, text=True, timeout=90, check=False,
        )

    def test_hierarchy_item_browser_539_additive_localization_parameters_are_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI.Utilities::Bluent.UI.Utilities.HierarchyItemBrowser"
        component = payload["Components"][key]
        properties = component["Properties"]
        for name, signature in HIERARCHY_ITEM_BROWSER_539_PROPERTIES.items():
            self.assertEqual(properties[name], signature)
        self.assertEqual(len(HIERARCHY_ITEM_BROWSER_539_PROPERTIES), 10)
        self.assertEqual(
            sum(len(c["Properties"]) for c in payload["Components"].values()),
            CURRENT_PUBLIC_PROPERTY_COUNT,
        )


    def test_mditablist_540_additive_stable_id_reorder_parameters_are_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI.Utilities::Bluent.UI.Utilities.MdiTabList"
        component = payload["Components"][key]

        self.assertEqual(component["BaseType"], "Microsoft.AspNetCore.Components.ComponentBase")
        self.assertFalse(component["IsAbstract"])
        self.assertEqual(component["Properties"], {
            "Class": "String | get=True set=True | ParameterAttribute",
            "EmptyContent": "Microsoft.AspNetCore.Components.RenderFragment | get=True set=True | ParameterAttribute",
            **MDI_TAB_LIST_540_PROPERTIES,
            "TabChanged": "Microsoft.AspNetCore.Components.EventCallback" + chr(96)
                + "1<Bluent.UI.Utilities.Abstractions.IMdiTab> | get=True set=True | ParameterAttribute",
        })
        self.assertEqual(component["Methods"], [
            "Add(Bluent.UI.Utilities.Abstractions.IMdiTab):Void | generic=0",
            "CloseTab(Bluent.UI.Utilities.Abstractions.IMdiTab):System.Threading.Tasks.Task | generic=0",
            "DisposeAsync():System.Threading.Tasks.ValueTask | generic=0",
            "Remove(Bluent.UI.Utilities.Abstractions.IMdiTab):Void | generic=0",
        ])
        self.assertEqual(component["Constructors"], ["()"])
        self.assertEqual(component["Fields"], {})
        self.assertEqual(component["Events"], {})
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(
            sum(len(c["Properties"]) for c in payload["Components"].values()),
            CURRENT_PUBLIC_PROPERTY_COUNT,
        )

    def test_contextmenu_768_two_required_content_slots_are_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI::Bluent.UI.Components.ContextMenu"
        component = payload["Components"][key]
        fragment = "Microsoft.AspNetCore.Components.RenderFragment | get=True set=True | EditorRequiredAttribute,ParameterAttribute"

        self.assertEqual(component["Package"], "Bluent.UI")
        self.assertEqual(component["Type"], "Bluent.UI.Components.ContextMenu")
        self.assertEqual(component["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        self.assertFalse(component["IsAbstract"])
        self.assertEqual(component["Properties"], {
            "ChildContent": fragment,
            "Items": fragment,
        })
        self.assertEqual(component["Methods"], [
            "GetClasses():System.Collections.Generic.IEnumerable" + chr(96) + "1<String> | generic=0",
        ])
        self.assertEqual(component["Constructors"], ["()"])
        self.assertEqual(component["Fields"], {})
        self.assertEqual(component["Events"], {})
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(
            sum(len(c["Properties"]) for c in payload["Components"].values()),
            CURRENT_PUBLIC_PROPERTY_COUNT,
        )
        self.assertEqual(
            sum(len(c["Methods"]) for c in payload["Components"].values()),
            206,
        )

    def test_canonical_baseline_matches_real_assemblies(self):
        result = self.run_check(ORIGINAL)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("141 fully qualified public CLR types", result.stdout)

    def test_toolbarbutton_522_additive_size_parameter_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI::Bluent.UI.Components.ToolbarButton"
        toolbar_button = payload["Components"][key]

        self.assertEqual(
            toolbar_button["BaseType"],
            "Bluent.UI.Components.OverflowItemComponentBase",
        )
        self.assertFalse(toolbar_button["IsAbstract"])
        self.assertEqual(
            set(toolbar_button["Properties"]),
            {
                "Appearance", "Dropdown", "DropdownPlacement", "Href", "Icon",
                "MenuLabel", "OnClick", "ShowDropdownIndicator", "Size", "Text",
                "TextClass", "Toggled", "ToggledChanged",
            },
        )
        self.assertEqual(
            toolbar_button["Properties"]["Size"],
            "Bluent.UI.Components.ButtonSize | get=True set=True | ParameterAttribute",
        )
        self.assertEqual(toolbar_button["Methods"], [])
        self.assertEqual(toolbar_button["Constructors"], ["()"])
        self.assertEqual(toolbar_button["Fields"], {})
        self.assertEqual(toolbar_button["Events"], {})
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(
            sum(len(component["Properties"]) for component in payload["Components"].values()),
            CURRENT_PUBLIC_PROPERTY_COUNT,
        )
        self.assertEqual(
            sum(len(component["Methods"]) for component in payload["Components"].values()),
            206,
        )

    def test_drawingcanvas_503_additive_fit_to_viewport_method_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI.Diagrams::Bluent.UI.Diagrams.Components.DrawingCanvas"
        drawing = payload["Components"][key]
        signature = (
            "FitToViewportAsync(Double):System.Threading.Tasks.Task"
            + chr(96)
            + "1<Boolean> | generic=0"
        )
        self.assertIn(signature, drawing["Methods"])
        self.assertEqual(
            sum(len(component["Methods"]) for component in payload["Components"].values()),
            206,
        )

    def test_avatar_446_additive_separator_parameter_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        avatar = payload["Components"]["Bluent.UI::Bluent.UI.Components.Avatar"]
        self.assertEqual(
            avatar["Properties"]["InitialsSeparator"],
            "String | get=True set=True | ParameterAttribute",
        )

    def test_tag_447_additive_dismiss_accessible_name_parameter_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        tag = payload["Components"]["Bluent.UI::Bluent.UI.Components.Tag"]
        self.assertEqual(tag["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        icon_type = "System.Nullable" + chr(96) + "1<Bluent.UI.Icons.IconDefinition>"
        expected = {
            "Dismissable": "Boolean | get=True set=True | ParameterAttribute",
            "DismissButtonAriaLabel": "String | get=True set=True | ParameterAttribute",
            "Icon": icon_type + " | get=True set=True | ParameterAttribute",
            "OnClick": "Microsoft.AspNetCore.Components.EventCallback | get=True set=True | ParameterAttribute",
            "OnDismiss": "Microsoft.AspNetCore.Components.EventCallback | get=True set=True | ParameterAttribute",
            "Title": "String | get=True set=True | ParameterAttribute",
        }
        self.assertEqual(tag["Properties"], expected)
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in payload["Components"].values()), 206)


    def test_messagebar_471_additive_dismiss_accessible_name_parameter_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI::Bluent.UI.Components.MessageBar"
        message_bar = payload["Components"][key]
        self.assertEqual(
            message_bar["BaseType"],
            "Bluent.UI.Components.BluentUiComponentBase",
        )
        self.assertEqual(
            message_bar["Properties"]["DismissButtonLabel"],
            "String | get=True set=True | ParameterAttribute",
        )
        self.assertEqual(
            message_bar["Methods"],
            [
                "GetClasses():System.Collections.Generic.IEnumerable" + chr(96)
                + "1<String> | generic=0",
            ],
        )
        self.assertEqual(message_bar["Constructors"], ["()"])
        self.assertEqual(message_bar["Fields"], {})
        self.assertEqual(message_bar["Events"], {})
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(
            sum(len(c["Properties"]) for c in payload["Components"].values()),
            CURRENT_PUBLIC_PROPERTY_COUNT,
        )
        self.assertEqual(
            sum(len(c["Methods"]) for c in payload["Components"].values()),
            206,
        )

    def test_property_editor_483_additive_lifecycle_and_internal_renderer_contract_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        components = payload["Components"]

        root = components["Bluent.UI::Bluent.UI.Components.PropertyEditor"]
        self.assertEqual(root["Properties"], {
            "Categorize": "Boolean | get=True set=True | ParameterAttribute",
            "CommandManager": "Bluent.Core.CommandManager | get=True set=True | ParameterAttribute",
            "EditorRootObject": "Object | get=True set=True | ParameterAttribute",
            "LabelWidth": "Int32 | get=True set=True | ParameterAttribute",
            "Object": "Object | get=True set=True | ParameterAttribute",
            "PropertyUpdated": "Microsoft.AspNetCore.Components.EventCallback | get=True set=True | ParameterAttribute",
        })
        self.assertIn("DisposeAsync():System.Threading.Tasks.ValueTask | generic=0", root["Methods"])

        helper_prefix = "Bluent.UI::Bluent.UI.Components.PropertyEditorComponent.Internal."
        expected_helpers = {
            "ComplexTypeEditor": {"IsReadOnly": "Boolean | get=True set=True | ParameterAttribute"},
            "EnumerableEditor": {"IsReadOnly": "Boolean | get=True set=True | ParameterAttribute"},
            "PropertyEditorItem": {
                "Editor": "Bluent.UI.Components.PropertyEditor | get=True set=True | CascadingParameterAttribute",
                "ParentReadOnly": "Boolean | get=True set=True | CascadingParameterAttribute",
            },
            "RegisteredPropertyTypeEditor": {
                "InputId": "String | get=True set=True | ParameterAttribute",
                "IsReadOnly": "Boolean | get=True set=True | ParameterAttribute",
            },
            "TextPropertyEditor": {"InputId": "String | get=True set=True | ParameterAttribute"},
        }
        for name, additions in expected_helpers.items():
            with self.subTest(helper=name):
                helper = components[helper_prefix + name]
                self.assertEqual(helper["Classification"], "internal-path-review")
                for property_name, signature in additions.items():
                    self.assertEqual(helper["Properties"][property_name], signature)

        item = components[helper_prefix + "PropertyEditorItem"]
        self.assertIn("IsSimpleType(System.Type):Boolean | generic=0", item["Methods"])
        self.assertEqual(len(components), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in components.values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in components.values()), 206)

    def test_datagrid_474_additive_grid_and_internal_helper_contract_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        tick = chr(96)

        grid = payload["Components"]["Bluent.UI::Bluent.UI.Components.DataGrid" + tick + "1"]
        self.assertEqual(grid["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        self.assertEqual(grid["Classification"], "public-candidate")
        self.assertEqual(grid["Properties"], {
            "Columns": "Microsoft.AspNetCore.Components.RenderFragment | get=True set=True | ParameterAttribute",
            "ItemsProvider": "Microsoft.AspNetCore.Components.Web.Virtualization.ItemsProviderDelegate" + tick + "1<!0> | get=True set=True | ParameterAttribute",
            "RowSize": "Int32 | get=True set=True | ParameterAttribute",
        })
        self.assertEqual(grid["Methods"], [
            "DisposeAsync():System.Threading.Tasks.ValueTask | generic=0",
            "GetClasses():System.Collections.Generic.IEnumerable" + tick + "1<String> | generic=0",
            "HandleGridKeyDownAsync(String,Boolean,Int32,Boolean):System.Threading.Tasks.Task | generic=0",
            "RefreshAsync():System.Threading.Tasks.Task | generic=0",
        ])
        self.assertEqual(grid["Constructors"], ["()"])
        self.assertEqual(grid["Fields"], {})
        self.assertEqual(grid["Events"], {})

        cell_key = "Bluent.UI::Bluent.UI.Components.DataGridComponent.Internal.DataGridCell" + tick + "1"
        cell = payload["Components"][cell_key]
        self.assertEqual(cell["Classification"], "internal-path-review")
        self.assertEqual(cell["BaseType"], "Microsoft.AspNetCore.Components.ComponentBase")
        self.assertEqual(cell["Properties"], {
            "Column": "Bluent.UI.Components.DataGridColumn" + tick + "1<!0> | get=True set=True | EditorRequiredAttribute,ParameterAttribute",
            "ColumnIndex": "Int32 | get=True set=True | ParameterAttribute",
            "FrozenOffset": "Double | get=True set=True | ParameterAttribute",
            "GridId": "String | get=True set=True | EditorRequiredAttribute,ParameterAttribute",
            "IsActive": "Boolean | get=True set=True | ParameterAttribute",
            "IsHeader": "Boolean | get=True set=True | ParameterAttribute",
            "Item": "!0 | get=True set=True | ParameterAttribute",
            "RowIndex": "Int32 | get=True set=True | ParameterAttribute",
        })
        self.assertEqual(cell["Methods"], [])
        self.assertEqual(cell["Constructors"], ["()"])
        self.assertEqual(cell["Fields"], {})
        self.assertEqual(cell["Events"], {})

        row_key = "Bluent.UI::Bluent.UI.Components.DataGridComponent.Internal.DataGridRow" + tick + "1"
        row = payload["Components"][row_key]
        self.assertEqual(row["Classification"], "internal-path-review")
        self.assertEqual(row["BaseType"], "Microsoft.AspNetCore.Components.ComponentBase")
        self.assertEqual(row["Properties"], {
            "ActiveColumnIndex": "Int32 | get=True set=True | ParameterAttribute",
            "ActiveRowIndex": "Int32 | get=True set=True | ParameterAttribute",
            "Columns": "System.Collections.Generic.IEnumerable" + tick + "1<Bluent.UI.Components.DataGridColumn" + tick + "1<!0>> | get=True set=True | EditorRequiredAttribute,ParameterAttribute",
            "GridId": "String | get=True set=True | EditorRequiredAttribute,ParameterAttribute",
            "IsHeader": "Boolean | get=True set=True | ParameterAttribute",
            "Item": "!0 | get=True set=True | ParameterAttribute",
            "RowIndex": "Int32 | get=True set=True | ParameterAttribute",
        })
        self.assertEqual(row["Methods"], [])
        self.assertEqual(row["Constructors"], ["()"])
        self.assertEqual(row["Fields"], {})
        self.assertEqual(row["Events"], {})

        # The two helper types were already exported CLR/Razor components and remain
        # classified internal-path-review. Their added Parameters are the render
        # contract needed by the owning DataGrid, not a new consumer family API.
        # HandleGridKeyDownAsync remains public because Blazor JS interop dispatches
        # [JSInvokable] instance methods through the public CLR surface; it is not
        # intended for direct consumer invocation.
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(
            sum(len(c["Properties"]) for c in payload["Components"].values()),
            CURRENT_PUBLIC_PROPERTY_COUNT,
        )
        self.assertEqual(
            sum(len(c["Methods"]) for c in payload["Components"].values()),
            206,
        )
    def test_dockpanel_482_additive_mode_binding_parameter_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI::Bluent.UI.Components.DockContainer"
        dock_container = payload["Components"][key]
        self.assertEqual(dock_container["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        self.assertEqual(dock_container["Properties"], {
            "DefaultSize": "Int32 | get=True set=True | ParameterAttribute",
            "DismissOnOutsideInteraction": "Boolean | get=True set=True | ParameterAttribute",
            "DockMode": "Bluent.UI.Components.DockMode | get=True set=True | ParameterAttribute",
            "DockModeChanged": "Microsoft.AspNetCore.Components.EventCallback" + chr(96) + "1<Bluent.UI.Components.DockMode> | get=True set=True | ParameterAttribute",
            "DockName": "String | get=True set=True | EditorRequiredAttribute,ParameterAttribute",
            "SplitPanel": "Bluent.UI.Components.SplitPanelComponent.Internal.SplitPanel | get=True set=True | CascadingParameterAttribute",
        })
        self.assertEqual(dock_container["Methods"], [
            "DisposeAsync():System.Threading.Tasks.ValueTask | generic=0",
            "GetClasses():System.Collections.Generic.IEnumerable" + chr(96) + "1<String> | generic=0",
            "OnPointerMove(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0",
            "OnPointerUp(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0",
            "RequestDismissFromJs():System.Threading.Tasks.Task | generic=0",
        ])
        self.assertEqual(dock_container["Fields"], {})
        self.assertEqual(dock_container["Constructors"], ["()"])
        self.assertEqual(dock_container["Events"], {})
        # The new optional callback is the sole DockContainer CLR API delta.
        # It enables standard @bind-DockMode; no existing parameter/signature changed.
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in payload["Components"].values()), 206)

    def test_app_busy_indicator_490_additive_accessible_name_parameter_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        component = payload["Components"]["Bluent.UI.Utilities::Bluent.UI.Utilities.AppBusyIndicator"]
        self.assertEqual(
            component["Properties"]["AriaLabel"],
            "String | get=True set=True | ParameterAttribute",
        )
        self.assertEqual(
            component["Properties"]["Style"],
            "String | get=True set=True | ParameterAttribute",
        )
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in payload["Components"].values()), 206)

    def test_formatting_and_property_order_are_not_api_changes(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        # JSON indentation and object member order are not CLR metadata semantics.
        payload["Components"] = dict(reversed(list(payload["Components"].items())))
        with tempfile.TemporaryDirectory() as d:
            snapshot = Path(d) / "reformatted.json"
            snapshot.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
            result = self.run_check(snapshot)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_switch_435_and_issue_418_additive_api_contract_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        switch = payload["Components"]["Bluent.UI::Bluent.UI.Components.Switch"]
        self.assertEqual(
            switch["BaseType"],
            "Bluent.UI.Components.BluentInputComponentBase`1<Boolean>",
        )
        self.assertEqual(switch["Properties"], {
            "Label": "String | get=True set=True | ParameterAttribute",
            "LabelPosition": "Bluent.UI.Components.SwitchLabelPosition | get=True set=True | ParameterAttribute",
            "Required": "String | get=True set=True | ParameterAttribute",
        })
        # #435 contributes the reviewed Switch inheritance/parameter migration.
        # #418 contributes a separate, audited Dialog/Popover overlay: 12 public
        # component properties and 2 Dialog methods. The extra DialogConfigurator
        # builder overload is tracked in the dedicated #418 additive API ledger.
        # Pin these names/signatures so neither reviewed delta can drift.
        dialog = payload["Components"]["Bluent.UI::Bluent.UI.Components.Dialog"]
        expected_dialog_properties = {
            "AccessibleName": "String | get=True set=True | ParameterAttribute",
            "AccessibleDescription": "String | get=True set=True | ParameterAttribute",
            "CloseButtonLabel": "String | get=True set=True | ParameterAttribute",
            "IsModal": "Boolean | get=True set=True | ParameterAttribute",
            "EnableModalKeyboard": "Boolean | get=True set=True | ParameterAttribute",
            "InitialFocusTargetId": "String | get=True set=True | ParameterAttribute",
            "UseStandardTitleHeading": "Boolean | get=True set=True | ParameterAttribute",
        }
        self.assertEqual(
            {key: dialog["Properties"].get(key) for key in expected_dialog_properties},
            expected_dialog_properties,
        )
        self.assertIn("DismissOnEscape():Void | generic=0", dialog["Methods"])
        self.assertIn(
            "DisposeAsync():System.Threading.Tasks.ValueTask | generic=0",
            dialog["Methods"],
        )
        popover = payload["Components"]["Bluent.UI::Bluent.UI.Components.Popover"]
        self.assertEqual(popover["Properties"]["AccessibleTriggerState"],
                         "Boolean | get=True set=True | ParameterAttribute")
        self.assertEqual(popover["Properties"]["ThemeScope"],
                         "Bluent.UI.Components.PortalThemeScope | get=True set=True | CascadingParameterAttribute")
        for name in ("SurfaceRole", "SurfaceAriaLabel", "SurfaceAriaLabelledBy"):
            with self.subTest(popover_property=name):
                self.assertEqual(
                    popover["Properties"][name],
                    "String | get=True set=True | ParameterAttribute",
                )
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c.get("Methods", [])) for c in payload["Components"].values()), 206)

    def test_splitpanel_480_additive_minimum_bounds_are_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI::Bluent.UI.Components.SplitPanelContainer"
        component = payload["Components"][key]
        tick = chr(96)
        expected = {
            f"{area}MinSize": "System.Nullable" + tick + "1<Int32> | get=True set=True | ParameterAttribute"
            for area in ("Header", "Top", "Bottom", "Footer", "Start", "StartSide", "End", "EndSide")
        }
        self.assertEqual({name: component["Properties"].get(name) for name in expected}, expected)

        # Preserve the existing public CLR/JS pointer callbacks on the internal-path
        # helper. Keyboard interop is DOM-element scoped and does not replace them.
        helper = payload["Components"]["Bluent.UI::Bluent.UI.Components.SplitPanelComponent.Internal.PanelResizer"]
        self.assertEqual(helper["Classification"], "internal-path-review")
        self.assertEqual(helper["Methods"], [
            "DisposeAsync():System.Threading.Tasks.ValueTask | generic=0",
            "OnPointerMove(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0",
            "OnPointerUp(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0",
        ])
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in payload["Components"].values()), 206)
    def test_slider_442_additive_parameters_and_lifecycle_override_are_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        slider = payload["Components"]["Bluent.UI::Bluent.UI.Components.Slider`1"]
        self.assertEqual(slider["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        expected = {
            "Min": "!0 | get=True set=True | ParameterAttribute",
            "Max": "!0 | get=True set=True | ParameterAttribute",
            "Value": "!0 | get=True set=True | ParameterAttribute",
            "ValueChanged": "Microsoft.AspNetCore.Components.EventCallback`1<!0> | get=True set=True | ParameterAttribute",
            "ThumbSize": "System.Nullable`1<Int32> | get=True set=True | ParameterAttribute",
            "Step": "!0 | get=True set=True | ParameterAttribute",
            "Disabled": "Boolean | get=True set=True | ParameterAttribute",
            "Label": "String | get=True set=True | ParameterAttribute",
            "ValueText": "String | get=True set=True | ParameterAttribute",
            "ShowValue": "Boolean | get=True set=True | ParameterAttribute",
            "Orientation": "Bluent.UI.Components.Orientation | get=True set=True | ParameterAttribute",
            "Size": "Bluent.UI.Components.SliderSize | get=True set=True | ParameterAttribute",
        }
        self.assertEqual(slider["Properties"], expected)
        self.assertEqual(slider["Methods"], [
            "DisposeAsync():System.Threading.Tasks.ValueTask | generic=0",
            "GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0",
            "OnPointerMove(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0",
            "OnPointerUp(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0",
            "SetParametersAsync(Microsoft.AspNetCore.Components.ParameterView):System.Threading.Tasks.Task | generic=0",
        ])
        # SliderSize is the public v3 enum (Medium/Small); Orientation reuses the
        # existing shared enum. DisposeAsync overrides the inherited public lifecycle
        # method to release the Slider-owned pointer/JS resources.
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in payload["Components"].values()), 206)

    def test_range_slider_443_additive_parameters_and_lifecycle_are_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI::Bluent.UI.Components.RangeSlider`1"
        range_slider = payload["Components"][key]
        self.assertEqual(range_slider["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        self.assertEqual(range_slider["Properties"], {
            "Min": "!0 | get=True set=True | ParameterAttribute",
            "Max": "!0 | get=True set=True | ParameterAttribute",
            "Value": "Bluent.UI.Components.ValueRange`1<!0> | get=True set=True | ParameterAttribute",
            "ValueChanged": "Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Components.ValueRange`1<!0>> | get=True set=True | ParameterAttribute",
            "ThumbSize": "System.Nullable`1<Int32> | get=True set=True | ParameterAttribute",
            "Step": "!0 | get=True set=True | ParameterAttribute",
            "Disabled": "Boolean | get=True set=True | ParameterAttribute",
            "Label": "String | get=True set=True | ParameterAttribute",
            "MinThumbLabel": "String | get=True set=True | ParameterAttribute",
            "MaxThumbLabel": "String | get=True set=True | ParameterAttribute",
            "MinValueText": "String | get=True set=True | ParameterAttribute",
            "MaxValueText": "String | get=True set=True | ParameterAttribute",
            "ShowValue": "Boolean | get=True set=True | ParameterAttribute",
            "Orientation": "Bluent.UI.Components.Orientation | get=True set=True | ParameterAttribute",
            "Size": "Bluent.UI.Components.SliderSize | get=True set=True | ParameterAttribute",
        })
        self.assertEqual(range_slider["Methods"], [
            "DisposeAsync():System.Threading.Tasks.ValueTask | generic=0",
            "GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0",
            "OnPointerMove(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0",
            "OnPointerUp(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0",
            "SetParametersAsync(Microsoft.AspNetCore.Components.ParameterView):System.Threading.Tasks.Task | generic=0",
        ])
        # #443 adds ten parameters and one explicit lifecycle cleanup override.
        # Existing Min/Max/Value/ValueChanged/ThumbSize signatures remain intact.
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in payload["Components"].values()), 206)

    def test_stack_455_additive_axis_gap_parameters_are_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        stack = payload["Components"]["Bluent.UI::Bluent.UI.Components.Stack"]
        self.assertEqual(stack["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        self.assertEqual(stack["Properties"]["HorizontalGap"],
                         "String | get=True set=True | ParameterAttribute")
        self.assertEqual(stack["Properties"]["VerticalGap"],
                         "String | get=True set=True | ParameterAttribute")
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in payload["Components"].values()), 206)

    def test_stack_455_inherited_tooltip_contract_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        base = payload["SharedBaseContracts"]["Bluent.UI::Bluent.UI.Components.BluentUiComponentBase"]
        expected = {
            "Tooltip": "String | get=True set=True | ParameterAttribute",
            "TooltipContent": "Microsoft.AspNetCore.Components.RenderFragment | get=True set=True | ParameterAttribute",
            "TooltipPlacement": "Bluent.UI.Components.Placement | get=True set=True | ParameterAttribute",
            "TooltipAppearance": "Bluent.UI.Components.PopoverAppearance | get=True set=True | ParameterAttribute",
            "DisplayTooltipArrow": "Boolean | get=True set=True | ParameterAttribute",
        }
        for name, signature in expected.items():
            self.assertEqual(base["Properties"][name], signature)

    def test_skeleton_450_additive_animation_parameter_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        skeleton = payload["Components"]["Bluent.UI::Bluent.UI.Components.Skeleton"]
        self.assertEqual(skeleton["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        self.assertEqual(skeleton["Properties"], {
            "Animation": "Bluent.UI.Components.SkeletonAnimation | get=True set=True | ParameterAttribute",
            "Shape": "Bluent.UI.Components.SkeletonShape | get=True set=True | ParameterAttribute",
        })
        self.assertEqual(skeleton["Methods"], [
            "GetClasses():System.Collections.Generic.IEnumerable" + chr(96) + "1<String> | generic=0",
        ])
        self.assertEqual(skeleton["Fields"], {})
        self.assertEqual(skeleton["Constructors"], ["()"])
        self.assertEqual(skeleton["Events"], {})
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in payload["Components"].values()), 206)
    def test_dropdownlist_463_records_inherited_lifecycle_override_without_new_parameters(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI::Bluent.UI.Components.DropdownList`2"
        dropdown_list = payload["Components"][key]
        self.assertEqual(dropdown_list["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        self.assertEqual(set(dropdown_list["Properties"]), {
            "DropdownPlacement", "EmptyContent", "EmptyDisplayText", "FilterPlaceholder",
            "HideClear", "HideFilter", "ItemContent", "ItemProvider", "ItemSize",
            "ItemText", "ItemValue", "ItemsProvider", "MaxHeight", "Placeholder",
            "SelectedItemChanged", "SelectedItemsChanged", "Value", "ValueChanged",
            "Values", "ValuesChanged",
        })
        self.assertEqual(dropdown_list["Methods"], [
            "DisposeAsync():System.Threading.Tasks.ValueTask | generic=0",
        ])
        self.assertEqual(dropdown_list["Constructors"], ["()"])
        self.assertEqual(dropdown_list["Events"], {})
        # DisposeAsync was already inherited from BluentUiComponentBase. This
        # override only releases DropdownList-owned JS/keyboard resources.
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in payload["Components"].values()), 206)

    def test_drawer_460_additive_accessibility_and_footer_api_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        drawer = payload["Components"]["Bluent.UI::Bluent.UI.Components.Drawer"]
        self.assertEqual(drawer["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        self.assertEqual(drawer["Properties"], {
            "AccessibleDescription": "String | get=True set=True | ParameterAttribute",
            "AccessibleName": "String | get=True set=True | ParameterAttribute",
            "Breakpoint": "System.Nullable" + chr(96) + "1<Bluent.UI.Components.Breakpoints> | get=True set=True | ParameterAttribute",
            "ChildContent": "Microsoft.AspNetCore.Components.RenderFragment | get=True set=True | ParameterAttribute",
            "CloseButtonLabel": "String | get=True set=True | ParameterAttribute",
            "EnableModalKeyboard": "Boolean | get=True set=True | ParameterAttribute",
            "InitialFocusTargetId": "String | get=True set=True | ParameterAttribute",
            "IsModal": "Boolean | get=True set=True | ParameterAttribute",
            "OnClose": "Microsoft.AspNetCore.Components.EventCallback" + chr(96) + "1<Object> | get=True set=True | ParameterAttribute",
            "Position": "Bluent.UI.Components.DrawerPosition | get=True set=True | ParameterAttribute",
            "Size": "Bluent.UI.Components.DrawerSize | get=True set=True | ParameterAttribute",
        })
        self.assertEqual(drawer["Methods"], [
            "Close(Object):Void | generic=0",
            "DismissOnEscape():Void | generic=0",
            "DisposeAsync():System.Threading.Tasks.ValueTask | generic=0",
            "GetClasses():System.Collections.Generic.IEnumerable" + chr(96) + "1<String> | generic=0",
            "Open():Void | generic=0",
        ])
        self.assertEqual(drawer["Constructors"], ["()"])
        self.assertEqual(drawer["Events"], {})

        content = payload["Components"]["Bluent.UI::Bluent.UI.Components.DrawerContent"]
        self.assertEqual(content["BaseType"], "Microsoft.AspNetCore.Components.ComponentBase")
        self.assertEqual(content["Properties"], {
            "ChildContent": "Microsoft.AspNetCore.Components.RenderFragment | get=True set=True | ParameterAttribute",
            "ContentComponentType": "System.Type | get=True set=True | ParameterAttribute",
            "ContentParameters": "System.Collections.Generic.IDictionary" + chr(96) + "2<String,Object> | get=True set=True | ParameterAttribute",
            "DismissButtonLabel": "String | get=True set=True | ParameterAttribute",
            "Drawer": "Bluent.UI.Components.Drawer | get=True set=True | CascadingParameterAttribute",
            "FooterContent": "Microsoft.AspNetCore.Components.RenderFragment | get=True set=True | ParameterAttribute",
            "ShowDismissButton": "Boolean | get=True set=True | ParameterAttribute",
            "Title": "String | get=True set=True | ParameterAttribute",
        })
        self.assertEqual(content["Methods"], [])
        self.assertEqual(content["Constructors"], ["()"])
        self.assertEqual(content["Events"], {})

        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in payload["Components"].values()), 206)
    def test_accordionpanel_507_additive_disabled_parameter_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        panel = payload["Components"]["Bluent.UI::Bluent.UI.Components.AccordionPanel"]
        self.assertEqual(
            panel["Properties"]["Disabled"],
            "Boolean | get=True set=True | ParameterAttribute",
        )
        self.assertEqual(panel["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(
            sum(len(c["Properties"]) for c in payload["Components"].values()),
            CURRENT_PUBLIC_PROPERTY_COUNT,
        )

    def test_datagridcolumn_508_shipped_css_keeps_frozen_cells_sticky(self):
        shipped_css = (ROOT / "src/Bluent.UI/wwwroot/bluent.ui.components.min.css").read_text(
            encoding="utf-8-sig"
        )
        frozen_rules = [
            rule for rule in shipped_css.split("}")
            if ".is-frozen" in rule and "{" in rule
        ]
        self.assertTrue(
            any("position:sticky" in rule for rule in frozen_rules),
            "The shipped minified DataGrid stylesheet must retain the frozen-cell sticky rule.",
        )

    def test_datagridcolumn_508_additive_frozen_and_controlled_sort_api_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        tick = chr(96)
        key = "Bluent.UI::Bluent.UI.Components.DataGridColumn" + tick + "1"
        column = payload["Components"][key]

        self.assertEqual(column["BaseType"], "Microsoft.AspNetCore.Components.ComponentBase")
        self.assertEqual(column["Classification"], "public-candidate")
        self.assertFalse(column["IsAbstract"])
        self.assertEqual(column["Properties"], {
            "CellClasses": "System.Func" + tick + "2<!0,System.Collections.Generic.IEnumerable" + tick + "1<String>> | get=True set=True | ParameterAttribute",
            "ChildContent": "Microsoft.AspNetCore.Components.RenderFragment" + tick + "1<!0> | get=True set=True | ParameterAttribute",
            "DataGrid": "Bluent.UI.Components.DataGrid" + tick + "1<!0> | get=True set=True | CascadingParameterAttribute",
            "Field": "System.Linq.Expressions.Expression" + tick + "1<System.Func" + tick + "2<!0,Object>> | get=True set=True | ParameterAttribute",
            "Format": "String | get=True set=True | ParameterAttribute",
            "Freezed": "Boolean | get=True set=True | ParameterAttribute",
            "Frozen": "Boolean | get=True set=True | ParameterAttribute",
            "Header": "String | get=True set=True | ParameterAttribute",
            "HeaderClasses": "System.Func" + tick + "1<System.Collections.Generic.IEnumerable" + tick + "1<String>> | get=True set=True | ParameterAttribute",
            "OnSort": "Microsoft.AspNetCore.Components.EventCallback" + tick + "1<Bluent.UI.Components.DataGridSortDirection> | get=True set=True | ParameterAttribute",
            "SortDirection": "Bluent.UI.Components.DataGridSortDirection | get=True set=True | ParameterAttribute",
            "Sortable": "Boolean | get=True set=True | ParameterAttribute",
            "Width": "Double | get=True set=True | ParameterAttribute",
            "Wrap": "Boolean | get=True set=True | ParameterAttribute",
        })
        self.assertEqual(column["Methods"], ["Dispose():Void | generic=0"])
        self.assertEqual(column["Fields"], {})
        self.assertEqual(column["Constructors"], ["()"])
        self.assertEqual(column["Events"], {})
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in payload["Components"].values()), 206)


    def test_accordion_469_additive_heading_level_parameter_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        accordion_panel = payload["Components"]["Bluent.UI::Bluent.UI.Components.AccordionPanel"]
        self.assertEqual(
            accordion_panel["BaseType"],
            "Bluent.UI.Components.BluentUiComponentBase",
        )
        self.assertEqual({name: value for name, value in accordion_panel["Properties"].items() if name != "Disabled"}, {
            "Accordion": "Bluent.UI.Components.Accordion | get=True set=True | CascadingParameterAttribute",
            "ChildContent": "Microsoft.AspNetCore.Components.RenderFragment | get=True set=True | ParameterAttribute",
            "CollapsedClasses": "String | get=True set=True | ParameterAttribute",
            "CollapsedHeaderClasses": "String | get=True set=True | ParameterAttribute",
            "DeferredLoading": "Boolean | get=True set=True | ParameterAttribute",
            "Expanded": "Boolean | get=True set=True | ParameterAttribute",
            "ExpandedChanged": "Microsoft.AspNetCore.Components.EventCallback" + chr(96) + "1<Boolean> | get=True set=True | ParameterAttribute",
            "ExpandedClasses": "String | get=True set=True | ParameterAttribute",
            "ExpandedHeaderClasses": "String | get=True set=True | ParameterAttribute",
            "Header": "String | get=True set=True | EditorRequiredAttribute,ParameterAttribute",
            "HeaderAction": "Microsoft.AspNetCore.Components.RenderFragment | get=True set=True | ParameterAttribute",
            "HeaderIcon": "System.Nullable" + chr(96) + "1<Bluent.UI.Icons.IconDefinition> | get=True set=True | ParameterAttribute",
            "HeadingLevel": "Int32 | get=True set=True | ParameterAttribute",
            "PanelClasses": "String | get=True set=True | ParameterAttribute",
        })
        self.assertEqual(accordion_panel["Methods"], [
            "Collapse():Void | generic=0",
            "DisposeAsync():System.Threading.Tasks.ValueTask | generic=0",
            "Expand():Void | generic=0",
            "GetClasses():System.Collections.Generic.IEnumerable" + chr(96) + "1<String> | generic=0",
            "GetHeaderClasses():String | generic=0",
            "Toggle():Void | generic=0",
        ])
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)
        self.assertEqual(sum(len(c["Methods"]) for c in payload["Components"].values()), 206)

    def test_switch_checkbox_inheritance_reversion_fails(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI::Bluent.UI.Components.Switch"
        switch = payload["Components"][key]
        switch["BaseType"] = "Bluent.UI.Components.Checkbox`1<Boolean>"
        switch["Properties"] = {}
        with tempfile.TemporaryDirectory() as d:
            snapshot = Path(d) / "switch-checkbox-reversion.json"
            snapshot.write_text(json.dumps(payload), encoding="utf-8")
            result = self.run_check(snapshot)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("CHANGED", result.stderr)
        self.assertIn("Switch", result.stderr)

    def test_public_parameter_type_mutation_fails(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI::Bluent.UI.Components.Button"
        self.assertIn(key, payload["Components"])
        properties = payload["Components"][key]["Properties"]
        previous = properties["Appearance"]
        self.assertIn("ParameterAttribute", previous)
        properties["Appearance"] = "String | get=True set=True | ParameterAttribute"
        with tempfile.TemporaryDirectory() as d:
            snapshot = Path(d) / "tampered.json"
            snapshot.write_text(json.dumps(payload), encoding="utf-8")
            result = self.run_check(snapshot)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("CHANGED", result.stderr)
        self.assertIn("Appearance", result.stderr)

    def test_shared_inherited_tooltip_parameter_mutation_fails(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        bases = payload["SharedBaseContracts"]
        self.assertEqual(len(bases), 8)
        key = "Bluent.UI::Bluent.UI.Components.BluentUiComponentBase"
        self.assertIn(key, bases)
        parameter = bases[key]["Properties"]["Tooltip"]
        self.assertIn("ParameterAttribute", parameter)
        bases[key]["Properties"]["Tooltip"] = "String | get=False set=True | ParameterAttribute"
        with tempfile.TemporaryDirectory() as d:
            snapshot = Path(d) / "tampered-shared-base.json"
            snapshot.write_text(json.dumps(payload), encoding="utf-8")
            result = self.run_check(snapshot)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("SHARED BASE CONTRACTS CHANGED", result.stderr)

    def test_core_inherited_css_class_parameter_mutation_fails(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        bases = payload["SharedBaseContracts"]
        key = "Bluent.Core::Bluent.Core.BluentComponentBase"
        self.assertIn(key, bases)
        self.assertIn("Class", bases[key]["Properties"])
        bases[key]["Properties"]["Class"] = "Int32 | get=True set=True | ParameterAttribute"
        with tempfile.TemporaryDirectory() as d:
            snapshot = Path(d) / "tampered-core-base.json"
            snapshot.write_text(json.dumps(payload), encoding="utf-8")
            result = self.run_check(snapshot)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("SHARED BASE CONTRACTS CHANGED", result.stderr)

    def test_public_constructor_removal_fails(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        chart = payload["Components"]["Bluent.UI.Charts::Bluent.UI.Charts.Components.Chart"]
        self.assertIn("()", chart["Constructors"])
        chart["Constructors"] = []
        with tempfile.TemporaryDirectory() as d:
            snapshot = Path(d) / "without-constructor.json"
            snapshot.write_text(json.dumps(payload), encoding="utf-8")
            result = self.run_check(snapshot)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("CHANGED", result.stderr)

    def test_diagram_event_signature_mutation_fails(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        drawing = payload["Components"]["Bluent.UI.Diagrams::Bluent.UI.Diagrams.Components.DrawingCanvas"]
        self.assertIn("KeyDown", drawing["Events"])
        drawing["Events"]["KeyDown"] = "System.Action | add=True remove=True"
        with tempfile.TemporaryDirectory() as d:
            snapshot = Path(d) / "tampered-diagram-event.json"
            snapshot.write_text(json.dumps(payload), encoding="utf-8")
            result = self.run_check(snapshot)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("CHANGED", result.stderr)

    def test_missing_exported_component_fails(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        del payload["Components"]["Bluent.UI::Bluent.UI.Components.Button"]
        with tempfile.TemporaryDirectory() as d:
            snapshot = Path(d) / "missing.json"
            snapshot.write_text(json.dumps(payload), encoding="utf-8")
            result = self.run_check(snapshot)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("ADDED", result.stderr)


    def test_listitem_524_additive_size_and_appearance_parameters_are_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI::Bluent.UI.Components.ListItem"
        item = payload["Components"][key]

        self.assertEqual(item["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        self.assertFalse(item["IsAbstract"])
        self.assertEqual(
            item["Properties"]["Appearance"],
            "Bluent.UI.Components.ListItemAppearance | get=True set=True | ParameterAttribute",
        )
        self.assertEqual(
            item["Properties"]["Size"],
            "Bluent.UI.Components.ListItemSize | get=True set=True | ParameterAttribute",
        )
        self.assertNotIn("Disabled", item["Properties"])
        self.assertEqual(
            item["Methods"],
            [
                "DisposeAsync():System.Threading.Tasks.ValueTask | generic=0",
                "GetClasses():System.Collections.Generic.IEnumerable" + chr(96) + "1<String> | generic=0",
            ],
        )
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(
            sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT
        )
        self.assertEqual(
            sum(len(c["Methods"]) for c in payload["Components"].values()), 206
        )


    def test_breadcrumbitem_765_additive_onclick_parameter_is_recorded(self):
        payload = json.loads(ORIGINAL.read_text(encoding="utf-8"))
        key = "Bluent.UI::Bluent.UI.Components.BreadcrumbItem"
        item = payload["Components"][key]

        self.assertEqual(item["BaseType"], "Bluent.UI.Components.BluentUiComponentBase")
        self.assertFalse(item["IsAbstract"])
        self.assertEqual(item["Properties"]["OnClick"], BREADCRUMB_ITEM_765_PROPERTIES["OnClick"])
        self.assertEqual(len(payload["Components"]), 141)
        self.assertEqual(len(payload["SharedBaseContracts"]), 8)
        self.assertEqual(sum(len(c["Properties"]) for c in payload["Components"].values()), CURRENT_PUBLIC_PROPERTY_COUNT)


if __name__ == "__main__":
    unittest.main()
