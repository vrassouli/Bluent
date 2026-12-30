const handledKeys = new Set(["ArrowDown", "ArrowUp", "Home", "End", " "]);
const attached = new WeakMap<HTMLElement, EventListener>();

function isEditableTarget(target: EventTarget | null): boolean {
    return target instanceof Element &&
        target.closest("input, textarea, select, [contenteditable='true']") !== null;
}

/** Prevent page scrolling only while a List selection composite handles a navigation key. */
export function attachListKeyboard(element: HTMLElement): boolean {
    if (!(element instanceof HTMLElement))
        return false;

    if (attached.has(element))
        return true;

    const listener: EventListener = event => {
        const keyboardEvent = event as KeyboardEvent;
        if (keyboardEvent.defaultPrevented ||
            keyboardEvent.isComposing ||
            keyboardEvent.altKey ||
            keyboardEvent.ctrlKey ||
            keyboardEvent.metaKey ||
            !handledKeys.has(keyboardEvent.key) ||
            isEditableTarget(keyboardEvent.target)) {
            return;
        }

        // Do not suppress Tab/Shift+Tab or Enter. Only stop browser scrolling for
        // the keys that the Blazor listbox handler consumes.
        keyboardEvent.preventDefault();
    };

    element.addEventListener("keydown", listener, true);
    attached.set(element, listener);
    return true;
}

export function detachListKeyboard(element: HTMLElement): void {
    if (!(element instanceof HTMLElement))
        return;

    const listener = attached.get(element);
    if (listener)
        element.removeEventListener("keydown", listener, true);

    attached.delete(element);
}

// Scroll a virtualized DataList to an absolute record index. Virtualize owns
// rendering/cancellation; this helper only moves the actual scroll viewport
// and waits until the requested item enters the DOM.
export async function scrollToVirtualListItem(element: HTMLElement, index: number, itemSize: number): Promise<boolean> {
    if (!(element instanceof HTMLElement) ||
        !Number.isInteger(index) || index < 0 ||
        !Number.isFinite(itemSize) || itemSize <= 0) {
        return false;
    }

    const selector = '[data-bui-data-list-index="' + index + '"]';
    const findTarget = () => element.querySelector<HTMLElement>(selector);
    const target = findTarget();
    if (target) {
        target.scrollIntoView({ block: "nearest" });
        return true;
    }

    const scrollHost = findScrollHost(element);
    if (scrollHost instanceof HTMLElement) {
        const elementRect = element.getBoundingClientRect();
        const hostRect = scrollHost.getBoundingClientRect();
        const listOffset = scrollHost === element
            ? 0
            : elementRect.top - hostRect.top + scrollHost.scrollTop;
        scrollHost.scrollTop = Math.max(0, listOffset + index * itemSize);
        scrollHost.dispatchEvent(new Event("scroll", { bubbles: true }));
    } else {
        const elementRect = element.getBoundingClientRect();
        const listTop = elementRect.top + window.scrollY;
        window.scrollTo({ top: Math.max(0, listTop + index * itemSize), behavior: "auto" });
    }

    return await new Promise<boolean>(resolve => {
        let completed = false;
        let observer: MutationObserver | null = null;
        let timeout = 0;
        const finish = (found: boolean) => {
            if (completed) return;
            completed = true;
            observer?.disconnect();
            window.clearTimeout(timeout);
            resolve(found);
        };

        const check = () => {
            if (findTarget()) finish(true);
        };

        observer = new MutationObserver(check);
        observer.observe(element, { childList: true, subtree: true });
        timeout = window.setTimeout(() => finish(!!findTarget()), 1800);
        requestAnimationFrame(check);
    });
}

function findScrollHost(element: HTMLElement): HTMLElement | null {
    const ownStyle = getComputedStyle(element);
    if (/(auto|scroll|overlay)/.test(ownStyle.overflowY))
        return element;

    let parent = element.parentElement;
    while (parent) {
        const style = getComputedStyle(parent);
        if (/(auto|scroll|overlay)/.test(style.overflowY))
            return parent;
        parent = parent.parentElement;
    }

    return null;
}