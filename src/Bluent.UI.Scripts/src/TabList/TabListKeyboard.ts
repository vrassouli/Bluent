type TabListListeners = {
    keydown: EventListener;
    focusin: EventListener;
    focusout: EventListener;
    observer: MutationObserver;
};

const attached = new WeakMap<HTMLElement, TabListListeners>();

function getTabs(root: HTMLElement): HTMLButtonElement[] {
    return Array.from(root.querySelectorAll<HTMLButtonElement>(
        ":scope > .overflow-items > [role='tab'], :scope > .overflow-items > .tab-item-container > [role='tab']"));
}

function isVisible(tab: HTMLButtonElement): boolean {
    return tab.getClientRects().length > 0 && !tab.hidden;
}

function isEnabled(tab: HTMLButtonElement): boolean {
    return !tab.disabled && tab.getAttribute("aria-disabled") !== "true";
}

function syncPanelTabStops(root: HTMLElement): void {
    const host = root.closest<HTMLElement>(".bui-tab-list");
    if (!host)
        return;

    const panels = Array.from(host.querySelectorAll<HTMLElement>("[role='tabpanel']"));
    const focusableSelector = [
        "a[href]",
        "area[href]",
        "button:not(:disabled)",
        "input:not(:disabled)",
        "select:not(:disabled)",
        "textarea:not(:disabled)",
        "iframe",
        "object",
        "embed",
        "summary",
        "audio[controls]",
        "video[controls]",
        "[contenteditable='true']",
        "[tabindex]:not([tabindex='-1'])"
    ].join(",");

    for (const panel of panels) {
        if (panel.hidden || panel.getClientRects().length === 0) {
            panel.tabIndex = -1;
            continue;
        }

        const hasFocusableDescendant = Array.from(panel.querySelectorAll<HTMLElement>(focusableSelector))
            .some(element => element.getClientRects().length > 0 &&
                getComputedStyle(element).visibility !== "hidden" &&
                !element.closest("[hidden], [inert]"));

        // The panel itself is a Tab stop only when its content has no
        // sequentially focusable descendant. Otherwise Tab enters the first
        // child control directly, following the WAI-ARIA Tabs pattern.
        panel.tabIndex = hasFocusableDescendant ? -1 : 0;
    }
}

function syncTabIndex(root: HTMLElement): void {
    syncPanelTabStops(root);
    const tabs = getTabs(root);
    const visibleEnabled = tabs.filter(tab => isVisible(tab) && isEnabled(tab));
    const activeElement = document.activeElement;
    const activeTab = activeElement instanceof HTMLButtonElement && tabs.includes(activeElement)
        ? activeElement
        : null;
    const active = activeTab && visibleEnabled.includes(activeTab) ? activeTab : null;
    const selected = visibleEnabled.find(tab => tab.getAttribute("aria-selected") === "true");
    const target = active ?? selected ?? visibleEnabled[0] ?? null;
    tabs.forEach(tab => { tab.tabIndex = tab === target ? 0 : -1; });

    // A resize can move the focused tab into Overflow. Never leave DOM focus
    // stranded on an item that has just become display:none.
    if (activeTab && !active && target)
        target.focus();
}

function onKeyDown(root: HTMLElement, event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey)
        return;

    const current = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[role='tab']")
        : null;
    if (!current || !root.contains(current))
        return;

    const tabs = getTabs(root).filter(tab => isVisible(tab) && isEnabled(tab));
    if (tabs.length === 0)
        return;

    const tabList = root.querySelector<HTMLElement>(":scope > .overflow-items[role='tablist']");
    const orientation = tabList?.getAttribute("aria-orientation") === "vertical" ? "vertical" : "horizontal";
    const rtl = orientation === "horizontal" && getComputedStyle(tabList ?? root).direction === "rtl";
    const previousKey = orientation === "vertical" ? "ArrowUp" : (rtl ? "ArrowRight" : "ArrowLeft");
    const nextKey = orientation === "vertical" ? "ArrowDown" : (rtl ? "ArrowLeft" : "ArrowRight");
    let nextIndex = tabs.indexOf(current);

    if (event.key === "Home") {
        nextIndex = 0;
    } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
    } else if (event.key === previousKey) {
        nextIndex = (nextIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === nextKey) {
        nextIndex = (nextIndex + 1) % tabs.length;
    } else {
        return;
    }

    event.preventDefault();
    const target = tabs[nextIndex];
    tabs.forEach(tab => { tab.tabIndex = tab === target ? 0 : -1; });
    target.focus();
}

export class TabListKeyboard {
    public static attach(id: string): boolean {
        const root = document.getElementById(id);
        if (!(root instanceof HTMLElement))
            return false;
        if (attached.has(root)) {
            syncTabIndex(root);
            return true;
        }

        const keydown: EventListener = event => onKeyDown(root, event as KeyboardEvent);
        const focusin: EventListener = event => {
            const tab = event.target instanceof Element ? event.target.closest<HTMLButtonElement>("[role='tab']") : null;
            if (tab && root.contains(tab))
                getTabs(root).forEach(item => { item.tabIndex = item === tab ? 0 : -1; });
        };
        const focusout: EventListener = event => {
            const previousTarget = event.target instanceof Element ? event.target : null;
            queueMicrotask(() => {
                if (root.contains(document.activeElement))
                    return;

                syncTabIndex(root);

                // A close action can remove itself while it owns focus. Restore focus
                // to the selected tab only when that focused action was actually removed;
                // ordinary Tab / Shift+Tab navigation must remain untouched.
                if (root.isConnected && previousTarget && !previousTarget.isConnected) {
                    const selectedTab = getTabs(root).find(tab => tab.getAttribute("aria-selected") === "true");
                    selectedTab?.focus();
                }
            });
        };

        const observer = new MutationObserver(() => syncTabIndex(root));
        const observationRoot = root.closest<HTMLElement>(".bui-tab-list") ?? root;
        observer.observe(observationRoot, {
            attributes: true,
            attributeFilter: ["class", "hidden"],
            childList: true,
            subtree: true
        });

        root.addEventListener("keydown", keydown);
        root.addEventListener("focusin", focusin);
        root.addEventListener("focusout", focusout);
        attached.set(root, { keydown, focusin, focusout, observer });
        syncTabIndex(root);
        return true;
    }

    public static sync(id: string): void {
        const root = document.getElementById(id);
        if (root instanceof HTMLElement)
            syncTabIndex(root);
    }

    public static detach(id: string): void {
        const root = document.getElementById(id);
        if (!(root instanceof HTMLElement))
            return;
        const listeners = attached.get(root);
        if (!listeners)
            return;
        root.removeEventListener("keydown", listeners.keydown);
        root.removeEventListener("focusin", listeners.focusin);
        root.removeEventListener("focusout", listeners.focusout);
        listeners.observer.disconnect();
        attached.delete(root);
    }
}
