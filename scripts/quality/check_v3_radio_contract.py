#!/usr/bin/env python3
"""Fail-closed source/style/demo contract for Radio option issue #519."""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]

def read(relative):
    path = ROOT / relative
    if not path.is_file():
        raise SystemExit(f"required Radio asset missing: {relative}")
    return path.read_text(encoding="utf-8-sig")

markup = read("src/Bluent.UI/Components/RadioGroupComponent/Radio.razor")
logic = read("src/Bluent.UI/Components/RadioGroupComponent/Radio.razor.cs")
scss = read("src/Bluent.UI/Styles/Components/_radio.scss")
test = read("tests/RegexSampleGeneratorTest/RadioRenderSemanticsTests.cs")
demo = read("src/Bluent.UI.Demo.Pages/Pages/Components/Radios.razor")
doc = read("docs/v3/components/radio.md")
design = read("docs/v3/design/RADIO-DESIGN-AND-API-CONTRACT.md")
skill = read(".agents/skills/bluent-v3-radio/SKILL.md")

for token in ("@inherits BluentUiComponentBase", '<input @attributes="GetInputAdditionalAttributes()"', 'type="radio"', 'name="@RadioGroup.RadioGroupName"', 'value="@GetInputValue()"', 'checked="@IsChecked"', 'id="@Id"', '<label class="indicator" for="@Id" aria-hidden="true">', '<label class="option-label" for="@Id">'):
    if token not in markup:
        raise SystemExit(f"Radio native rendering contract missing: {token}")
for token in ("[Parameter, EditorRequired] public TValue Value", "[Parameter] public string? Label", "Convert.ToString(Value, CultureInfo.InvariantCulture)", "RadioGroup.OnValueChanged += OnValueChanged", "RadioGroup.OnValueChanged -= OnValueChanged", 'attribute.Key.Equals("tabindex", StringComparison.OrdinalIgnoreCase)', 'attributes["aria-invalid"] = "true"'):
    if token not in logic:
        raise SystemExit(f"Radio option source contract missing: {token}")
for token in ("&:hover > input:not(:disabled) + .indicator", "&:active > input:not(:disabled) + .indicator", "> input:disabled + .indicator", "min-block-size: 24px", "inline-size: 24px", "block-size: 24px", "inline-size: 16px", "block-size: 16px", "&:focus-visible", "@media (forced-colors: active)", "border-color: Highlight", "border-color: GrayText"):
    if token not in scss:
        raise SystemExit(f"Radio visual/state contract missing: {token}")
if "&:hover:not(:disabled)" in scss or "&:active:not(:disabled)" in scss:
    raise SystemExit("pointer feedback must be owned by the full option wrapper")
for token in ("RadioAppliesInheritedWrapperStylingAndPreservesNativeInputAttributes", "RadioSerializesTypedValuesWithInvariantCulture", "RadioExposesOnlyTypedOptionParametersAndInheritsCommonBluentCapabilities"):
    if token not in test:
        raise SystemExit(f"Radio renderer/API regression missing: {token}")
for token in ("radio-option-surface", 'Tooltip="Receive notifications in the application"', 'Class="radio-option-demo-highlight"', 'data-radio-kind="email"', "selected but disabled"):
    if token not in demo:
        raise SystemExit(f"Radio option showcase coverage missing: {token}")
for token in ("24px native input/hit target", "16px visual indicator", "TooltipAppearance", "RadioGroup<TValue>", "reduced-motion"):
    if token not in doc:
        raise SystemExit(f"Radio canonical documentation coverage missing: {token}")
for board_id in ("9496bca2-43d8-8054-8009-1aaa63bfd4fa", "9496bca2-43d8-8054-8009-1aaad6508926", "9496bca2-43d8-8054-8009-1aaaf4d35bba"):
    if board_id not in design or board_id not in skill:
        raise SystemExit(f"Radio design provenance not linked: {board_id}")
print("Radio #519 source/style/API/demo/design contract: PASS")
