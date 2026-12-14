"""Static source contract for the Issue #490 production browser acceptance matrix."""

from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[2]
PROBE = ROOT / "scripts/quality/probe_v3_appbusyindicator.mjs"
RUNNER = ROOT / "scripts/quality/run_v3_appbusyindicator_acceptance.ps1"
WORKFLOW = ROOT / ".github/workflows/v3-compatibility-browsers.yml"
WASM_ROUTE = ROOT / "src/Bluent.UI.Demo.Interactive.Client/Pages/AppBusyIndicatorsWebAssemblyProbe.razor"
SERVER_ROUTE = ROOT / "src/Bluent.UI.Demo.SSR/Components/Pages/AppBusyIndicatorsServerProbe.razor"
PROGRESS_SCSS = ROOT / "src/Bluent.UI/Styles/Components/_progress-bar.scss"
PROGRESS_CSS = ROOT / "src/Bluent.UI/Styles/Components/components.css"
SHIPPED_PROGRESS_CSS = ROOT / "src/Bluent.UI/wwwroot/bluent.ui.components.min.css"


class AppBusyIndicatorBrowserAcceptanceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.probe = PROBE.read_text(encoding="utf-8")
        cls.runner = RUNNER.read_text(encoding="utf-8")
        cls.workflow = WORKFLOW.read_text(encoding="utf-8")
        cls.wasm_route = WASM_ROUTE.read_text(encoding="utf-8")
        cls.server_route = SERVER_ROUTE.read_text(encoding="utf-8")
        cls.progress_scss = PROGRESS_SCSS.read_text(encoding="utf-8")
        cls.progress_css = PROGRESS_CSS.read_text(encoding="utf-8")
        cls.shipped_progress_css = SHIPPED_PROGRESS_CSS.read_text(encoding="utf-8-sig")

    def test_matrix_is_exactly_chrome_edge_by_server_wasm_and_issue_scoped(self):
        job = self.workflow.split("  app-busy-indicator-490:\n", 1)[1]
        job = job.split("\n\n", 1)[0]
        self.assertIn("if: github.event_name == 'pull_request' && github.head_ref == 'v3/issue-490-appbusyindicator'", job)
        self.assertIn("browser: [Chrome, Edge]", job)
        self.assertIn("render_mode: [InteractiveServer, WebAssembly]", job)
        self.assertIn("if: always()", job)
        self.assertIn("appbusyindicator-490-${{ matrix.browser }}-${{ matrix.render_mode }}-${{ github.sha }}", job)

    def test_each_runtime_route_reuses_the_same_real_showcase(self):
        self.assertIn('@rendermode InteractiveServer', self.server_route)
        self.assertIn('@page "/compatibility/app-busy-indicators-server"', self.server_route)
        self.assertIn("<AppBusyIndicators />", self.server_route)
        self.assertIn('app-busy-indicator-server-ready', self.server_route)
        self.assertIn('@rendermode InteractiveWebAssembly', self.wasm_route)
        self.assertIn('@page "/compatibility/app-busy-indicators-wasm"', self.wasm_route)
        self.assertIn("<AppBusyIndicators />", self.wasm_route)
        self.assertIn('app-busy-indicator-wasm-ready', self.wasm_route)

    def test_probe_exercises_core_state_accessibility_and_layout_contracts(self):
        for fragment in (
            "Run one operation",
            "Run overlapping operations",
            "Run from background thread",
            "Load preview",
            "بارگذاری اطلاعات",
            "Refreshing application workspace",
            "aria-busy",
            "Accessibility.getFullAXTree",
            "tabIndex",
            "wrapperPointerEvents",
            "valueNow",
            "320px viewport has no horizontal document overflow",
            "existing Fluent theme tokens resolve distinct light and dark progress colors",
        ):
            with self.subTest(fragment=fragment):
                self.assertIn(fragment, self.probe)

    def test_probe_verifies_browser_emulated_motion_and_forced_colors_separately(self):
        self.assertIn('prefers-reduced-motion', self.probe)
        self.assertIn('progressbar-reduced-once', self.probe)
        self.assertIn('forced-colors', self.probe)
        self.assertIn('forcedColorAdjust', self.probe)
        self.assertIn('trackOutline', self.probe)
        self.assertIn("Browser.getVersion", self.probe)

    def test_indeterminate_progress_forced_colors_override_has_sufficient_specificity_in_shipped_css(self):
        forced_colors = self.progress_scss.split("@media (forced-colors: active)", 1)[1]
        self.assertIn("&.indeterminate > .progress > .bar", forced_colors)
        self.assertIn(".bui-progress-bar.indeterminate > .progress > .bar", self.progress_css)
        compact_shipped = "".join(self.shipped_progress_css.split())
        self.assertIn(".bui-progress-bar.indeterminate>.progress>.bar", compact_shipped)
        self.assertIn("background-color:Highlight", compact_shipped)
        self.assertIn("background-image:none", compact_shipped)

    def test_runner_uses_production_publish_and_unique_owned_browser_profile(self):
        self.assertIn("dotnet publish $project --configuration Release", self.runner)
        self.assertIn('$env:ASPNETCORE_ENVIRONMENT = "Production"', self.runner)
        self.assertIn("$profilePrefix =", self.runner)
        self.assertIn("Get-CimInstance Win32_Process", self.runner)
        self.assertIn("Contains($profilePrefix)", self.runner)
        self.assertIn("probe_v3_appbusyindicator.mjs", self.runner)
        self.assertNotIn("NATIVE_ZOOM", self.runner)


if __name__ == "__main__":
    unittest.main()
