"""#420 defensive integration contract for #418 optional ARIA disclosure.

The #418 opt-in behavior is integrated privately into this task branch while
keeping the #420 public PopoverSettings API unchanged. These tests pin the
optional, author-preserving ARIA contract and its owner-scoped Escape handling.
"""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "src/Bluent.UI.Scripts/src/Popover/Popover.ts"
SETTINGS = ROOT / "src/Bluent.UI.Scripts/src/Popover/PopoverSettings.ts"


class FoundationInteropCompatibility(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.ts = SRC.read_text(encoding="utf-8-sig")
        cls.settings = SETTINGS.read_text(encoding="utf-8-sig")

    @staticmethod
    def validate_opt_in_settings_contract(settings: str):
        """Both valid lifecycle phases: absent before #418, OPTIONAL after."""
        import re
        occurrences = re.findall(r"\baccessibleTriggerState\b", settings)
        if not occurrences:
            return "not-yet-integrated"
        if len(occurrences) != 1 or not re.search(
            r"(?m)(?:^|[;{])\s*accessibleTriggerState\?:\s*boolean\s*;", settings
        ):
            raise AssertionError(
                "Merged #418 accessibleTriggerState must occur once as an "
                "optional boolean, never a mandatory or differently typed API"
            )
        return "foundation-integrated"

    def test_opt_in_guard_supports_both_foundation_integration_phases(self):
        self.assertIn("private isOptInDisclosure(settings: PopoverSettings): boolean", self.ts)
        self.assertIn("as PopoverSettings & { accessibleTriggerState?: boolean }", self.ts)
        self.assertIn(".accessibleTriggerState === true", self.ts)
        self.assertIn(
            self.validate_opt_in_settings_contract(self.settings),
            ("not-yet-integrated", "foundation-integrated")
        )

    def test_optional_settings_gate_rejects_mandatory_or_mistyped_contract(self):
        for invalid in (
            "accessibleTriggerState: boolean;",
            "accessibleTriggerState?: string;",
            "accessibleTriggerState?: boolean;\naccessibleTriggerState?: boolean;",
        ):
            with self.assertRaises(AssertionError):
                self.validate_opt_in_settings_contract(invalid)
        self.assertEqual(
            self.validate_opt_in_settings_contract(
                "export type PopoverSettings={accessibleTriggerState?: boolean;};"
            ),
            "foundation-integrated",
        )
        self.assertEqual(
            self.validate_opt_in_settings_contract(
                "export type PopoverSettings={triggerId: string;};"
            ),
            "not-yet-integrated",
        )

    def test_positioning_applies_offset_before_flip_and_both_axis_collision_shift(self):
        start = self.ts.index("const middleware: Middleware[] = [")
        end = self.ts.index("        ];", start) + len("        ];")
        middleware = self.ts[start:end]
        self.assertLess(middleware.index("offset(settings.offset)"), middleware.index("flip({ padding: settings.padding })"))
        self.assertLess(middleware.index("flip({ padding: settings.padding })"), middleware.index("shift({ padding: settings.padding, crossAxis: true })"))

    def test_explicit_opt_in_preserves_collapsed_surface_idref_and_rebind_state(self):
        self.assertIn("persistentControls = this.isOptInDisclosure(settings)", self.ts)
        self.assertIn("if (controls && persistentControls)", self.ts)
        self.assertIn("if (visible || entry.persistentControls)", self.ts)
        self.assertIn("private readonly _closingSurfaces = new Set<string>()", self.ts)
        self.assertIn("const initiallyVisible = this._openSurfaces.some(open => open.triggerId === settings.triggerId) ||", self.ts)
        self.assertIn("this.getSurface(settings)?.classList.contains('show') === true &&", self.ts)
        self.assertIn("!this._closingSurfaces.has(settings.triggerId)", self.ts)
        self.assertIn("this._closingSurfaces.add(settings.triggerId)", self.ts)
        self.assertIn("this._closingSurfaces.delete(settings.triggerId)", self.ts)
        self.assertIn("trigger.setAttribute('aria-expanded', initiallyVisible ? 'true' : 'false')", self.ts)
        self.assertIn("if (entry.controls)", self.ts)
        self.assertIn("trigger.removeAttribute('aria-controls')", self.ts)
        self.assertIn("settings: PopoverSettings;", self.ts)
        self.assertIn("trigger: Element;", self.ts)
        self.assertIn("expanded: boolean;", self.ts)
        self.assertIn("controls: boolean;", self.ts)
        self.assertIn("persistentControls: boolean;", self.ts)

    def test_managed_disclosure_reconciles_blazor_server_trigger_replacement(self):
        self.assertIn("private _managedTriggerAriaObserver: MutationObserver | null = null", self.ts)
        self.assertIn("private syncManagedTriggerAriaObserver(): void", self.ts)
        self.assertIn("private reconcileManagedTriggerAria(): void", self.ts)
        self.assertIn("private isManagedTriggerMutation(mutation: MutationRecord): boolean", self.ts)
        self.assertIn("private mutationNodesContain(nodes: NodeList, target: Element | null): boolean", self.ts)
        self.assertIn("mutations.some(mutation => this.isManagedTriggerMutation(mutation))", self.ts)
        self.assertIn("target === entry.trigger || target.id === entry.settings.triggerId", self.ts)
        self.assertIn("entry.settings.isContextMenu === true && entry.trigger.contains(target)", self.ts)
        self.assertIn("entry.settings.isContextMenu === true && entry.trigger.contains(mutation.target as Node)", self.ts)
        self.assertIn("private readonly _contextMenuTargetDisclosureOwnership = new WeakMap<HTMLElement, boolean>()", self.ts)
        self.assertIn("isBluentManaged ||", self.ts)
        self.assertIn("!target.hasAttribute('aria-haspopup') && !target.hasAttribute('aria-expanded') && !target.hasAttribute('aria-controls')", self.ts)
        self.assertIn("this.mutationNodesContain(mutation.removedNodes, entry.trigger as Element)", self.ts)
        self.assertIn("attributeFilter: ['aria-expanded', 'aria-haspopup', 'aria-controls']", self.ts)
        self.assertIn("childList: true", self.ts)
        self.assertIn("const isOpen = this._openSurfaces.some(open => open.triggerId === triggerId)", self.ts)
        self.assertIn("!this._closingSurfaces.has(triggerId)", self.ts)
        self.assertIn("this._managedTriggerAria.set(settings.triggerId, { settings, trigger, expanded, controls, persistentControls })", self.ts)
        self.assertIn("this.syncManagedTriggerAriaObserver()", self.ts)
        self.assertIn("this._managedTriggerAriaObserver?.disconnect()", self.ts)
        self.assertIn("this._managedTriggerAria.delete(triggerId)", self.ts)
        self.assertIn("this._managedTriggerAriaObserver = null", self.ts)

    def test_non_opted_click_and_author_owned_aria_remain_separate(self):
        self.assertIn("!this.isOptInDisclosure(settings) && !settings.triggerEvents?.includes('click')", self.ts)
        self.assertIn("!trigger.hasAttribute('aria-expanded')", self.ts)
        self.assertIn("!trigger.hasAttribute('aria-controls')", self.ts)
        self.assertIn("if (managed.expanded", self.ts)
        self.assertIn("if (managed.controls", self.ts)

    def test_menu_surface_focus_handoff_preserves_external_focus_and_newer_surface(self):
        # Semantic MenuList surfaces participate in the shared menu dispatcher,
        # independent of whether their consumer uses Menu or a generic Popover.
        # Focus may move only from that opener/surface (or a lost document focus),
        # and an old asynchronous hide acknowledgement cannot steal focus even
        # when a newer surface has already opened and closed before it completes.
        self.assertIn(
            "if (isFirstOpen && hasMenuList && (settings.isContextMenu || menuSurfaceOwnsFocus || focusWasLostToDocument))",
            self.ts,
        )
        self.assertIn("if (!focusStillOwned)", self.ts)
        self.assertIn("private readonly _restoreFocusAfterHide = new Map<string, number>();", self.ts)
        self.assertIn("private _focusRestoreGeneration = 0;", self.ts)
        self.assertEqual(self.ts.count("this._focusRestoreGeneration++;"), 1)
        self.assertGreaterEqual(self.ts.count("this._restoreFocusAfterHide.clear();"), 2)
        self.assertIn("const focusRestoreGeneration = ++this._focusRestoreGeneration;", self.ts)
        self.assertIn("this._restoreFocusAfterHide.set(settings.triggerId, focusRestoreGeneration);", self.ts)
        self.assertIn("const restoreFocus = restoreFocusGeneration === this._focusRestoreGeneration &&", self.ts)
        self.assertIn("focusRestoreIntent?.triggerId === settings.triggerId", self.ts)
        self.assertIn("focusRestoreIntent.generation === restoreFocusGeneration", self.ts)
        self.assertIn("this.beginFocusRestoreIntent(settings, focusRestoreGeneration);", self.ts)
        self.assertIn("!focusRestoreIntent.userInteracted && needsFocusRestore", self.ts)
        self.assertIn("active !== this.getFocusRestoreTarget(settings)", self.ts)
        self.assertIn("this._focusRestoreGeneration !== restoreFocusGeneration", self.ts)
        self.assertIn("window.addEventListener('pointerdown', recordUserIntent, true)", self.ts)
        self.assertIn("window.removeEventListener('pointerdown', recordUserIntent, true)", self.ts)
        self.assertIn(
            "if (this._disposed || this._openSurfaces.length > 0 ||\n                        this._focusRestoreGeneration !== restoreFocusGeneration)",
            self.ts,
        )

    def test_nested_dialog_escape_respects_scope_and_cleanup(self):
        self.assertIn("if (event.isComposing)", self.ts)
        self.assertIn("if (event.defaultPrevented || event.repeat)", self.ts)
        self.assertIn("document.addEventListener('compositionstart', this._onDocumentCompositionStart, true)", self.ts)
        self.assertIn("document.removeEventListener('compositionstart', this._onDocumentCompositionStart, true)", self.ts)
        self.assertIn("document.addEventListener('focusin', this._onDocumentFocusIn, true)", self.ts)
        self.assertIn("document.removeEventListener('focusin', this._onDocumentFocusIn, true)", self.ts)
        # Both the Foundation opt-in disclosure and the Label Info action own
        # a scoped, non-modal disclosure. They yield unrelated Escape events
        # to the parent dialog while retaining local Escape dismissal.
        self.assertIn("if (this.isOptInDisclosure(current) || this.isLabelInfoTrigger(trigger))", self.ts)
        self.assertIn("private isLabelInfoTrigger(trigger: Element | null)", self.ts)
        self.assertIn("trigger?.contains(target) || surface.contains(target)", self.ts)
        self.assertIn("this.hideSurface(current, true)", self.ts)
        self.assertIn("this.restoreFocus(settings)", self.ts)
        self.assertIn("trigger.focus({ preventScroll: true })", self.ts)
        self.assertIn("this.unbindTrigger(triggerId)", self.ts)
        self.assertIn("this.cancelPendingHide(triggerId)", self.ts)


if __name__ == "__main__":
    unittest.main()
