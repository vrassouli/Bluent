type ToolbarListeners = {
    keydown: EventListener;
    focusin: EventListener;
    observer: MutationObserver;
};

type ToolbarRegistration = {
    root: HTMLElement;
    listeners: ToolbarListeners;
};

const attached = new Map<string, ToolbarRegistration>();
const lastFocused = new WeakMap<HTMLElement, HTMLElement>();

const toolbarControlSelector = "button, a[href]";
const popupSelector = ".bui-popover-surface, [role='menu'], [role='menuitem']";

function isInsidePopup(element: Element, root: HTMLElement): boolean {
    const popup = element.closest(popupSelector);
    return popup !== null && root.contains(popup);
}

function isFocusOwnedByDetachedPopup(root: HTMLElement, activeElement: Element | null): boolean {
    if (!activeElement || root.contains(activeElement))
        return false;

    const popup = activeElement.closest(popupSelector);
    return popup !== null && !root.contains(popup);
}

function getControlFromTarget(target: EventTarget | null, root: HTMLElement): HTMLElement | null {
    if (!(target instanceof Element))
        return null;

    const control = target.closest<HTMLElement>(toolbarControlSelector);
    return control && !isInsidePopup(control, root) ? control : null;
}

function getControls(root: HTMLElement): HTMLElement[] {
    return Array.from(root.querySelectorAll<HTMLElement>(toolbarControlSelector))
        .filter(control =>
            !isInsidePopup(control, root) &&
            (control.closest(".bui-toolbar") === root) &&
            control.getAttribute("aria-disabled") !== "true");
}

function isVisible(control: HTMLElement): boolean {
    if (!control.isConnected || control.closest("[hidden], [inert]"))
        return false;

    const style = window.getComputedStyle(control);
    return style.display !== "none" &&
        style.visibility !== "hidden" &&
        control.getClientRects().length > 0;
}

function isEnabled(control: HTMLElement): boolean {
    if (control instanceof HTMLButtonElement)
        return !control.disabled;

    return !control.hasAttribute("disabled");
}

function setRovingTabIndex(controls: HTMLElement[], active: HTMLElement | null): void {
    controls.forEach(control => {
        control.tabIndex = control === active ? 0 : -1;
    });
}

function syncTabIndex(root: HTMLElement): void {
    const controls = getControls(root);
    const enabled = controls.filter(isEnabled);
    const visibleEnabled = enabled.filter(isVisible);
    const activeElement = document.activeElement;
    const activeControl = activeElement instanceof HTMLElement
        ? getControlFromTarget(activeElement, root)
        : null;

    if (activeControl && enabled.includes(activeControl) && visibleEnabled.includes(activeControl)) {
        lastFocused.set(root, activeControl);
        setRovingTabIndex(controls, activeControl);
        return;
    }

    const previous = lastFocused.get(root);
    if (previous && (!enabled.includes(previous) || !visibleEnabled.includes(previous)) && visibleEnabled.length > 0) {
        const previousIndex = controls.indexOf(previous);
        const replacement = visibleEnabled.find(control => controls.indexOf(control) >= previousIndex) ??
            visibleEnabled[visibleEnabled.length - 1];

        setRovingTabIndex(controls, replacement);
        lastFocused.set(root, replacement);

        // A detached Popover/MenuList owns focus while its surface is active.
        // Keep the Toolbar's next Tab stop ready, but do not steal focus from
        // that popup when an Overflow mutation hides the previous command.
        if (!isFocusOwnedByDetachedPopup(root, activeElement instanceof Element ? activeElement : null))
            replacement.focus();
        return;
    }

    const retained = previous && visibleEnabled.includes(previous)
        ? previous
        : visibleEnabled.find(control => control.tabIndex === 0) ?? visibleEnabled[0] ?? null;

    setRovingTabIndex(controls, retained);
}

function onKeyDown(root: HTMLElement, event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey)
        return;

    if (!(event.target instanceof Element) || isInsidePopup(event.target, root))
        return;

    const current = getControlFromTarget(event.target, root);
    if (!current || !root.contains(current))
        return;

    const controls = getControls(root).filter(control => isEnabled(control) && isVisible(control));
    const currentIndex = controls.indexOf(current);
    if (currentIndex < 0 || controls.length === 0)
        return;

    const orientation = root.getAttribute("aria-orientation") === "vertical" ? "vertical" : "horizontal";
    const rtl = orientation === "horizontal" && window.getComputedStyle(root).direction === "rtl";
    const previousKey = orientation === "vertical" ? "ArrowUp" : (rtl ? "ArrowRight" : "ArrowLeft");
    const nextKey = orientation === "vertical" ? "ArrowDown" : (rtl ? "ArrowLeft" : "ArrowRight");

    let nextIndex = currentIndex;
    if (event.key === "Home") {
        nextIndex = 0;
    } else if (event.key === "End") {
        nextIndex = controls.length - 1;
    } else if (event.key === previousKey) {
        nextIndex = (currentIndex - 1 + controls.length) % controls.length;
    } else if (event.key === nextKey) {
        nextIndex = (currentIndex + 1) % controls.length;
    } else {
        return;
    }

    event.preventDefault();
    const target = controls[nextIndex];
    setRovingTabIndex(getControls(root), target);
    lastFocused.set(root, target);
    target.focus();
}

export class ToolbarKeyboard {
    public static attach(id: string): boolean {
        const root = document.getElementById(id);
        if (!(root instanceof HTMLElement) || !root.matches(".bui-toolbar[role='toolbar']"))
            return false;

        const existing = attached.get(id);
        if (existing?.root === root) {
            syncTabIndex(root);
            return true;
        }

        if (existing)
            this.detach(id);

        const keydown: EventListener = event => onKeyDown(root, event as KeyboardEvent);
        const focusin: EventListener = event => {
            const control = getControlFromTarget(event.target, root);
            if (!control || !root.contains(control) || !isEnabled(control) || !isVisible(control))
                return;

            lastFocused.set(root, control);
            setRovingTabIndex(getControls(root), control);
        };

        // Observe only the Toolbar subtree. Overflow owns its own ResizeObserver;
        // this observer only keeps the roving Tab stop synchronized with the
        // CSS class and native disabled/visibility changes.
        const observer = new MutationObserver(() => syncTabIndex(root));
        observer.observe(root, {
            attributes: true,
            attributeFilter: ["class", "style", "hidden", "disabled", "aria-disabled", "href"],
            childList: true,
            subtree: true
        });

        // A Toolbar may start inside a closed ancestor Popover. Its own subtree
        // does not change when that surface opens, so also observe this host's
        // ancestor visibility chain (not document-global state) and restore the
        // initial roving Tab stop once the Toolbar becomes visible.
        let ancestor = root.parentElement;
        while (ancestor && ancestor !== document.body) {
            observer.observe(ancestor, {
                attributes: true,
                attributeFilter: ["class", "style", "hidden", "inert"]
            });
            ancestor = ancestor.parentElement;
        }

        root.addEventListener("keydown", keydown);
        root.addEventListener("focusin", focusin);
        attached.set(id, { root, listeners: { keydown, focusin, observer } });
        syncTabIndex(root);
        return true;
    }

    public static sync(id: string): void {
        const registration = attached.get(id);
        const root = registration?.root ?? document.getElementById(id);
        if (root instanceof HTMLElement)
            syncTabIndex(root);
    }

    public static detach(id: string): void {
        const registration = attached.get(id);
        if (!registration)
            return;

        const { root, listeners } = registration;
        root.removeEventListener("keydown", listeners.keydown);
        root.removeEventListener("focusin", listeners.focusin);
        listeners.observer.disconnect();
        attached.delete(id);
        lastFocused.delete(root);
    }
}
