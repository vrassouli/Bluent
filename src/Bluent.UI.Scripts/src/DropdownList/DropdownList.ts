const handledKeys = new Set(['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp', 'Enter', ' ']);
const listboxListeners = new WeakMap<HTMLElement, EventListener>();
const triggerListeners = new WeakMap<HTMLElement, EventListener>();

/** Prevent native page scrolling while DropdownList handles composite keyboard navigation. */
export function attachDropdownListKeyboard(element: HTMLElement): boolean {
    if (!(element instanceof HTMLElement)) return false;
    if (listboxListeners.has(element)) return true;
    const listener: EventListener = (event) => {
        if (handledKeys.has((event as KeyboardEvent).key)) event.preventDefault();
    };
    element.addEventListener('keydown', listener, true);
    listboxListeners.set(element, listener);
    return true;
}

export function detachDropdownListKeyboard(element: HTMLElement): void {
    if (!(element instanceof HTMLElement)) return;
    const listener = listboxListeners.get(element);
    if (listener) element.removeEventListener('keydown', listener, true);
    listboxListeners.delete(element);
}

/** The select trigger opens its associated listbox with either vertical arrow key. */
export function attachDropdownListTriggerKeyboard(id: string): boolean {
    const element = document.getElementById(id);
    if (!element) return false;
    if (triggerListeners.has(element)) return true;
    const listener: EventListener = (event) => {
        const key = (event as KeyboardEvent).key;
        if (key === 'ArrowDown' || key === 'ArrowUp') event.preventDefault();
    };
    element.addEventListener('keydown', listener, true);
    triggerListeners.set(element, listener);
    return true;
}

export function detachDropdownListTriggerKeyboard(id: string): void {
    const element = document.getElementById(id);
    if (!element) return;
    const listener = triggerListeners.get(element);
    if (listener) element.removeEventListener('keydown', listener, true);
    triggerListeners.delete(element);
}
/** Scroll a fixed-size virtualized viewport to reveal an item by its estimated index. */
export function scrollVirtualizedItem(viewport: HTMLElement, index: number, itemSize: number): void {
    if (!viewport || !Number.isFinite(index) || !Number.isFinite(itemSize) || itemSize <= 0) return;
    const top = Math.max(0, index * itemSize);
    const bottom = top + itemSize;
    if (top < viewport.scrollTop) viewport.scrollTop = top;
    else if (bottom > viewport.scrollTop + viewport.clientHeight)
        viewport.scrollTop = Math.max(0, bottom - viewport.clientHeight);
}