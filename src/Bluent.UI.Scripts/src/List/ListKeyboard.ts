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
