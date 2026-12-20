from pathlib import Path
import re
import unittest
ROOT=Path(__file__).resolve().parents[2]
PROBE=(ROOT/"scripts/quality/probe_v3_dockpanel_issue663_browser.mjs").read_text(encoding="utf-8")
STYLE=(ROOT/"src/Bluent.UI/Styles/Components/_dock-panel.scss").read_text(encoding="utf-8")
DEMO=(ROOT/"src/Bluent.UI.Demo.Pages/Pages/Components/DockPanels.razor").read_text(encoding="utf-8")
DOCS=(ROOT/"docs/v3/components/dock-panel.md").read_text(encoding="utf-8")
def slot(name):
    match=re.search(rf"<{name}>(.*?)</{name}>",DEMO,re.S)
    if not match: raise AssertionError(f"Missing SplitPanel {name} slot")
    return match.group(1)
class DockPanelIssue663ContractTests(unittest.TestCase):
    def test_open_container_has_opaque_neutral_surface(self):
        self.assertIn("&.open {\n    background-color: var(--colorNeutralBackground1);",STYLE)
        self.assertIn("border: 1px solid var(--colorNeutralStroke1);",STYLE)
    def test_floating_container_uses_existing_elevation(self):
        self.assertIn("&.floating {\n    position: absolute;\n    z-index: var(--zIndexFloatingContainer);\n    max-inline-size: 100%;\n    max-block-size: 100%;\n    box-shadow: var(--shadow4);",STYLE)
    def test_dock_container_grows_in_flex_host(self):
        self.assertIn("flex: 1 1 auto;",STYLE)
        self.assertIn("min-inline-size: 0;",STYLE)
        self.assertIn("min-block-size: 0;",STYLE)
        self.assertIn("&:not(.floating) {",STYLE)
        self.assertIn("block-size: 100%;",STYLE)
    def test_navigation_rail_is_outside_floating_start_region(self):
        self.assertIn("DockContainer DockName=\"navigation\"",slot("Start"))
        self.assertNotIn("<DockBar",slot("Start"))
        self.assertIn("DockBar DockName=\"navigation\"",slot("StartSide"))
        self.assertNotIn("<DockContainer",slot("StartSide"))
    def test_inspector_rail_is_outside_floating_end_region(self):
        self.assertIn("DockContainer DockName=\"inspector\"",slot("End"))
        self.assertNotIn("<DockBar",slot("End"))
        self.assertIn("DockBar DockName=\"inspector\"",slot("EndSide"))
        self.assertNotIn("<DockContainer",slot("EndSide"))
    def test_mobile_regions_have_distinct_grid_rows(self):
        expected={"startside-panel":1,"start-panel":2,"center-panel":3,"end-panel":4,"endside-panel":5,"bottom-panel":6}
        for selector,row in expected.items():
            token=f".split-panel.{selector}"
            pos=0
            blocks=[]
            while True:
                pos=DEMO.find(token,pos)
                if pos<0: break
                opening=DEMO.find("{",pos+len(token))
                closing=DEMO.find("}",opening+1)
                if opening<0 or closing<0: break
                blocks.append(DEMO[opening+1:closing])
                pos=closing+1
            self.assertTrue(blocks, f"Missing compact rule for {selector}")
            self.assertTrue(any(f"grid-row: {row};" in block for block in blocks), f"{selector} must use grid row {row}: {blocks}")
    def test_forced_colors_uses_system_surface_colors(self):
        self.assertIn("background-color: Canvas;",STYLE)
        self.assertIn("color: CanvasText;",STYLE)
    def test_docs_explain_side_slot_ownership(self):
        self.assertIn("StartSide",DOCS)
        self.assertIn("EndSide",DOCS)
        self.assertIn("flex: 1 1 auto",DOCS)
    def test_nested_dock_name_lives_inside_explorer_child_content(self):
        marker='<DockPanel DockName="navigation" Icon="@FluentIcons.Folder" Title="Explorer">'
        start=DEMO.index(marker)
        end=DEMO.index("</DockPanel>",start)
        explorer=DEMO[start:end]
        self.assertIn('class="dock-demo-nested-area',explorer)
        self.assertIn('<DockBar DockName="nested-tools"',explorer)
        self.assertIn('<DockContainer DockName="nested-tools"',explorer)
        self.assertIn('<DockPanel DockName="nested-tools"',explorer)
    def test_independent_dock_name_has_its_own_splitpanel_host(self):
        start=DEMO.index('class="dock-demo-independent-area')
        end=DEMO.index('</section>',start)
        independent=DEMO[start:end]
        self.assertIn('<SplitPanelContainer Class="dock-demo-independent-split"',independent)
        self.assertIn('<DockContainer DockName="rotated-actions"',independent)
        self.assertIn('<DockBar DockName="rotated-actions"',independent)
        self.assertIn('<Center>',independent)
    def test_browser_probe_covers_resize_nested_and_independent_lifecycle(self):
        for assertion in (
            'Start SplitPanel respects configured maximum',
            'Start SplitPanel respects configured minimum',
            'End SplitPanel respects configured maximum',
            'End SplitPanel respects configured minimum',
            'Nested Floating stays inside its local host',
            'Independent DockName enters Floating mode from its own menu',
            'Nested child content is active again after parent remount',
        ):
            self.assertIn(assertion,PROBE)
if __name__=="__main__": unittest.main(verbosity=2)
