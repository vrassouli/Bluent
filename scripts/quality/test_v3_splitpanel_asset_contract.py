"""Production stylesheet contract for the Bluent v3 SplitPanel component."""
from __future__ import annotations

import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BUNDLE = ROOT / "src/Bluent.UI/wwwroot/bluent.ui.components.min.css"


class SplitPanelProductionAssetTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        if not BUNDLE.is_file():
            raise AssertionError(f"Production component CSS bundle is missing: {BUNDLE}")
        cls.css = BUNDLE.read_text(encoding="utf-8")

    def test_splitter_handle_selector_is_present_in_production_bundle(self) -> None:
        self.assertIn(
            ".bui-split-panel>.split-panel>.panel-resizer>.panel-resizer-handle",
            self.css,
        )

    def test_splitter_hit_target_and_visual_handle_dimensions_are_present(self) -> None:
        self.assertIn("--resizer-size:1.5rem", self.css)
        self.assertIn("inline-size:var(--resizer-size)", self.css)
        self.assertIn("block-size:var(--resizer-size)", self.css)
        self.assertIn("inline-size:2px", self.css)
        self.assertIn("block-size:2px", self.css)


if __name__ == "__main__":
    unittest.main()
