"""#420 production bundle/source sync gate.

Assures both ESM and window global generated assets shipped by the library
correspond to checked-in generated scripts, and newly added popover Escape
behavior is present in the authored source. This does not replace browser
keyboard or native assistive technology verification.
"""
from __future__ import annotations

import argparse
import re
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
NAMES=("bluent.ui.js","bluent.ui.js.map","bluent.ui.global.js","bluent.ui.global.js.map")

class BundleContractError(ValueError):
    pass

def same_generated_assets(dist:Path, shipped:Path)->None:
    for name in NAMES:
        left=dist/name;right=shipped/name
        if not left.is_file() or not right.is_file():
            raise BundleContractError(f"missing generated bundle {name}")
        # Windows git working trees sometimes expand LF to CRLF; compare
        # normalized content, never ignore an actual JS or map difference.
        a=left.read_bytes().replace(b"\r\n",b"\n")
        b=right.read_bytes().replace(b"\r\n",b"\n")
        if a!=b:
            raise BundleContractError(f"{name}: published JS is stale relative to webpack dist")

def check_implementation_typescript(src:str)->None:
    required=("_openSurfaces: PopoverSettings[]",
              "event.key !== 'Escape'",
              "this.hideSurface(current, true)",
              "this.restoreFocus(settings)",
              "trigger.focus({ preventScroll: true })",
              "document.addEventListener('keydown', this._onDocumentKeyDown, true)",
              "document.removeEventListener('keydown', this._onDocumentKeyDown, true)",
              "event.stopPropagation()",
              "this._openSurfaces.splice(",
              "public dispose(): void",
              "this.unbindTrigger(id)",
              "this.unbindOutsideClick(id)",
              "for (const id of Array.from(this._focusLeaveHandlers.keys()))",
              "this.unbindFocusLeave(id)",
              "this._autoUpdates.get(triggerId)?.()",
              "this._triggerResizeObservers.get(triggerId)?.disconnect()",
              "this._surfaceResizeObservers.get(triggerId)?.disconnect()",
              "private readonly _pendingHides",
              "this.cancelPendingHide(settings.triggerId)",
              "if (duration <= 0)",
              "window.setTimeout(complete,",
              "event.target === surface",
              "surface.classList.contains('show') && !this._disposed",
              "settings.triggerEvents?.includes('click')",
              "!trigger.hasAttribute('aria-expanded')",
              "!trigger.hasAttribute('aria-controls')",
              "this.bindDisclosure(settings, trigger)",
              "this.setDisclosureExpanded(settings, true)",
              "this.setDisclosureExpanded(settings, false)",
              "const trigger = this.getTrigger(settings) as HTMLElement | null",
              "const componentOwnsDisclosureState =",
              "this.syncManagedTriggerAriaObserver()",
              "this._managedTriggerAria.set(settings.triggerId, { settings, trigger, expanded, controls, persistentControls })",
              "if (entry.trigger !== trigger)",
              "entry.trigger = trigger",
              "this._managedTriggerAria.delete(triggerId)",
              "private _managedTriggerAriaObserver: MutationObserver | null = null",
              "this.syncManagedTriggerAriaObserver()",
              "this._managedTriggerAriaObserver.observe(document.documentElement, {",
              "attributeFilter: ['aria-expanded', 'aria-haspopup', 'aria-controls']",
              "if (!entry.expanded)",
              "this._managedTriggerAriaObserver?.disconnect();",
              "public destroyPopover(triggerId: string)",
              "this.cleanupGeometry(triggerId, true)",
              "this.unbindTrigger(triggerId)",
              "private readonly _focusLeaveHandlers = new Map<string, EventListener>()",
              "this.isLabelInfoTrigger(trigger)",
              "data-bui-label-info-trigger",
              "this.installFocusLeave(settings)",
              "this.focusLabelInfoSurface(settings)",
              "this.focusOpenedSubmenu(activeItem)",
              "this._openSurfaces.some(open => open.triggerId === settings.triggerId)",
              "private readonly _closingSurfaces = new Set<string>()",
              "const initiallyVisible = this._openSurfaces.some(open => open.triggerId === settings.triggerId) ||",
              "!this._closingSurfaces.has(settings.triggerId)",
              "this._closingSurfaces.add(settings.triggerId)",
              "this._closingSurfaces.delete(settings.triggerId)",
              "this._openSurfaces.push(settings);\n        this.setDisclosureExpanded(settings, true)",
              "surface.contains(active)",
              "this._restoreFocusAfterHide.set(settings.triggerId, focusRestoreGeneration)",
              "private _focusRestoreIntent:",
              "this.beginFocusRestoreIntent(settings, focusRestoreGeneration)",
              "window.addEventListener('pointerdown', recordUserIntent, true)",
              "window.addEventListener('keydown', recordUserIntent, true)",
              "window.addEventListener('click', recordUserIntent, true)",
              "window.removeEventListener('pointerdown', recordUserIntent, true)",
              "window.removeEventListener('keydown', recordUserIntent, true)",
              "window.removeEventListener('click', recordUserIntent, true)",
              "!focusRestoreIntent.userInteracted",
              "this._focusRestoreGeneration !== restoreFocusGeneration",
              "this._restoreFocusAfterHide.delete(settings.triggerId)",
              "void hideTask.then(() =>",
              "this.observeSurfaceDirectionChanges()",
              "this.syncSurfaceDirection(settings, surface)",
              "void this.showSurface(settings);",
              "surface = await this.waitForSurface(settings);",
              "for (let attempt = 0; attempt < 60; attempt++)",
              "if (target.querySelector('[role=\"menu\"]'))",
              "attributeFilter: ['dir']",
              "this.observeMenuContextChanges()",
              "this.syncMenuSurfaceDirection(settings, surface)",
              "this.syncMenuSurfaceLanguage(settings, surface)",
              "private readonly _documentPointerMove = (event: PointerEvent): void => {",
              "document.addEventListener('pointermove', this._documentPointerMove, true)",
              "if (triggerEvent === 'mouseenter')",
              "trigger.contains(pointerTarget)",
              "document.removeEventListener('pointermove', this._documentPointerMove, true)",
              "attributeFilter: ['dir', 'lang']",
              "private mutationNodesContain(nodes: NodeList, target: Element | null)",
              "mutation.removedNodes",
              "mutation.addedNodes",
              "this.reconcileManagedTriggerAria()",
              "attributeFilter: ['aria-expanded', 'aria-haspopup', 'aria-controls']",
              "const directionOwner = trigger.closest('[dir]')",

              "private _surfaceDirectionObserver: MutationObserver | null = null",
              "if (!target || !trigger)",
              "document.addEventListener('focusout', listener, true)",
              "document.removeEventListener('focusout', listener, true)",
              "this.hideSurface(settings, false)",
              "this.unbindFocusLeave(triggerId)")
    for term in required:
        if term not in src:
            raise BundleContractError("Missing popover Escape/focus contract: "+term)
    check_hide_surface_interop_deferral(src)

def check_hide_surface_interop_deferral(src: str) -> None:
    callback = "this._dotNetRef.invokeMethodAsync('HideSurface', settings)"
    helper_start = src.find("private scheduleHideSurfaceInterop(")
    if helper_start < 0:
        raise BundleContractError("Popover HideSurface interop must be deferred beyond DOM event dispatch")
    helper_end = src.find("\n    private ", helper_start + 1)
    helper_body = src[helper_start:helper_end if helper_end >= 0 else len(src)]
    deferred = "return Promise.resolve().then(() =>"
    if deferred not in helper_body or callback not in helper_body or helper_body.index(deferred) > helper_body.index(callback):
        raise BundleContractError("Popover HideSurface interop must be deferred beyond DOM event dispatch")
    if src.count(callback) != 1:
        raise BundleContractError("Popover HideSurface .NET callback must exist only inside the deferred helper")
    if "this._pendingHideInterop.get(triggerId) !== requestId" not in helper_body:
        raise BundleContractError("Popover deferred hide must reject stale acknowledgements")
    if "surface.classList.contains('show')" not in helper_body:
        raise BundleContractError("Popover deferred hide must not dismiss a reopened surface")
    show_start = src.find("public async showSurface(settings: PopoverSettings)")
    show_end = src.find("\n    public ", show_start + 1)
    show_body = src[show_start:show_end if show_end >= 0 else len(src)]
    if "this.cancelPendingHideInterop(settings.triggerId)" not in show_body:
        raise BundleContractError("Popover reopen must cancel a pending hide acknowledgement")
    destroy_start = src.find("public destroyPopover(triggerId: string)")
    destroy_end = src.find("\n    public ", destroy_start + 1)
    destroy_body = src[destroy_start:destroy_end if destroy_end >= 0 else len(src)]
    if "this.cancelPendingHideInterop(triggerId)" not in destroy_body:
        raise BundleContractError("Popover destroy must cancel a pending hide acknowledgement")
    dispose_start = src.find("public dispose(): void")
    dispose_end = src.find("\n    public ", dispose_start + 1)
    dispose_body = src[dispose_start:dispose_end if dispose_end >= 0 else len(src)]
    if "this._pendingHideInterop.clear()" not in dispose_body:
        raise BundleContractError("Popover dispose must clear pending hide acknowledgements")
    hide_start = src.find("private doHideSurface(settings: PopoverSettings, surface: HTMLElement)")
    hide_end = src.find("\n    private ", hide_start + 1)
    hide_body = src[hide_start:hide_end if hide_end >= 0 else len(src)]
    if "const hideTask = this.scheduleHideSurfaceInterop(settings, surface);" not in hide_body:
        raise BundleContractError("Popover hide must use the deferred .NET acknowledgement")


def check_popover_reduced_motion_style(authored: str, compiled: str, minified: str) -> None:
    if "@media (prefers-reduced-motion: reduce)" not in authored:
        raise BundleContractError("Missing Popover authored OS reduced motion media query")
    if "transition-duration: 0s;" not in authored or "transition-delay: 0s;" not in authored:
        raise BundleContractError("Popover authored reduced motion must disable transition and delay")
    pattern = r"@media\(prefers-reduced-motion:reduce\)\{\.bui-popover-surface\{transition-duration:0s;transition-delay:0s;?\}\}"
    for origin, css in (("Sass compiled components.css", compiled),
                        ("Published components.min.css", minified)):
        normalized = re.sub(r"\s+", "", css)
        if not re.search(pattern, normalized):
            raise BundleContractError(f"{origin}: missing rendered Popover reduced-motion declaration")

def check_popover_right_end_style(authored: str, compiled: str, minified: str) -> None:
    """Reject malformed Sass nesting and stale RightEnd placement CSS."""
    if "&.right-end" not in authored or "&right-end" in authored:
        raise BundleContractError("Popover authored RightEnd Sass nesting is malformed")
    good = r"\.bui-popover-surface\.right-end"
    wrong = ".bui-popover-surfaceright-end"
    for label,css in (("compiled",compiled),("published",minified)):
        if wrong in css or not re.search(good + r"\s*\{\s*transform\s*:\s*translateX\(-10px\)",css):
            raise BundleContractError(f"Popover {label} RightEnd transform selector missing or stale")


def check_overlay_reduced_motion_style(authored: str, compiled: str, published: str) -> None:
    """Require actual v3 overlay motion suppression in source AND shipped CSS."""
    if not re.search(r"@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\.bui-overlay\s*\{\s*animation-duration:\s*0s;\s*animation-delay:\s*0s", authored):
        raise BundleContractError("authored Bluent Overlay lacks reduced-motion animation override")
    for label,css in (("compiled",compiled),("published",published)):
        if not re.search(r"@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\.bui-overlay\s*\{\s*animation-duration:\s*0s;\s*animation-delay:\s*0s",css):
            raise BundleContractError(label+" Overlay lacks shipped reduced-motion animation override")

def main()->None:
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--dist",type=Path,default=ROOT/"src/Bluent.UI.Scripts/dist")
    cli.add_argument("--wwwroot",type=Path,default=ROOT/"src/Bluent.UI/wwwroot")
    args=cli.parse_args()
    check_implementation_typescript((ROOT/"src/Bluent.UI.Scripts/src/Popover/Popover.ts").read_text(encoding="utf-8-sig"))
    same_generated_assets(args.dist,args.wwwroot)
    authored = (ROOT/"src/Bluent.UI/Styles/Components/_popover.scss").read_text(encoding="utf-8-sig")
    compiled = (ROOT/"src/Bluent.UI/Styles/Components/components.css").read_text(encoding="utf-8-sig")
    minified = (ROOT/"src/Bluent.UI/wwwroot/bluent.ui.components.min.css").read_text(encoding="utf-8-sig")
    check_popover_reduced_motion_style(authored, compiled, minified)
    check_popover_right_end_style(authored, compiled, minified)
    overlay_authored = (ROOT/"src/Bluent.UI/Styles/Components/_overlay.scss").read_text(encoding="utf-8-sig")
    check_overlay_reduced_motion_style(overlay_authored, compiled, minified)
    print("PASS #420 Popover TS/JS and Sass reduced motion source: 4 ESM/global JS+maps and component CSS match shipped assets")

if __name__=="__main__":
    main()
