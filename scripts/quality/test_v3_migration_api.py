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
