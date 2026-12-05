from __future__ import annotations
import shutil
import tempfile
import unittest
from pathlib import Path
from check_v3_buttongroup_contract import ButtonGroupContractError, check_buttongroup_contract
ROOT = Path(__file__).resolve().parents[2]
FILES = (
 "src/Bluent.UI/Components/ButtonGroupComponent/ButtonGroup.razor",
 "src/Bluent.UI/Components/ButtonGroupComponent/ButtonGroup.razor.cs",
 "src/Bluent.UI/Styles/Components/_button-group.scss",
 "src/Bluent.UI/Styles/Components/_button.scss",
 "src/Bluent.UI/Styles/Components/components.scss",
 "src/Bluent.UI/Styles/Components/components.css",
 "src/Bluent.UI/wwwroot/bluent.ui.components.min.css",
 "src/Bluent.UI/Components/ButtonComponent/Button.razor",
 "src/Bluent.UI/Components/PopoverComponent/Popover.razor",
 "src/Bluent.UI.Demo.Pages/Pages/Components/ButtonGroups.razor",
 "src/Bluent.UI.Demo.Pages/Pages/Components/NavLists.razor",
 "src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj",
 "tests/RegexSampleGeneratorTest/ButtonGroupRenderSemanticsTests.cs",
 "docs/v3/components/button-group.md",
 "docs/v3/design/BUTTONGROUP-DESIGN-AND-API-CONTRACT.md",
 "docs/v3/design/MIGRATION-IMPACT-LEDGER.md",
 ".agents/skills/bluent-v3-buttongroup/SKILL.md",
 ".agents/skills/bluent-v3/COMPONENT-ROUTER.md",
 "docs/v3/skills/README.md", "docs/v3/README.md", "CHANGELOG.md",
 ".bluent/PROJECT.md", ".bluent/sprints/sprint-04.md",
)
class ButtonGroupContractTests(unittest.TestCase):
 def setUp(self):
  self.temp=tempfile.TemporaryDirectory(prefix="bluent-buttongroup-contract-")
  self.root=Path(self.temp.name)
  for rel in FILES:
   src=ROOT/rel; dst=self.root/rel; dst.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(src,dst)
 def tearDown(self): self.temp.cleanup()
 def mutate(self,rel,old,new):
  p=self.root/rel; text=p.read_text(encoding="utf-8-sig"); self.assertIn(old,text,f"mutation anchor missing: {rel}: {old}"); p.write_text(text.replace(old,new),encoding="utf-8")
 def test_complete_contract_passes(self): check_buttongroup_contract(self.root)
 def test_missing_browser_matrix_evidence_fails(self):
  self.mutate("docs/v3/components/button-group.md", "96/96 assertions", "0/96 assertions")
  with self.assertRaises(ButtonGroupContractError): check_buttongroup_contract(self.root)
 def test_missing_default_group_role_fails(self):
  self.mutate("src/Bluent.UI/Components/ButtonGroupComponent/ButtonGroup.razor",'role="group" ',"")
  with self.assertRaises(ButtonGroupContractError): check_buttongroup_contract(self.root)
 def test_missing_attribute_splat_fails(self):
  self.mutate("src/Bluent.UI/Components/ButtonGroupComponent/ButtonGroup.razor",'@attributes="AdditionalAttributes" ',"")
  with self.assertRaises(ButtonGroupContractError): check_buttongroup_contract(self.root)
 def test_group_owned_public_parameter_fails(self):
  self.mutate("src/Bluent.UI/Components/ButtonGroupComponent/ButtonGroup.razor.cs","    public RenderFragment? ChildContent { get; set; }","    public RenderFragment? ChildContent { get; set; }\n\n    [Parameter]\n    public bool Disabled { get; set; }")
  with self.assertRaises(ButtonGroupContractError): check_buttongroup_contract(self.root)
 def test_logical_seam_regression_fails(self):
  self.mutate("src/Bluent.UI/Styles/Components/_button-group.scss","border-inline-start-color: transparent","border-left-color: transparent")
  with self.assertRaises(ButtonGroupContractError): check_buttongroup_contract(self.root)
 def test_descendant_selector_hijack_fails(self):
  p=self.root/"src/Bluent.UI/Styles/Components/_button-group.scss"; p.write_text(p.read_text()+"\n.bui-button-group .bui-button { border: 0; }\n")
  with self.assertRaises(ButtonGroupContractError): check_buttongroup_contract(self.root)
 def test_missing_shipped_css_fails(self):
  self.mutate("src/Bluent.UI/wwwroot/bluent.ui.components.min.css",".bui-button-group",".bui-button-cluster")
  with self.assertRaises(ButtonGroupContractError): check_buttongroup_contract(self.root)
 def test_missing_button_focus_ownership_fails(self):
  self.mutate("src/Bluent.UI/Styles/Components/_button.scss",".bui-button-group > .bui-button:focus-visible",".bui-button-group > .bui-button:focus")
  with self.assertRaises(ButtonGroupContractError): check_buttongroup_contract(self.root)
 def test_split_button_composition_loss_fails(self):
  self.mutate("src/Bluent.UI/Components/ButtonComponent/Button.razor","<ButtonGroup>","<div>")
  with self.assertRaises(ButtonGroupContractError): check_buttongroup_contract(self.root)
 def test_rtl_demo_loss_fails(self):
  self.mutate("src/Bluent.UI.Demo.Pages/Pages/Components/ButtonGroups.razor",'dir="rtl"','dir="ltr"')
  with self.assertRaises(ButtonGroupContractError): check_buttongroup_contract(self.root)
 def test_skill_routing_loss_fails(self):
  self.mutate("docs/v3/skills/README.md","../../.agents/skills/bluent-v3-buttongroup/SKILL.md","../../.agents/skills/bluent-v3-buttoncluster/SKILL.md")
  with self.assertRaises(ButtonGroupContractError): check_buttongroup_contract(self.root)
if __name__=="__main__": unittest.main()