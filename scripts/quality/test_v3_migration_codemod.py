import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from migrate_v3_razor import transform

class MigrationCodemodTests(unittest.TestCase):
    def test_avatar_spelling_is_corrected(self):
        source = '<Avatar Initials="AB" InitialsSeperator="." />'
        updated, diagnostics, changes = transform(source, Path('Page.razor'))
        self.assertIn('InitialsSeparator="."', updated)
        self.assertNotIn('InitialsSeperator=', updated)
        self.assertEqual(changes, 1); self.assertFalse(diagnostics)

    def test_avatar_duplicate_alias_is_not_rewritten(self):
        source = '<Avatar InitialsSeparator="-" InitialsSeperator="." />'
        updated, diagnostics, changes = transform(source, Path('Page.razor'))
        self.assertEqual(updated, source); self.assertEqual(changes, 0)
        self.assertEqual(diagnostics[0].code, 'BUI-MIG-AVATAR-DUPLICATE')

    def test_switch_literal_enum_is_rewritten(self):
        source = '<Switch LabelPosition="LabelPosition.Before" />'
        updated, diagnostics, changes = transform(source, Path('Page.razor'))
        self.assertIn('LabelPosition="SwitchLabelPosition.Before"', updated)
        self.assertEqual(changes, 1); self.assertFalse(diagnostics)

    def test_switch_expression_enum_is_rewritten(self):
        source = '<Switch LabelPosition="@LabelPosition.After" />'
        updated, diagnostics, changes = transform(source, Path('Page.razor'))
        self.assertIn('SwitchLabelPosition.After', updated)
        self.assertEqual(changes, 1); self.assertFalse(diagnostics)

    def test_removed_switch_parameters_are_preserved_and_warned(self):
        source = '<Switch UncheckedLabel="Off" Circular="true" Size="CheckboxSize.Small" />'
        updated, diagnostics, changes = transform(source, Path('Page.razor'))
        self.assertEqual(updated, source); self.assertEqual(changes, 0)
        self.assertEqual({d.code for d in diagnostics}, {'BUI-MIG-SWITCH-UNCHECKEDLABEL', 'BUI-MIG-SWITCH-CIRCULAR', 'BUI-MIG-SWITCH-SIZE'})

    def test_other_components_label_position_is_untouched(self):
        source = '<Checkbox LabelPosition="LabelPosition.Before" /><Switch LabelPosition="LabelPosition.After" />'
        updated, diagnostics, changes = transform(source, Path('Page.razor'))
        self.assertIn('<Checkbox LabelPosition="LabelPosition.Before" />', updated)
        self.assertIn('SwitchLabelPosition.After', updated)
        self.assertEqual(changes, 1); self.assertFalse(diagnostics)

    def test_unknown_switch_expression_is_manual(self):
        source = '<Switch LabelPosition="CurrentPosition" />'
        updated, diagnostics, changes = transform(source, Path('Page.razor'))
        self.assertEqual(updated, source); self.assertEqual(changes, 0)
        self.assertEqual(diagnostics[0].code, 'BUI-MIG-SWITCH-LABEL-POSITION')

if __name__ == '__main__': unittest.main()
