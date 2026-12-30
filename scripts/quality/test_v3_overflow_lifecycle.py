from __future__ import annotations

import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OVERFLOW_TS = (ROOT / "src/Bluent.UI.Scripts/src/Overflow/Overflow.ts").read_text(encoding="utf-8-sig")
OVERFLOW_INTEROP = (ROOT / "src/Bluent.UI/Interops/OverflowInterop.cs").read_text(encoding="utf-8-sig")


class OverflowLifecycleContractTests(unittest.TestCase):
    def test_resize_observer_is_retained_and_disconnected(self):
        self.assertIn("private _resizeObserver: ResizeObserver | null = null", OVERFLOW_TS)
        self.assertIn("this._resizeObserver = new ResizeObserver(() => this.onSizeChanged())", OVERFLOW_TS)
        self.assertIn("this._resizeObserver.observe(this._element)", OVERFLOW_TS)
        dispose = OVERFLOW_TS.split("public dispose(): void {", 1)[1].split("private getOverflowButtonDimension", 1)[0]
        self.assertIn("this._resizeObserver?.disconnect()", dispose)
        self.assertIn("this._resizeObserver = null", dispose)

    def test_mutation_observer_is_guarded_and_disconnected(self):
        self.assertIn("private _mutationObserver: MutationObserver | null = null", OVERFLOW_TS)
        self.assertIn("this._mutationObserver = new MutationObserver(() => this.onSurfaceContentChanged())", OVERFLOW_TS)
        self.assertIn("this._mutationObserver?.disconnect()", OVERFLOW_TS)
        self.assertIn("if (this._disposed || !this._mutationObserver || !this._overflowSurface)", OVERFLOW_TS)
        self.assertIn("this._mutationObserver.observe(this._overflowSurface", OVERFLOW_TS)

    def test_dispose_is_idempotent_and_callbacks_stop_after_disposal(self):
        self.assertIn("if (this._disposed)\n            return;", OVERFLOW_TS)
        self.assertIn("if (this._disposed || !this._element)", OVERFLOW_TS)
        self.assertIn("if (!this._disposed)\n            this.checkOverflow();", OVERFLOW_TS)
        self.assertIn("this._element = null", OVERFLOW_TS)
        self.assertIn("this._overflowSurface = null", OVERFLOW_TS)

    def test_initialization_and_observation_tolerate_missing_dom_surface(self):
        self.assertIn("if (!this._element)\n            return;", OVERFLOW_TS)
        self.assertIn("if (!overflowButton)\n            return;", OVERFLOW_TS)
        self.assertIn("if (this._overflowSurface)\n            this._mutationObserver", OVERFLOW_TS)

    def test_dotnet_disposes_js_instance_before_releasing_its_proxy(self):
        cleanup = OVERFLOW_INTEROP.index('await _overflowReference.InvokeVoidAsync("dispose")')
        proxy_release = OVERFLOW_INTEROP.index('await _overflowReference.DisposeAsync()')
        module_release = OVERFLOW_INTEROP.index('await _module.DisposeAsync()')
        self.assertLess(cleanup, proxy_release)
        self.assertLess(proxy_release, module_release)


if __name__ == "__main__":
    unittest.main()
