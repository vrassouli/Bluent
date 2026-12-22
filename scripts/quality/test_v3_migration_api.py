import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from analyze_v3_migration_api import normalize_type_identity

class MigrationApiNormalizationTests(unittest.TestCase):
    def test_normalizes_bluent_assembly_version_inside_nullable_generic(self):
        before = 'System.Nullable`1[[Bluent.UI.Icons.IconDefinition, Bluent.UI, Version=2.0.0.0, Culture=neutral, PublicKeyToken=null]]'
        after = 'System.Nullable`1[[Bluent.UI.Icons.IconDefinition, Bluent.UI, Version=3.0.0.0, Culture=neutral, PublicKeyToken=null]]'
        self.assertEqual(normalize_type_identity(before), normalize_type_identity(after))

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
