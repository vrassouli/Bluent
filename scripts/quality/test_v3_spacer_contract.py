from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[2]


class SpacerContractTests(unittest.TestCase):
    def test_component_remains_an_empty_flex_fill_div(self):
        source = (ROOT / "src/Bluent.UI/Components/SpacerComponent/Spacer.razor").read_text(encoding="utf-8-sig")
        self.assertIn('<div @attributes=AdditionalAttributes id="@Id" class="@GetComponentClass()" style="@Style">', source)
        self.assertIn('yield return "flex-fill";', source)
        self.assertIn('</div>', source)
        self.assertNotIn('@ChildContent', source)
        self.assertNotIn('[Parameter]', source)
        self.assertNotIn('IJSRuntime', source)

    def test_showcase_covers_supported_parent_layout_and_explicit_exclusions(self):
        demo = (ROOT / "src/Bluent.UI.Demo.Pages/Pages/Components/Spacers.razor").read_text()
        for marker in ("/components/spacers", "spacer-toolbar", "spacer-vertical", "spacer-multiple-first", "spacer-multiple-second", "spacer-custom", "spacer-rtl", "flex-fill", "focus behavior"):
            self.assertIn(marker, demo)
        self.assertIn('<Spacer Id="spacer-custom" Class="border-top"', demo)

    def test_navigation_and_project_include_the_showcase(self):
        side = (ROOT / "src/Bluent.UI.Demo.Pages/Layout/Side.razor").read_text()
        pages_project = (ROOT / "src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj").read_text()
        host_project = (ROOT / "src/Bluent.UI.Demo/Bluent.UI.Demo.csproj").read_text()
        self.assertIn('Href="components/spacers"', side)
        self.assertIn('Pages\\Components\\Spacers.razor', pages_project)
        self.assertIn('Pages\\Components\\Spacers.razor', host_project)
        server_probe = (ROOT / "src/Bluent.UI.Demo.SSR/Components/Pages/SpacersServerProbe.razor").read_text()
        self.assertIn('@page "/compatibility/spacers-server"', server_probe)
        self.assertIn("@rendermode InteractiveServer", server_probe)
        self.assertIn("<Spacers />", server_probe)
        self.assertIn("role=\"status\"", server_probe)

    def test_versioned_docs_skill_and_migration_exist(self):
        for path in (
            "docs/v3/components/spacer.md",
            ".agents/skills/bluent-v3-spacer/SKILL.md",
            "docs/v3/design/MIGRATION-IMPACT-LEDGER.md",
        ):
            self.assertTrue((ROOT / path).is_file(), path)
        docs = (ROOT / "docs/v3/components/spacer.md").read_text()
        self.assertIn("frame `165:2`", docs)
        self.assertIn("not independent third-party/human sign-off", docs)


if __name__ == "__main__":
    unittest.main()
