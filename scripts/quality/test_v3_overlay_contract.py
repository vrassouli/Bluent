from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[2]


def read(relative: str) -> str:
    return (ROOT / relative).read_text(encoding="utf-8")


class OverlaySourceContractTests(unittest.TestCase):
    def test_authored_and_compiled_styles_use_theme_overlay_token(self):
        paths = [
            "src/Bluent.UI/Styles/Components/_overlay.scss",
            "src/Bluent.UI/Styles/Components/components.css",
            "src/Bluent.UI/wwwroot/bluent.ui.components.min.css",
        ]
        for path in paths:
            with self.subTest(path=path):
                content = read(path)
                self.assertIn("--colorBackgroundOverlay", content)
                self.assertNotRegex(content, r"background-color\s*:\s*rgba\(0\s*,\s*0\s*,\s*0\s*,\s*0?\.4\s*\)")

    def test_theme_token_is_defined_in_light_and_dark_palettes(self):
        light = read("src/Bluent.UI/Styles/Themes/theme/light/brand-palette.scss")
        dark = read("src/Bluent.UI/Styles/Themes/theme/dark/brand-palette.scss")
        self.assertIn("--colorBackgroundOverlay", light)
        self.assertIn("--colorBackgroundOverlay", dark)

    def test_overlay_remains_fixed_full_viewport_and_reduced_motion_safe(self):
        source = read("src/Bluent.UI/Styles/Components/_overlay.scss")
        self.assertRegex(source, r"position\s*:\s*fixed")
        self.assertRegex(source, r"inset\s*:\s*0px")
        self.assertIn("var(--zIndexOverlay)", source)
        self.assertIn("var(--durationGentle)", source)
        self.assertIn("var(--curveEasyEase)", source)
        self.assertIn("@media (prefers-reduced-motion: reduce)", source)
        self.assertIn("animation-duration: 0s", source)
        self.assertIn("animation-delay: 0s", source)

    def test_click_handler_remains_on_generic_root_and_child_content_is_nested(self):
        source = read("src/Bluent.UI/Components/OverlayComponent/Overlay.razor")
        self.assertRegex(source, r"<div[\s\S]*?@onclick=OnClick[\s\S]*?>\s*@ChildContent\s*</div>")
        self.assertNotIn("stopPropagation", source)
        self.assertNotRegex(source, r"\b(role|tabindex|aria-modal)\s*=")

    def test_demo_shows_consumer_owned_stop_propagation_and_dialog_composition(self):
        demo = read("src/Bluent.UI.Demo.Pages/Pages/Components/Overlays.razor")
        self.assertIn('@onclick:stopPropagation="true"', demo)
        self.assertIn('OnClick="CloseOverlay"', demo)
        self.assertIn("DialogService.ShowAsync", demo)
        self.assertIn('AccessibleName = "Overlay demonstration dialog"', demo)
        self.assertIn("sibling backdrop composition", demo)
        project = read("src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj")
        self.assertIn('Pages\\Components\\Overlays.razor', project)
        nav = read("src/Bluent.UI.Demo.Pages/Layout/Side.razor")
        self.assertIn('Href="components/overlays"', nav)

    def test_demo_opts_into_named_accessible_dialog_and_explicit_focus_return(self):
        demo = read("src/Bluent.UI.Demo.Pages/Pages/Components/Overlays.razor")
        for member in (
            'AccessibleName = "Overlay demonstration dialog"',
            'AccessibleDescription = "This modal dialog owns the sibling Overlay. Press Escape to close it."',
            'CloseButtonLabel = "Close dialog"',
            'ReturnFocusTargetId = "overlay-dialog-launcher"',
            'EnableModalKeyboard = true',
        ):
            with self.subTest(member=member):
                self.assertIn(member, demo)
        self.assertNotIn("ShowMessageBoxAsync", demo)


if __name__ == "__main__":
    unittest.main(verbosity=2)
