from __future__ import annotations
import tempfile
import unittest
from pathlib import Path
from check_v3_popover_js_bundle import (ROOT,NAMES,BundleContractError,
    same_generated_assets,check_implementation_typescript,check_popover_reduced_motion_style,check_popover_right_end_style,check_overlay_reduced_motion_style)

class PopoverBundleGateTests(unittest.TestCase):
    def test_checked_in_bundle_and_source_are_consistent(self):
        same_generated_assets(ROOT/"src/Bluent.UI.Scripts/dist",ROOT/"src/Bluent.UI/wwwroot")
        check_implementation_typescript((ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig"))

    def test_hide_surface_interop_is_deferred_and_stale_acknowledgements_are_cancelled(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        check_implementation_typescript(authored)
        self.assertEqual(authored.count("this._dotNetRef.invokeMethodAsync('HideSurface', settings)"), 1)
        self.assertIn("return Promise.resolve().then(() =>", authored)
        self.assertIn("this.cancelPendingHideInterop(settings.triggerId)", authored)
        self.assertIn("this.cancelPendingHideInterop(triggerId)", authored)
        self.assertIn("this._pendingHideInterop.clear()", authored)

    def test_synchronous_hide_surface_interop_is_rejected(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        start=authored.index("private scheduleHideSurfaceInterop(")
        end=authored.index("\n    private ", start+1)
        helper=authored[start:end]
        changed=authored[:start]+helper.replace("return Promise.resolve().then(() =>", "return Promise.resolve()", 1)+authored[end:]
        with self.assertRaisesRegex(BundleContractError, "deferred"):
            check_implementation_typescript(changed)

    def test_compiled_and_minified_popover_reduced_motion_styles(self):
        authored=(ROOT/"src/Bluent.UI/Styles/Components/_popover.scss").read_text(encoding="utf-8-sig")
        compiled=(ROOT/"src/Bluent.UI/Styles/Components/components.css").read_text(encoding="utf-8-sig")
        minified=(ROOT/"src/Bluent.UI/wwwroot/bluent.ui.components.min.css").read_text(encoding="utf-8-sig")
        check_popover_reduced_motion_style(authored,compiled,minified)

    def test_overlay_reduced_motion_in_author_source_compiled_published(self):
        authored=(ROOT/"src/Bluent.UI/Styles/Components/_overlay.scss").read_text(encoding="utf-8")
        compiled=(ROOT/"src/Bluent.UI/Styles/Components/components.css").read_text(encoding="utf-8")
        published=(ROOT/"src/Bluent.UI/wwwroot/bluent.ui.components.min.css").read_text(encoding="utf-8")
        check_overlay_reduced_motion_style(authored,compiled,published)

    def test_overlay_missing_authored_reduced_motion_is_rejected(self):
        a="@media (prefers-reduced-motion: reduce){.bui-overlay{animation-duration: 0s;animation-delay: 0s;}}"
        c="@media (prefers-reduced-motion:reduce){.bui-overlay{animation-duration:0s;animation-delay:0s}}"
        with self.assertRaisesRegex(BundleContractError,"authored"):
            check_overlay_reduced_motion_style(a.replace("reduce","no-preference"),c,c)

    def test_overlay_stale_compiled_reduced_motion_is_rejected(self):
        a="@media (prefers-reduced-motion: reduce){.bui-overlay{animation-duration: 0s;animation-delay: 0s;}}"
        c="@media (prefers-reduced-motion:reduce){.bui-overlay{animation-duration:0s;animation-delay:0s}}"
        with self.assertRaisesRegex(BundleContractError,"compiled"):
            check_overlay_reduced_motion_style(a,c.replace("0s","0.25s"),c)

    def test_overlay_stale_published_reduced_motion_is_rejected(self):
        a="@media (prefers-reduced-motion: reduce){.bui-overlay{animation-duration: 0s;animation-delay: 0s;}}"
        c="@media (prefers-reduced-motion:reduce){.bui-overlay{animation-duration:0s;animation-delay:0s}}"
        with self.assertRaisesRegex(BundleContractError,"published"):
            check_overlay_reduced_motion_style(a,c,c.replace("0s","0.25s"))

    def test_popover_right_end_valid_in_all_three_authoritative_assets(self):
        authored=(ROOT/"src/Bluent.UI/Styles/Components/_popover.scss").read_text(encoding="utf-8")
        compiled=(ROOT/"src/Bluent.UI/Styles/Components/components.css").read_text(encoding="utf-8")
        minified=(ROOT/"src/Bluent.UI/wwwroot/bluent.ui.components.min.css").read_text(encoding="utf-8")
        check_popover_right_end_style(authored,compiled,minified)

    def test_regressed_sass_right_end_selector_is_rejected(self):
        source="&.right-end { transform: translateX(-10px); }"
        css=".bui-popover-surface.right-end { transform: translateX(-10px); }"
        with self.assertRaisesRegex(BundleContractError,"Sass"):
            check_popover_right_end_style(source.replace("&.right-end","&right-end"),css,css)

    def test_compiled_stale_right_end_selector_is_rejected(self):
        source="&.right-end { transform: translateX(-10px); }"
        css=".bui-popover-surface.right-end { transform: translateX(-10px); }"
        with self.assertRaisesRegex(BundleContractError,"compiled"):
            check_popover_right_end_style(source,css.replace(".bui-popover-surface.right-end",".bui-popover-surfaceright-end"),css)

    def test_published_stale_right_end_selector_is_rejected(self):
        source="&.right-end { transform: translateX(-10px); }"
        css=".bui-popover-surface.right-end { transform: translateX(-10px); }"
        with self.assertRaisesRegex(BundleContractError,"published"):
            check_popover_right_end_style(source,css,css.replace(".bui-popover-surface.right-end",".bui-popover-surfaceright-end"))

    def test_css_source_missing_reduced_motion_is_rejected(self):
        source="@media (prefers-reduced-motion: reduce) {transition-duration: 0s;transition-delay: 0s;}"
        compiled="@media(prefers-reduced-motion:reduce){.bui-popover-surface{transition-duration:0s;transition-delay:0s}}"
        with self.assertRaisesRegex(BundleContractError,"authored"):
            check_popover_reduced_motion_style(source.replace("reduce","no-preference"),
                                               compiled,compiled)

    def test_stale_minified_css_is_rejected(self):
        source="@media (prefers-reduced-motion: reduce) {transition-duration: 0s;transition-delay: 0s;}"
        compiled="@media(prefers-reduced-motion:reduce){.bui-popover-surface{transition-duration:0s;transition-delay:0s}}"
        with self.assertRaisesRegex(BundleContractError,"Published"):
            check_popover_reduced_motion_style(source,compiled,
                                               compiled.replace("transition-duration:0s","transition-duration:2s"))

    def test_stale_published_bundle_fails(self):
        with tempfile.TemporaryDirectory() as path:
            base=Path(path)
            dist=base/"dist";published=base/"web"
            dist.mkdir();published.mkdir()
            for name in NAMES:
                (dist/name).write_text("fresh",encoding="utf8")
                (published/name).write_text("fresh",encoding="utf8")
            (published/"bluent.ui.js").write_text("stale",encoding="utf8")
            with self.assertRaisesRegex(BundleContractError,"stale"):
                same_generated_assets(dist,published)

    def test_first_click_waits_for_a_blazor_server_surface_before_showing(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        self.assertIn("void this.showSurface(settings);", authored)
        self.assertIn("surface = await this.waitForSurface(settings);", authored)
        self.assertIn("if (!surface)\n            return;", authored)
        self.assertIn("for (let attempt = 0; attempt < 60; attempt++)", authored)

    def test_first_click_surface_wait_is_a_required_contract(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError, "popover Escape/focus"):
            check_implementation_typescript(authored.replace(
                "surface = await this.waitForSurface(settings);", "surface = this.getSurface(settings);"))
        with self.assertRaisesRegex(BundleContractError, "popover Escape/focus"):
            check_implementation_typescript(authored.replace(
                "void this.showSurface(settings);", "void this.renderSurface(settings);"))

    def test_hover_submenus_require_real_pointer_movement(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        self.assertIn("private readonly _documentPointerMove = (event: PointerEvent): void => {", authored)
        self.assertIn("document.addEventListener('pointermove', this._documentPointerMove, true)", authored)
        self.assertIn("if (triggerEvent === 'mouseenter')", authored)
        self.assertIn("trigger.contains(pointerTarget)", authored)
        self.assertIn("document.removeEventListener('pointermove', this._documentPointerMove, true)", authored)

    def test_general_direction_observer_does_not_override_menu_portal_direction(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        self.assertIn("if (target.querySelector('[role=\"menu\"]'))", authored)
        self.assertIn("this.syncMenuSurfaceDirection(settings, surface)", authored)
        self.assertIn("this.syncMenuSurfaceLanguage(settings, surface)", authored)

    def test_managed_disclosure_reconciles_blazor_renders_and_replaced_triggers(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        self.assertIn("this.syncManagedTriggerAriaObserver();", authored)
        self.assertIn("this._managedTriggerAriaObserver.observe(document.documentElement, {", authored)
        self.assertIn("attributeFilter: ['aria-expanded', 'aria-haspopup', 'aria-controls']", authored)
        self.assertIn("this.isManagedTriggerMutation(mutation)", authored)
        self.assertIn("this.reconcileManagedTriggerAria()", authored)
        self.assertIn("private mutationNodesContain(nodes: NodeList, target: Element | null)", authored)
        self.assertIn("mutation.removedNodes", authored)
        self.assertIn("mutation.addedNodes", authored)
        self.assertIn("const current = this.getTrigger(entry.settings) as HTMLElement | null", authored)
        self.assertIn("if (entry.trigger !== trigger)", authored)
        self.assertIn("this._managedTriggerAria.set(settings.triggerId, { settings, trigger, expanded, controls, persistentControls });", authored)
        self.assertIn("this._managedTriggerAriaObserver?.disconnect();", authored)
        self.assertNotIn("ensureManagedTriggerObserver", authored)
        self.assertNotIn("_managedTriggerObserver", authored)

    def test_managed_disclosure_reconciliation_and_cleanup_are_required(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError, "popover Escape/focus"):
            check_implementation_typescript(authored.replace(
                "this.syncManagedTriggerAriaObserver();", "this.skipManagedTriggerAriaObserver();"))
        with self.assertRaisesRegex(BundleContractError, "popover Escape/focus"):
            check_implementation_typescript(authored.replace(
                "this._managedTriggerAriaObserver?.disconnect();", "this.skipObserverCleanup();"))

    def test_missing_artifact_fails(self):
        with tempfile.TemporaryDirectory() as path:
            base=Path(path)
            with self.assertRaisesRegex(BundleContractError,"missing"):
                same_generated_assets(base,base)

    def test_missing_keyboard_escape_listener_fails(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError,"Escape/focus"):
            check_implementation_typescript(authored.replace("event.key !== 'Escape'","event.key !== 'Delete'"))

    def test_escape_must_restore_focus_to_the_trigger(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError,"Escape/focus"):
            check_implementation_typescript(authored.replace("this.restoreFocus(settings)","this.skipFocusRestore(settings)"))

    def test_async_focus_restore_repairs_blazor_focus_moves_but_respects_user_input(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        self.assertIn("this.beginFocusRestoreIntent(settings, focusRestoreGeneration)", authored)
        self.assertIn("intent.userInteracted = true", authored)
        self.assertIn("!focusRestoreIntent.userInteracted", authored)
        self.assertIn("this._focusRestoreGeneration !== restoreFocusGeneration", authored)
        self.assertIn("this.clearFocusRestoreIntent(focusRestoreIntent)", authored)
        for event in ("pointerdown", "keydown", "click"):
            self.assertIn(f"window.addEventListener('{event}', recordUserIntent, true)", authored)
            self.assertIn(f"window.removeEventListener('{event}', recordUserIntent, true)", authored)

    def test_async_focus_restore_contract_rejects_missing_user_intent_guard(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError, "popover Escape/focus"):
            check_implementation_typescript(authored.replace("!focusRestoreIntent.userInteracted", "true"))
        with self.assertRaisesRegex(BundleContractError, "popover Escape/focus"):
            check_implementation_typescript(authored.replace("this._focusRestoreGeneration !== restoreFocusGeneration", "false"))

    def test_no_motion_transition_completion_cannot_be_dropped(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError,"transition|focus"):
            check_implementation_typescript(authored.replace("if (duration <= 0)", "if (duration < 0)"))

    def test_rapid_reopen_must_cancel_stale_hide(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError,"transition|focus"):
            check_implementation_typescript(authored.replace("this.cancelPendingHide(settings.triggerId)", "this.skipPendingHide(settings.triggerId)"))

    def test_disclosure_scope_must_not_touch_hover_tooltips(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError,"popover Escape/focus"):
            check_implementation_typescript(authored.replace(
                "settings.triggerEvents?.includes('click')",
                "settings.triggerEvents?.includes('mouseenter')"))

    def test_disclosure_must_preserve_author_supplied_attributes(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError,"popover Escape/focus"):
            check_implementation_typescript(authored.replace(
                "!trigger.hasAttribute('aria-expanded')",
                "trigger.hasAttribute('aria-expanded')"))

    def test_disclosure_cleanup_cannot_be_dropped(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError,"popover Escape/focus"):
            check_implementation_typescript(authored.replace(
                "this._managedTriggerAria.delete(triggerId)",
                "this._managedTriggerAria.clear()"))

    def test_label_info_focus_leave_dismissal_is_owner_scoped(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError,"popover Escape/focus"):
            check_implementation_typescript(authored.replace(
                "this.hideSurface(settings, false)",
                "this.hideSurface(settings, true)"))

    def test_label_info_focus_leave_handler_is_removed_on_owner_cleanup(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError,"popover Escape/focus"):
            check_implementation_typescript(authored.replace(
                "document.removeEventListener('focusout', listener, true)",
                "document.removeEventListener('focusout', listener, false)"))

    def test_label_info_surface_receives_focus_without_a_focus_trap(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError,"popover Escape/focus"):
            check_implementation_typescript(authored.replace(
                "this.focusLabelInfoSurface(settings)",
                "this.skipLabelInfoSurfaceFocus(settings)"))

    def test_global_dispose_releases_every_label_focus_leave_listener(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        with self.assertRaisesRegex(BundleContractError,"popover Escape/focus"):
            check_implementation_typescript(authored.replace(
                "this.unbindFocusLeave(id)",
                "this._focusLeaveHandlers.clear()",1))

    def test_popover_single_child_cleanup_cannot_be_replaced_with_global_dispose(self):
        authored=(ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig")
        changed=authored.replace("public destroyPopover(triggerId: string)",
                                  "public destroyAll(): void")
        with self.assertRaisesRegex(BundleContractError,"popover Escape/focus"):
            check_implementation_typescript(changed)

if __name__=="__main__":
    unittest.main()
