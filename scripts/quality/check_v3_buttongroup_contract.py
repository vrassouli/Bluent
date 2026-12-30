"""Fail-closed source, semantics, CSS, demo and docs contract for ButtonGroup #451."""
from __future__ import annotations
import re
import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
class ButtonGroupContractError(ValueError):
    pass
def need(value: bool, message: str) -> None:
    if not value:
        raise ButtonGroupContractError(message)
def check_buttongroup_contract(root: Path = ROOT) -> None:
    def read(relative: str) -> str:
        path = root / relative
        need(path.is_file(), f"required file missing: {relative}")
        return path.read_text(encoding="utf-8-sig")
    group = read("src/Bluent.UI/Components/ButtonGroupComponent/ButtonGroup.razor")
    code = read("src/Bluent.UI/Components/ButtonGroupComponent/ButtonGroup.razor.cs")
    group_css = read("src/Bluent.UI/Styles/Components/_button-group.scss")
    button_css = read("src/Bluent.UI/Styles/Components/_button.scss")
    scss_entry = read("src/Bluent.UI/Styles/Components/components.scss")
    compiled_css = read("src/Bluent.UI/Styles/Components/components.css")
    shipped_css = read("src/Bluent.UI/wwwroot/bluent.ui.components.min.css")
    button_source = read("src/Bluent.UI/Components/ButtonComponent/Button.razor")
    popover_source = read("src/Bluent.UI/Components/PopoverComponent/Popover.razor")
    demo = read("src/Bluent.UI.Demo.Pages/Pages/Components/ButtonGroups.razor")
    nav = read("src/Bluent.UI.Demo.Pages/Pages/Components/NavLists.razor")
    project = read("src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj")
    tests = read("tests/RegexSampleGeneratorTest/ButtonGroupRenderSemanticsTests.cs")
    reference = read("docs/v3/components/button-group.md")
    design = read("docs/v3/design/BUTTONGROUP-DESIGN-AND-API-CONTRACT.md")
    migration = read("docs/v3/design/MIGRATION-IMPACT-LEDGER.md")
    skill = read(".agents/skills/bluent-v3-buttongroup/SKILL.md")
    router = read(".agents/skills/bluent-v3/COMPONENT-ROUTER.md")
    skill_index = read("docs/v3/skills/README.md")
    docs_index = read("docs/v3/README.md")
    changelog = read("CHANGELOG.md")
    project_log = read(".bluent/PROJECT.md")
    sprint = read(".bluent/sprints/sprint-04.md")
    for token in ('role="group"', '@attributes="AdditionalAttributes"', 'id="@Id"',
                  'class="@GetComponentClass()"', 'style="@Style"', '@ChildContent'):
        need(token in group, f"ButtonGroup root contract missing: {token}")
    parameters = re.findall(r"\[Parameter(?:\([^]]*\))?\]\s*public\s+[^;{]+?\s+(\w+)\s*\{", code)
    need(parameters == ["ChildContent"], f"ButtonGroup must expose only ChildContent directly; found {parameters}")
    for token in ("public RenderFragment? ChildContent", "GetClasses()", 'yield return "bui-button-group"'):
        need(token in code, f"ButtonGroup CLR source contract missing: {token}")
    for forbidden in ("tabindex=", "aria-pressed", "OnClick", "Orientation", "Appearance", "ButtonSize"):
        need(forbidden not in group + code, f"ButtonGroup must not own child behavior or add parameter: {forbidden}")
    for token in (".bui-button-group", "display: inline-flex", "> .bui-button:first-child:not(:only-child)",
                  "> .bui-button:last-child:not(:only-child)", "> .bui-button:not(:first-child):not(:last-child)",
                  "> .bui-button + .bui-button", "border-inline-start-color: transparent",
                  "border-start-end-radius: 0", "border-end-end-radius: 0", "border-start-start-radius: 0",
                  "border-end-start-radius: 0", ".subtle", ".transparent", "var(--colorNeutralStroke1)"):
        need(token in group_css, f"ButtonGroup logical edge/appearance CSS missing: {token}")
    need(".bui-button-group .bui-button" not in group_css, "group CSS must not restyle nested arbitrary descendant Buttons")
    need("--bui-v3-" not in group_css, "unapproved #418 token aliases are forbidden")
    need('@import "_button-group.scss";' in scss_entry, "ButtonGroup Sass import missing")
    for label, css in (("compiled", compiled_css), ("shipped", shipped_css)):
        need(".bui-button-group" in css and "border-inline-start-color" in css,
             f"{label} CSS is missing the ButtonGroup logical seam")
    for token in ("&:focus-visible", "outline-offset: 2px", "Highlight",
                  ".bui-button-group > .bui-button:focus-visible", "outline-offset: -3px"):
        need(token in button_css, f"child Button focus contract missing: {token}")
    need("<ButtonGroup>" in button_source, "existing split Button must continue to compose through ButtonGroup")
    need("Popover" in button_source and "Trigger" in popover_source,
         "split menu remains owned by Button/Popover, not ButtonGroup")
    for token in ('@page "/components/button-groups"', 'aria-label="Editing actions"', "@LastAction",
                  "Toggled=", "ToggledChanged=", "Dropdown", "MenuItem", "disabled", 'dir="rtl"', 'role="region"', 'overflow-x: auto', 'tabindex="0"',
                  'role="status"', "Enum.GetValues<ButtonAppearance>()"):
        need(token in demo, f"interactive ButtonGroup demo scenario missing: {token}")
    need('Href="components/button-groups"' in nav, "ButtonGroup demo navigation entry missing")
    need('AdditionalFiles Include="Pages\\Components\\ButtonGroups.razor"' in project,
         "ButtonGroup demo source catalog/compile contract missing")
    for token in ("RendersNamedGroupAndPassesThroughNativeAttributes",
                  "PreservesInheritedClassAndStyleOnTheGroupRoot", "KeepsChildOrderAndDoesNotCreateCompositeKeyboardState"):
        need(token in tests, f"ButtonGroup renderer regression missing: {token}")
    for token in ("#451", "ChildContent", 'role="group"', "RadioGroup", "Toolbar",
                  "b64f6665-c9ab-80b5-8008-c4ac99d9d000", "2b13faca-63ae-8040-8009-0b5e18145d69",
                  "3/3", "96/96 assertions", "DESIGN DRAFT", "not released"):
        need(token.lower() in reference.lower(), f"canonical ButtonGroup record missing: {token}")
    for token in ("#451", 'role="group"', "aria-labelledby", "no roving focus", "shared inline border seam",
                  "2b13faca-63ae-8040-8009-0b5e05e01357", "2b13faca-63ae-8040-8009-0b5e0a528584",
                  "2b13faca-63ae-8040-8009-0b5e18145d69"):
        need(token.lower() in design.lower(), f"ButtonGroup design/API contract missing: {token}")
    need("## M37" in migration and "ButtonGroup" in migration and "#451" in migration,
         "ButtonGroup migration impact M37 missing")
    for text, name in ((skill, "task Skill"), (router, "component router"), (skill_index, "Skill index"),
                       (docs_index, "v3 docs index"), (changelog, "unreleased changelog"),
                       (project_log, "project handoff"), (sprint, "sprint addendum")):
        need("#451" in text and "ButtonGroup" in text, f"{name} is missing ButtonGroup #451 routing")
    need("bluent-v3-buttongroup/SKILL.md" in router, "component router does not link ButtonGroup Skill")
    need("bluent-v3-buttongroup/SKILL.md" in skill_index, "Skill index does not link the ButtonGroup handoff")
    need("button-group.md" in docs_index and "BUTTONGROUP-DESIGN-AND-API-CONTRACT.md" in docs_index,
         "canonical v3 docs index does not link ButtonGroup")
    need("#451" in changelog and "/components/button-groups" in changelog, "unreleased ButtonGroup changelog entry missing")
def main() -> int:
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=ROOT)
    args = parser.parse_args()
    check_buttongroup_contract(args.root)
    print("PASS #451 ButtonGroup source/API, logical CSS, split composition, demo and documentation contract")
    return 0
if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except ButtonGroupContractError as error:
        print(f"FAIL #451 ButtonGroup contract: {error}", file=sys.stderr)
        raise SystemExit(1)