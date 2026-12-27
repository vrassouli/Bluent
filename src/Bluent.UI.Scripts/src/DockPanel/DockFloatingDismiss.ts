type DockFloatingDismissCallback = {
    invokeMethodAsync: (methodName: string, ...args: unknown[]) => Promise<unknown>;
};

type DismissRegistration = {
    dockId: string;
    dockName: string;
    root: HTMLElement;
    boundary: HTMLElement;
    callback: DockFloatingDismissCallback;
    pointerDown: EventListener;
    focusOut: EventListener;
    keyDown: EventListener;
    pendingDismiss: boolean;
    focusFrame: number | null;
};

const PORTAL_SURFACE_SELECTOR = [
    ".bui-popover-surface",
    ".bui-dialog",
    ".bui-drawer",
    ".bui-overlay",
    ".bui-toast",
    ".bui-toast-stack"
].join(", ");

const registrations = new Map<string, DismissRegistration>();

function cssEscape(value: string): string {
    if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
        return CSS.escape(value);
    }

    return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function getBoundary(root: HTMLElement): HTMLElement {
    const parent = root.parentElement;
    if (parent instanceof HTMLElement && parent.classList.contains("floating")) {
        return parent;
    }

    return root;
}

function isInsidePortalSurface(target: Element | null): boolean {
    return target !== null && target.closest(PORTAL_SURFACE_SELECTOR) !== null;
}

function isInsideMatchingDockBar(target: Element | null, dockName: string): boolean {
    if (!target || !dockName) {
        return false;
    }

    const escaped = cssEscape(dockName);
    return target.closest(`.bui-dock-bar[data-dock-name="${escaped}"]`) !== null;
}

function isInsideBoundaryOrAllowedSurface(
    target: EventTarget | null,
    registration: DismissRegistration
): boolean {
    if (!(target instanceof Element)) {
        return false;
    }

    if (registration.boundary.contains(target)) {
        return true;
    }

    if (isInsideMatchingDockBar(target, registration.dockName)) {
        return true;
    }

    if (isInsidePortalSurface(target)) {
        return true;
    }

    return false;
}

function restoreFocusToDockBar(dockName: string): void {
    if (!dockName) {
        return;
    }

    const escaped = cssEscape(dockName);
    const bars = Array.from(document.querySelectorAll<HTMLElement>(`.bui-dock-bar[data-dock-name="${escaped}"]`));
    for (const bar of bars) {
        const toggled = bar.querySelector("button[aria-pressed='true']:not([disabled])") as HTMLButtonElement | null;
        const firstButton = bar.querySelector("button:not([disabled])") as HTMLButtonElement | null;
        const target = toggled ?? firstButton;
        if (target && target.isConnected) {
            target.focus({ preventScroll: true });
            return;
        }
    }
}

function requestDismiss(registration: DismissRegistration): void {
    if (registration.pendingDismiss || !registrations.has(registration.dockId)) {
        return;
    }

    registration.pendingDismiss = true;
    void registration.callback
        .invokeMethodAsync("RequestDismissFromJs")
        .catch(() => {
            // Circuit may already be disconnecting or disposed.
        })
        .finally(() => {
            registration.pendingDismiss = false;
        });
}

function focusRootSurface(registration: DismissRegistration): void {
    if (registration.focusFrame !== null) {
        cancelAnimationFrame(registration.focusFrame);
    }

    registration.focusFrame = requestAnimationFrame(() => {
        registration.focusFrame = null;
        if (!registrations.has(registration.dockId) || !registration.root.isConnected) {
            return;
        }

        const active = document.activeElement;
        if (active instanceof Element && registration.boundary.contains(active)) {
            return;
        }

        if (isInsidePortalSurface(active instanceof Element ? active : null)) {
            return;
        }

        registration.root.focus({ preventScroll: true });
    });
}

export class DockFloatingDismiss {
    public static attach(
        dockId: string,
        dockName: string,
        callback: DockFloatingDismissCallback,
        shouldFocus: boolean
    ): boolean {
        const root = document.getElementById(dockId);
        if (!(root instanceof HTMLElement)) {
            this.detach(dockId);
            return false;
        }

        const existing = registrations.get(dockId);
        if (existing) {
            if (existing.root === root && existing.dockName === dockName) {
                existing.boundary = getBoundary(root);
                existing.callback = callback;
                if (shouldFocus) {
                    focusRootSurface(existing);
                }
                return true;
            }

            this.detach(dockId);
        }

        const registration: DismissRegistration = {
            dockId,
            dockName,
            root,
            boundary: getBoundary(root),
            callback,
            pendingDismiss: false,
            focusFrame: null,
            pointerDown: () => { },
            focusOut: () => { },
            keyDown: () => { }
        };

        registration.pointerDown = (event: Event) => {
            if (!registrations.has(dockId) || !registration.root.isConnected) {
                return;
            }

            if (isInsideBoundaryOrAllowedSurface(event.target, registration)) {
                return;
            }

            requestDismiss(registration);
        };

        registration.focusOut = (event: Event) => {
            if (!registrations.has(dockId) || !registration.root.isConnected) {
                return;
            }

            const focusEvent = event as FocusEvent;
            const relatedTarget = focusEvent.relatedTarget;
            if (relatedTarget === null) {
                return;
            }

            if (isInsideBoundaryOrAllowedSurface(relatedTarget, registration)) {
                return;
            }

            requestDismiss(registration);
        };

        registration.keyDown = (event: Event) => {
            if (!registrations.has(dockId) || !registration.root.isConnected) {
                return;
            }

            const keyEvent = event as KeyboardEvent;
            if (keyEvent.defaultPrevented || keyEvent.key !== "Escape") {
                return;
            }

            if (isInsidePortalSurface(keyEvent.target instanceof Element ? keyEvent.target : null)) {
                return;
            }

            keyEvent.preventDefault();
            keyEvent.stopPropagation();
            restoreFocusToDockBar(registration.dockName);
            requestDismiss(registration);
        };

        document.addEventListener("pointerdown", registration.pointerDown, true);
        registration.boundary.addEventListener("focusout", registration.focusOut);
        registration.boundary.addEventListener("keydown", registration.keyDown);
        registrations.set(dockId, registration);

        if (shouldFocus) {
            focusRootSurface(registration);
        }

        return true;
    }

    public static focus(dockId: string): void {
        const registration = registrations.get(dockId);
        if (registration) {
            focusRootSurface(registration);
        }
    }

    public static detach(dockId: string): void {
        const registration = registrations.get(dockId);
        if (!registration) {
            return;
        }

        if (registration.focusFrame !== null) {
            cancelAnimationFrame(registration.focusFrame);
            registration.focusFrame = null;
        }

        document.removeEventListener("pointerdown", registration.pointerDown, true);
        registration.boundary.removeEventListener("focusout", registration.focusOut);
        registration.boundary.removeEventListener("keydown", registration.keyDown);
        registrations.delete(dockId);
    }
}
