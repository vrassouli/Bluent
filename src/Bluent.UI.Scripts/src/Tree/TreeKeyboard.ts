const attachedRoots = new WeakMap<HTMLElement, (event: KeyboardEvent) => void>();

const handledKeys = new Set([
    "ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight",
    "Home", "End", "Enter", " "
]);

function isEditableTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement))
        return false;

    return target.isContentEditable ||
        target.closest("input, textarea, select, [contenteditable='true']") !== null;
}

export function attachTreeKeyboard(root: HTMLElement): void {
    if (attachedRoots.has(root))
        return;

    const handler = (event: KeyboardEvent): void => {
        if (event.target instanceof HTMLElement && event.target.matches("input.tree-checkbox-indicator")) {
            // Let the native checkbox own Space; it is aria-hidden and removed from the Tab sequence.
            event.stopImmediatePropagation();
            return;
        }

        if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey ||
            isEditableTarget(event.target))
            return;

        const isReorderKey = event.altKey &&
            (event.key === "ArrowUp" || event.key === "ArrowDown");

        if (!isReorderKey && !handledKeys.has(event.key))
            return;

        // Keep Tab/Shift+Tab untouched: the tree is a composite, not a focus trap.
        event.preventDefault();
    };

    root.addEventListener("keydown", handler, true);
    attachedRoots.set(root, handler);
}

export function detachTreeKeyboard(root: HTMLElement): void {
    const handler = attachedRoots.get(root);
    if (!handler)
        return;

    root.removeEventListener("keydown", handler, true);
    attachedRoots.delete(root);
}

export function isTreeRtl(root: HTMLElement): boolean {
    return getComputedStyle(root).direction === "rtl";
}

export function activateTreeItem(item: HTMLElement): void {
    const link = item.querySelector<HTMLAnchorElement>(":scope > .layout > a.item-content");
    if (link) {
        link.click();
        return;
    }

    item.querySelector<HTMLElement>(":scope > .layout")?.click();
}
