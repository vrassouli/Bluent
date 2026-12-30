from __future__ import annotations
import unittest
from pathlib import Path
import re
ROOT = Path(__file__).resolve().parents[2]

class DockContainerContrastContractTests(unittest.TestCase):
    def test_title_rule_uses_only_semantic_foreground_role(self):
        css = (ROOT / "src/Bluent.UI/Styles/Components/_dock-panel.scss").read_text(encoding="utf-8")
        match = re.search(r"\.header\s*\{(?:(?!\n\s{2}\}).)*?>\s*\.title\s*\{([^}]*)\}", css, re.S)
        self.assertIsNotNone(match, "expected nested direct-title selector")
        body = match.group(1)
        self.assertRegex(body, r"color\s*:\s*var\(\s*--colorNeutralForeground1\s*\)\s*;")
        self.assertNotRegex(body, r"#[0-9a-fA-F]{3,8}\b|\b(?:rgb|hsl)a?\s*\(")

    def test_all_twenty_themes_supply_the_foreground_and_surface_roles(self):
        files = list((ROOT / "src/Bluent.UI/Styles/Themes").glob("theme-*.css"))
        self.assertEqual(len(files), 20)
        self.assertEqual(sum(p.name.endswith("-light.css") for p in files), 10)
        self.assertEqual(sum(p.name.endswith("-dark.css") for p in files), 10)
        for path in files:
            css = path.read_text(encoding="utf-8-sig")
            with self.subTest(theme=path.name):
                self.assertRegex(css, r"--colorNeutralForeground1\s*:")
                self.assertRegex(css, r"--colorNeutralBackground2\s*:")

    def test_design_and_docs_record_the_issue_boundary(self):
        paths = [ROOT / "docs/v3/components/dock-panel.md", ROOT / "docs/v3/design/DOCKPANEL-DESIGN-AND-API-CONTRACT.md", ROOT / ".agents/skills/bluent-v3-dockcontainer-contrast/SKILL.md"]
        for path in paths: self.assertTrue(path.is_file(), str(path))
        self.assertIn("7a328fe9-730b-808a-8009-1ffc2d210d13", paths[1].read_text(encoding="utf-8"))
        self.assertIn("HeaderContent", paths[0].read_text(encoding="utf-8"))

if __name__ == "__main__": unittest.main()
