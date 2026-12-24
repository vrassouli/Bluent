from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[2]


class StackContractTests(unittest.TestCase):
    def test_component_preserves_existing_api_and_adds_axis_gaps(self):
        source = (ROOT / "src/Bluent.UI/Components/StackComponent/Stack.razor.cs").read_text(encoding="utf-8")
        for member in ("ChildContent", "Orientation", "HorizontalAlignment", "VerticalAlignment",
                       "Fill", "Wrap", "Reverse", "Overflow", "HorizontalGap", "VerticalGap"):
            self.assertIn(member, source)
        self.assertIn('yield return ("column-gap", HorizontalGap.Trim());', source)
        self.assertIn('yield return ("row-gap", VerticalGap.Trim());', source)
        self.assertIn('if (!string.IsNullOrWhiteSpace(HorizontalGap))', source)
        self.assertIn('if (!string.IsNullOrWhiteSpace(VerticalGap))', source)

    def test_root_uses_merged_style_and_generic_semantics(self):
        razor = (ROOT / "src/Bluent.UI/Components/StackComponent/Stack.razor").read_text(encoding="utf-8")
        self.assertIn('class="@GetComponentClass()" style="@GetComponentStyle()"', razor)
        self.assertIn('@attributes="GetRootAttributes()"', razor)
        self.assertNotIn('role=', razor)
        self.assertNotIn('tabindex=', razor)
        css = (ROOT / "src/Bluent.UI/Styles/Components/_stack.scss").read_text(encoding="utf-8")
        self.assertIn('display: flex;', css)
        self.assertIn('min-width: 0;', css)

    def test_demo_covers_every_parameter_and_noninteractive_exclusions(self):
        demo = (ROOT / "src/Bluent.UI.Demo.Pages/Pages/Components/Stacks.razor").read_text(encoding="utf-8")
        for marker in ("/components/stacks", "Orientation=", "HorizontalAlignment=", "VerticalAlignment=",
                       "HorizontalGap=", "VerticalGap=", "Overflow=", "Reverse=", "Wrap=", "Fill=",
                       "RTL and explicit reversal", "Keyboard and accessibility", "Tooltip=",
                       "Overflow auto", "Overflow hidden", "Class-driven compatibility",
                       "stack-playground-root", "stack-horizontal-gap-root", "stack-vertical-gap-root",
                       "stack-class-gap-root", "stack-wrap-root", "stack-overflow-auto-root",
                       "stack-overflow-hidden-root", "stack-rtl-root", "stack-reverse-root", "stack-keyboard-root"):
            self.assertIn(marker, demo)

    def test_interactive_server_fixture_uses_the_shared_showcase(self):
        probe = (ROOT / "src/Bluent.UI.Demo.SSR/Components/Pages/StacksServerProbe.razor").read_text(encoding="utf-8")
        self.assertIn('@page "/compatibility/stacks-server"', probe)
        self.assertIn('@rendermode InteractiveServer', probe)
        self.assertIn("<Stacks />", probe)
        self.assertIn('data-testid="stack-server-ready"', probe)

    def test_webassembly_fixture_exercises_the_stack_component(self):
        probe = (ROOT / "src/Bluent.UI.Demo.Interactive.Client/Pages/StacksWebAssemblyProbe.razor").read_text(encoding="utf-8")
        self.assertIn('@page "/compatibility/stacks-wasm"', probe)
        self.assertIn('@rendermode InteractiveWebAssembly', probe)
        self.assertIn("<Stack Orientation=", probe)
        self.assertIn('data-testid="stack-wasm-root"', probe)
        self.assertIn('data-testid="stack-wasm-ready"', probe)

    def test_versioned_docs_skill_and_migration_links_exist(self):
        paths = (
            "docs/v3/components/stack.md",
            "docs/v3/design/STACK-DESIGN-AND-API-CONTRACT.md",
            ".agents/skills/bluent-v3-stack/SKILL.md",
            "docs/v3/design/MIGRATION-IMPACT-LEDGER.md",
        )
        for path in paths:
            self.assertTrue((ROOT / path).is_file(), path)
        docs = (ROOT / "docs/v3/components/stack.md").read_text(encoding="utf-8")
        self.assertIn("HorizontalGap", docs)
        self.assertIn("VerticalGap", docs)
        self.assertIn("TooltipContent", docs)
        self.assertIn("delegated task-level design/technical review", docs)
        self.assertIn("DESIGN APPROVED · AI REVIEW", docs)


if __name__ == "__main__":
    unittest.main()
