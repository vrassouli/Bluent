"""Source contract for the SplitPanel large-data composition demo."""
from __future__ import annotations

import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEMO = ROOT / "src/Bluent.UI.Demo.Pages/Pages/Components/SplitPanels.razor"
SERVER_PROBE = ROOT / "src/Bluent.UI.Demo.SSR/Components/Pages/SplitPanelsVirtualizedDemoServerProbe.razor"
BROWSER_PROBE = ROOT / "scripts/quality/probe_v3_splitpanel_server.mjs"
DOCS = ROOT / "docs/v3/components/split-panel.md"


class SplitPanelVirtualizedDemoTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.demo = DEMO.read_text(encoding="utf-8-sig")
        cls.server_probe = SERVER_PROBE.read_text(encoding="utf-8-sig")
        cls.browser_probe = BROWSER_PROBE.read_text(encoding="utf-8")
        cls.docs = DOCS.read_text(encoding="utf-8")

    def test_large_collection_is_composed_inside_a_splitpanel_region(self) -> None:
        section = self.demo.index('id="splitpanel-virtualized-demo"')
        region = self.demo.index("<Center>", section)
        virtualize = self.demo.index('<Virtualize Items="_largeRecords"', region)
        close_region = self.demo.index("</Center>", virtualize)
        self.assertLess(region, virtualize)
        self.assertLess(virtualize, close_region)

    def test_demo_uses_ten_thousand_records_and_bounded_item_rows(self) -> None:
        self.assertIn("Enumerable.Range(1, 10_000)", self.demo)
        self.assertIn('ItemSize="40" OverscanCount="4"', self.demo)
        self.assertIn('data-record-id="@record.Id"', self.demo)

    def test_production_probe_uses_the_same_demo_under_interactive_server(self) -> None:
        self.assertIn('@rendermode InteractiveServer', self.server_probe)
        self.assertIn('<SplitPanels />', self.server_probe)
        self.assertIn('/compatibility/split-panels-virtualized-server', self.server_probe)

    def test_browser_probe_checks_bounded_window_and_final_records(self) -> None:
        self.assertIn("virtualInitial.rendered<100", self.browser_probe)
        self.assertIn("virtualEnd.lastId>=9950", self.browser_probe)
        self.assertIn("virtualized-demo.png", self.browser_probe)

    def test_docs_preserve_content_owned_virtualization_contract(self) -> None:
        self.assertIn("Virtualize", self.docs)
        self.assertIn("not a SplitPanel virtualization API", self.docs)


if __name__ == "__main__":
    unittest.main()
