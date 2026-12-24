import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from analyze_v3_migration_api import compare, normalize_type_identity, portable_consumer_output

class MigrationApiNormalizationTests(unittest.TestCase):
    def test_normalizes_bluent_assembly_version_inside_nullable_generic(self):
        before = 'System.Nullable`1[[Bluent.UI.Icons.IconDefinition, Bluent.UI, Version=2.0.0.0, Culture=neutral, PublicKeyToken=null]]'
        after = 'System.Nullable`1[[Bluent.UI.Icons.IconDefinition, Bluent.UI, Version=3.0.0.0, Culture=neutral, PublicKeyToken=null]]'
        self.assertEqual(normalize_type_identity(before), normalize_type_identity(after))

    def test_reports_added_and_removed_component_tags(self):
        before = {"Assemblies": [{"Name": "Demo", "Types": [], "ComponentTags": [
            {"Type": "Demo.OldControl", "TagName": "OldControl", "IsGeneric": False}
        ]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after = {"Assemblies": [{"Name": "Demo", "Types": [], "ComponentTags": [
            {"Type": "Demo.NewControl", "TagName": "NewControl", "IsGeneric": False}
        ]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        self.assertEqual(report["summary"]["componentTagsAdded"], 1)
        self.assertEqual(report["summary"]["componentTagsRemoved"], 1)
        tag_changes = [change for change in report["changes"] if change["kind"] == "ComponentTag"]
        self.assertEqual({(change["type"], change["change"]) for change in tag_changes}, {
            ("Demo.NewControl", "Added"), ("Demo.OldControl", "Removed")
        })

    def test_base_type_assembly_version_only_change_is_ignored_but_real_change_is_reported(self):
        before_base = "Demo.GenericBase`1[[Demo.Item, Demo, Version=2.0.0.0, Culture=neutral, PublicKeyToken=null]]"
        after_base = "Demo.GenericBase`1[[Demo.Item, Demo, Version=3.0.0.0, Culture=neutral, PublicKeyToken=null]]"

        def snapshot(base):
            return {
                "Assemblies": [{"Name": "Demo", "Types": [{
                    "Name": "Demo.Control", "Base": base, "Interfaces": [], "Members": [],
                    "ComponentParameters": [], "GenericParameters": [], "EnumValues": []
                }]}],
                "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"
            }

        report = compare(snapshot(before_base), snapshot(after_base))
        self.assertFalse(any(item["kind"] == "BaseType" for item in report["changes"]))
        self.assertEqual(report["summary"]["baseTypeChanges"], 0)
        self.assertEqual(report["summary"]["breakingCandidates"], 0)

        changed = compare(snapshot(before_base), snapshot("Demo.OtherBase"))
        base_changes = [item for item in changed["changes"] if item["kind"] == "BaseType"]
        self.assertEqual(len(base_changes), 1)
        self.assertEqual(base_changes[0]["classification"], "Breaking candidate")
        self.assertEqual(changed["summary"]["baseTypeChanges"], 1)
        self.assertEqual(changed["summary"]["breakingCandidates"], 1)
        self.assertEqual(base_changes[0]["before"], normalize_type_identity(before_base))
        self.assertEqual(base_changes[0]["after"], "Demo.OtherBase")

    def test_interface_assembly_version_only_change_is_ignored(self):
        before_interface = "System.IEquatable`1[[Demo.Value, Demo, Version=2.0.0.0, Culture=neutral, PublicKeyToken=null]]"
        after_interface = "System.IEquatable`1[[Demo.Value, Demo, Version=3.0.0.0, Culture=neutral, PublicKeyToken=null]]"
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Interfaces": [before_interface],
            "Members": [], "ComponentParameters": [], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Interfaces": [after_interface],
            "Members": [], "ComponentParameters": [], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        self.assertEqual(report["summary"]["interfacesChanged"], 0)
        self.assertFalse(any(item["kind"] == "Interfaces" for item in report["changes"]))

    def test_parameter_nullable_metadata_is_separated_from_other_attributes(self):
        base_parameter = {
            "Name": "Value", "Type": "System.String", "Declaring": "Demo.Control",
            "Attributes": ["Microsoft.AspNetCore.Components.ParameterAttribute", "System.Runtime.CompilerServices.NullableAttribute"],
            "NullableMetadata": [{"Name": "System.Runtime.CompilerServices.NullableAttribute", "Arguments": ["1"]}],
            "NullableContextMetadata": {"Scope": "DeclaringType", "Arguments": ["1"]},
            "NullabilityRelevant": True,
            "NullabilityShape": {
                "Type": "System.String", "ReferenceTypeNode": True,
                "ReadState": "NotNull", "WriteState": "NotNull",
                "ElementType": None, "GenericTypeArguments": []
            },
            "DefaultValueMetadata": [], "EditorRequired": False,
            "RequiredMember": False, "Writable": True, "InitOnly": False, "EventCallback": False
        }
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Members": [],
            "ComponentParameters": [base_parameter], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after_parameter = {
            **base_parameter,
            "NullableMetadata": [{"Name": "System.Runtime.CompilerServices.NullableAttribute", "Arguments": ["2"]}],
            "NullabilityShape": {**base_parameter["NullabilityShape"], "ReadState": "Nullable", "WriteState": "Nullable"}
        }
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Members": [],
            "ComponentParameters": [after_parameter], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        self.assertEqual(report["summary"]["componentParameterNullabilityChanged"], 1)
        self.assertEqual(report["summary"]["componentParameterNullabilityWidened"], 1)
        self.assertEqual(report["summary"]["componentParameterNullabilityNarrowed"], 0)
        changed = next(item for item in report["changes"] if item["kind"] == "ComponentParameterMetadata")
        self.assertIn("nullableMetadata", changed["metadata"])
        self.assertNotIn("attributes", changed["metadata"])
        self.assertEqual(changed["nullabilityClassification"], "widened")
        self.assertEqual(changed["nullabilityDetails"], [
            {"path": "$", "access": "read", "kind": "widened", "before": "NotNull", "after": "Nullable"},
            {"path": "$", "access": "write", "kind": "widened", "before": "NotNull", "after": "Nullable"},
        ])

    def test_value_type_nullable_context_does_not_create_reference_nullability_delta(self):
        before_parameter = {
            "Name": "Minimum", "Type": "System.Int32", "Declaring": "Demo.Control",
            "Attributes": ["Microsoft.AspNetCore.Components.ParameterAttribute"],
            "NullabilityRelevant": False,
            "NullabilityShape": {"Type": "System.Int32", "ReferenceTypeNode": False,
                               "ReadState": "NotNull", "WriteState": "NotNull",
                               "ElementType": None, "GenericTypeArguments": []},
        }
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Members": [],
            "ComponentParameters": [before_parameter], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after_parameter = {**before_parameter, "NullabilityShape": {
            **before_parameter["NullabilityShape"], "ReadState": "Nullable", "WriteState": "Nullable"
        }}
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Members": [],
            "ComponentParameters": [after_parameter], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        self.assertEqual(report["summary"]["componentParameterNullabilityChanged"], 0)
        self.assertEqual(report["summary"]["componentParameterMetadataChanged"], 0)

    def test_generic_value_type_wrapper_keeps_nested_reference_nullability(self):
        before_shape = {
            "Type": "Microsoft.AspNetCore.Components.EventCallback`1",
            "ReferenceTypeNode": False, "ReadState": "NotNull", "WriteState": "NotNull",
            "ElementType": None, "GenericTypeArguments": [{
                "Type": "System.String", "ReferenceTypeNode": True,
                "ReadState": "Nullable", "WriteState": "Nullable",
                "ElementType": None, "GenericTypeArguments": []
            }]
        }
        base_parameter = {
            "Name": "ValueChanged", "Type": "Microsoft.AspNetCore.Components.EventCallback`1[[System.String]]",
            "Declaring": "Demo.Control", "Attributes": ["Microsoft.AspNetCore.Components.ParameterAttribute"],
            "NullabilityRelevant": True, "NullabilityShape": before_shape
        }
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Members": [],
            "ComponentParameters": [base_parameter], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after_parameter = {**base_parameter, "NullabilityShape": {
            **before_shape, "GenericTypeArguments": [{
                **before_shape["GenericTypeArguments"][0], "ReadState": "NotNull", "WriteState": "NotNull"
            }]
        }}
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Members": [],
            "ComponentParameters": [after_parameter], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        self.assertEqual(report["summary"]["componentParameterNullabilityNarrowed"], 1)
        changed = next(item for item in report["changes"] if item["kind"] == "ComponentParameterMetadata")
        self.assertEqual(changed["nullabilityClassification"], "narrowed")
        self.assertEqual(changed["nullabilityDetails"][0]["path"], "$.generic[0]")

    def test_equivalent_nullable_context_at_different_scopes_is_not_a_change(self):
        base_parameter = {
            "Name": "Value", "Type": "System.String", "Declaring": "Demo.Control",
            "Attributes": ["Microsoft.AspNetCore.Components.ParameterAttribute"],
            "NullableMetadata": [],
            "NullableContextMetadata": {"Scope": "DeclaringType", "Arguments": ["2"]},
            "NullabilityRelevant": True,
            "NullabilityShape": {"Type": "System.String", "ReferenceTypeNode": True,
                               "ReadState": "Nullable", "WriteState": "Nullable",
                               "ElementType": None, "GenericTypeArguments": []},
            "DefaultValueMetadata": [], "EditorRequired": False,
            "RequiredMember": False, "Writable": True, "InitOnly": False, "EventCallback": False
        }
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Members": [],
            "ComponentParameters": [base_parameter], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after_parameter = {**base_parameter, "NullableContextMetadata": {"Scope": "Assembly", "Arguments": ["2"]}}
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Members": [],
            "ComponentParameters": [after_parameter], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        self.assertEqual(report["summary"]["componentParameterNullabilityChanged"], 0)
        self.assertEqual(report["summary"]["componentParameterMetadataChanged"], 0)

    def test_added_public_interface_is_classified_as_additive(self):
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Interfaces": [],
            "Members": [], "ComponentParameters": [], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Interfaces": ["System.IAsyncDisposable"],
            "Members": [], "ComponentParameters": [], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        changed = next(item for item in report["changes"] if item["kind"] == "Interfaces")
        self.assertEqual(changed["classification"], "Additive candidate")
        self.assertEqual(report["summary"]["interfacesAdded"], 1)
        self.assertEqual(report["summary"]["interfacesRemoved"], 0)

    def test_reports_type_interface_changes(self):
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Interfaces": ["System.IDisposable"],
            "Members": [], "ComponentParameters": [], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Interfaces": ["System.IAsyncDisposable"],
            "Members": [], "ComponentParameters": [], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        changed = next(item for item in report["changes"] if item["kind"] == "Interfaces")
        self.assertEqual(changed["removed"], ["System.IDisposable"])
        self.assertEqual(changed["added"], ["System.IAsyncDisposable"])
        self.assertEqual(changed["classification"], "Review candidate; verify inherited contracts and assignability")
        self.assertEqual(report["summary"]["interfacesAdded"], 1)
        self.assertEqual(report["summary"]["interfacesRemoved"], 1)

    def test_reports_component_parameter_metadata_changes(self):
        parameter = {
            "Name": "Value", "Type": "System.String", "Declaring": "Demo.Control",
            "Attributes": ["Microsoft.AspNetCore.Components.ParameterAttribute"],
            "DefaultValueMetadata": [], "EditorRequired": False,
            "RequiredMember": False, "Writable": True, "InitOnly": False, "EventCallback": False
        }
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Members": [],
            "ComponentParameters": [parameter], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after_parameter = {**parameter,
            "Attributes": parameter["Attributes"] + ["Microsoft.AspNetCore.Components.EditorRequiredAttribute"],
            "EditorRequired": True
        }
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Control", "Base": "System.Object", "Members": [],
            "ComponentParameters": [after_parameter], "GenericParameters": [], "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        self.assertEqual(report["summary"]["componentParameterMetadataChanged"], 1)
        changed = next(item for item in report["changes"] if item["kind"] == "ComponentParameterMetadata")
        self.assertTrue(changed["metadata"]["editorRequired"]["after"])
        self.assertIn("source initializer", changed["classification"])
        after_parameter = {**after_parameter, "Writable": False, "InitOnly": True}
        after["Assemblies"][0]["Types"][0]["ComponentParameters"] = [after_parameter]
        combined = compare(before, after)
        metadata = next(item for item in combined["changes"] if item["kind"] == "ComponentParameterMetadata")
        self.assertTrue(metadata["metadata"]["initOnly"]["after"])

    def test_reports_type_generic_constraint_changes(self):
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Container`1", "Base": "System.Object", "Members": [],
            "ComponentParameters": [], "GenericParameters": [{"Name": "T", "Attributes": "None", "Constraints": ["System.IDisposable"]}],
            "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Container`1", "Base": "System.Object", "Members": [],
            "ComponentParameters": [], "GenericParameters": [{"Name": "T", "Attributes": "None", "Constraints": ["System.IAsyncDisposable"]}],
            "EnumValues": []
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        self.assertEqual(report["summary"]["genericConstraintsChanged"], 1)
        self.assertEqual(report["changes"][0]["kind"], "GenericConstraints")
        self.assertEqual(report["changes"][0]["classification"], "Breaking candidate")

    def test_reports_enum_value_set_changes(self):
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Mode", "Base": "System.Enum", "Members": [],
            "ComponentParameters": [], "EnumValues": [{"Name": "Old", "Value": "0"}]
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Mode", "Base": "System.Enum", "Members": [],
            "ComponentParameters": [], "EnumValues": [{"Name": "New", "Value": "0"}]
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        self.assertEqual(report["summary"]["enumValueSetsChanged"], 1)
        self.assertEqual(report["changes"][0]["kind"], "EnumValues")
        self.assertEqual(report["changes"][0]["classification"], "Breaking candidate")

    def test_additive_enum_value_keeps_existing_values_compatible(self):
        before_values = [
            {"Name": "Brand", "Value": "0"}, {"Name": "Danger", "Value": "1"},
            {"Name": "Important", "Value": "2"}, {"Name": "Informative", "Value": "3"},
            {"Name": "Sever", "Value": "4"}, {"Name": "Subtle", "Value": "5"},
            {"Name": "Success", "Value": "6"}, {"Name": "Warning", "Value": "7"},
        ]
        after_values = before_values + [{"Name": "Severe", "Value": "8"}]
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.BadgeColor", "Base": "System.Enum", "Members": [],
            "ComponentParameters": [], "EnumValues": before_values
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.BadgeColor", "Base": "System.Enum", "Members": [],
            "ComponentParameters": [], "EnumValues": after_values
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        self.assertEqual(report["summary"]["enumValuesAdded"], 1)
        self.assertEqual(report["summary"]["enumValuesRemoved"], 0)
        self.assertEqual(report["summary"]["enumValueConstantsChanged"], 0)
        self.assertEqual(report["changes"][0]["classification"], "Additive candidate")
        self.assertEqual(report["changes"][0]["removed"], [])

    def test_reports_changed_enum_constant_as_breaking_candidate(self):
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Mode", "Base": "System.Enum", "Members": [],
            "ComponentParameters": [], "EnumValues": [{"Name": "Active", "Value": "1"}]
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Mode", "Base": "System.Enum", "Members": [],
            "ComponentParameters": [], "EnumValues": [{"Name": "Active", "Value": "2"}]
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        self.assertEqual(report["summary"]["enumValueConstantsChanged"], 1)
        self.assertEqual(report["changes"][0]["classification"], "Breaking candidate")
        self.assertEqual(report["changes"][0]["constantChanges"], [{"Name": "Active", "before": "1", "after": "2"}])

    def test_reports_method_generic_constraint_changes(self):
        before = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Service", "Base": "System.Object", "ComponentParameters": [],
            "GenericParameters": [], "EnumValues": [], "Members": [{"Kind": "Method", "Name": "Get", "Signature": "T Get[T]()", "GenericParameters": [{"Name": "T", "Constraints": ["System.IDisposable"]}]}]
        }]}], "ConsumerOutput": "samples/Bluent.Migration/Before/bin/Release/net10.0"}
        after = {"Assemblies": [{"Name": "Demo", "Types": [{
            "Name": "Demo.Service", "Base": "System.Object", "ComponentParameters": [],
            "GenericParameters": [], "EnumValues": [], "Members": [{"Kind": "Method", "Name": "Get", "Signature": "T Get[T]()", "GenericParameters": [{"Name": "T", "Constraints": ["System.IAsyncDisposable"]}]}]
        }]}], "ConsumerOutput": "samples/Bluent.Migration/After/bin/Release/net10.0"}
        report = compare(before, after)
        self.assertEqual(report["summary"]["methodGenericConstraintsChanged"], 1)
        self.assertEqual(report["changes"][0]["kind"], "MethodGenericConstraints:Get")

    def test_api_report_uses_portable_consumer_output_paths(self):
        before = {
            "Assemblies": [],
            "ConsumerOutput": r"C:\Projects\Bluent-issue424\samples\Bluent.Migration\Before\bin\Release\net10.0",
        }
        after = {
            "Assemblies": [],
            "ConsumerOutput": r"C:\Projects\Bluent-issue424\samples\Bluent.Migration\After\bin\Release\net10.0",
        }
        report = compare(before, after)
        self.assertEqual(
            report["baseline"]["2x"],
            "samples/Bluent.Migration/Before/bin/Release/net10.0",
        )
        self.assertEqual(
            report["baseline"]["3x"],
            "samples/Bluent.Migration/After/bin/Release/net10.0",
        )
        self.assertNotIn("C:/Projects", str(report["baseline"]))

    def test_rejects_consumer_output_outside_migration_sample(self):
        with self.assertRaises(ValueError):
            portable_consumer_output(r"C:\Users\build\temp\net10.0")

    def test_preserves_semantic_type_changes(self):
        self.assertNotEqual(normalize_type_identity('Bluent.UI.Components.LabelPosition'), normalize_type_identity('Bluent.UI.Components.SwitchLabelPosition'))

    def test_normalizes_nested_event_callback_arguments(self):
        before = 'Microsoft.AspNetCore.Components.EventCallback`1[[System.Collections.Generic.IEnumerable`1[[Bluent.UI.Components.ListItem, Bluent.UI, Version=2.0.0.0, Culture=neutral, PublicKeyToken=null]], System.Private.CoreLib, Version=10.0.0.0, Culture=neutral, PublicKeyToken=7cec85d7bea7798e]]'
        after = 'Microsoft.AspNetCore.Components.EventCallback`1[[System.Collections.Generic.IEnumerable`1[[Bluent.UI.Components.ListItem, Bluent.UI, Version=3.0.0.0, Culture=neutral, PublicKeyToken=null]], System.Private.CoreLib, Version=10.0.0.0, Culture=neutral, PublicKeyToken=7cec85d7bea7798e]]'
        self.assertEqual(normalize_type_identity(before), normalize_type_identity(after))

    def test_preserves_different_generic_argument_types(self):
        before = 'System.Nullable`1[[Bluent.UI.Components.LabelPosition, Bluent.UI, Version=2.0.0.0, Culture=neutral, PublicKeyToken=null]]'
        after = 'System.Nullable`1[[Bluent.UI.Components.SwitchLabelPosition, Bluent.UI, Version=3.0.0.0, Culture=neutral, PublicKeyToken=null]]'
        self.assertNotEqual(normalize_type_identity(before), normalize_type_identity(after))

if __name__ == '__main__':
    unittest.main()
