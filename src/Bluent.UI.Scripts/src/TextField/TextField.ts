export type TextFieldSelectionDirection = "forward" | "backward" | "none";

export interface TextFieldSelection {
    start: number;
    end: number;
    direction: TextFieldSelectionDirection;
    inputType: string | null;
    data: string | null;
    previousStart: number | null;
    previousEnd: number | null;
}

type TextFieldInputElement = HTMLInputElement | HTMLTextAreaElement;

const selectionSnapshots = new WeakMap<TextFieldInputElement, TextFieldSelection>();
const selectionListeners = new WeakMap<TextFieldInputElement, EventListener>();
const beforeInputSnapshots = new WeakMap<TextFieldInputElement, { start: number; end: number }>();
const beforeInputListeners = new WeakMap<TextFieldInputElement, EventListener>();

function readNativeSelection(element: TextFieldInputElement): Omit<TextFieldSelection, "inputType" | "data" | "previousStart" | "previousEnd"> | null {
    if (!element || typeof element.selectionStart !== "number" || typeof element.selectionEnd !== "number") {
        return null;
    }

    try {
        return {
            start: element.selectionStart,
            end: element.selectionEnd,
            direction: element.selectionDirection || "none"
        };
    } catch {
        return null;
    }
}

/**
 * Captures the pre-edit and post-edit native selections before Blazor's
 * delegated input handler can rerender the value and move the caret.
 */
export function trackTextSelection(element: TextFieldInputElement): void {
    if (!element || selectionListeners.has(element)) {
        return;
    }

    const beforeListener: EventListener = () => {
        const selection = readNativeSelection(element);
        if (selection) {
            beforeInputSnapshots.set(element, { start: selection.start, end: selection.end });
        }
    };

    const listener: EventListener = (event: Event) => {
        const nativeSelection = readNativeSelection(element);
        if (!nativeSelection) {
            return;
        }

        const before = beforeInputSnapshots.get(element);
        beforeInputSnapshots.delete(element);

        const inputEvent = event instanceof InputEvent ? event : null;
        const selection: TextFieldSelection = {
            ...nativeSelection,
            inputType: inputEvent?.inputType ?? null,
            data: inputEvent?.data ?? null,
            previousStart: before?.start ?? null,
            previousEnd: before?.end ?? null
        };
        selectionSnapshots.set(element, selection);
    };

    element.addEventListener("beforeinput", beforeListener, true);
    element.addEventListener("input", listener, true);
    beforeInputListeners.set(element, beforeListener);
    selectionListeners.set(element, listener);
}

/**
 * Returns the snapshot captured before Blazor's input handler. For onchange
 * callers, pass false to bypass stale input metadata and read the current
 * native selection instead.
 */
export function getTextSelection(element: TextFieldInputElement, includeEditMetadata = true): TextFieldSelection | null {
    if (!element) {
        return null;
    }

    const snapshot = includeEditMetadata ? selectionSnapshots.get(element) : undefined;
    if (snapshot) {
        selectionSnapshots.delete(element);
        return snapshot;
    }

    if (!includeEditMetadata) {
        selectionSnapshots.delete(element);
        beforeInputSnapshots.delete(element);
    }

    const selection = readNativeSelection(element);
    return selection
        ? { ...selection, inputType: null, data: null, previousStart: null, previousEnd: null }
        : null;
}

/** Restores a mapped native selection after Blazor has rendered the value. */
export function setTextSelection(
    element: TextFieldInputElement,
    start: number,
    end: number,
    direction?: TextFieldSelectionDirection
): boolean;
export function setTextSelection(
    element: TextFieldInputElement,
    value: string | null,
    start: number,
    end: number,
    direction?: TextFieldSelectionDirection
): boolean;
export function setTextSelection(
    element: TextFieldInputElement,
    valueOrStart: string | null | number,
    startOrEnd: number,
    endOrDirection: number | TextFieldSelectionDirection,
    requestedDirection: TextFieldSelectionDirection = "none"
): boolean {
    if (!element || typeof element.setSelectionRange !== "function") {
        return false;
    }

    // Keep TextField's original four-argument contract and allow MaskedField
    // to synchronize a normalized value before restoring its native selection.
    const hasValue = typeof valueOrStart !== "number";
    const value = hasValue ? valueOrStart : null;
    const start = hasValue ? startOrEnd : valueOrStart;
    const end = hasValue ? endOrDirection as number : startOrEnd;
    const direction = hasValue
        ? requestedDirection
        : typeof endOrDirection === "string" ? endOrDirection : "none";

    try {
        if (value !== null && element.value !== value) {
            element.value = value;
        }

        element.setSelectionRange(start, end, direction);
        return true;
    } catch {
        return false;
    }
}

/** Removes the listeners and pending selection snapshots owned by this helper. */
export function stopTrackingTextSelection(element: TextFieldInputElement): void {
    if (!element) {
        return;
    }

    const listener = selectionListeners.get(element);
    if (listener) {
        element.removeEventListener("input", listener, true);
        selectionListeners.delete(element);
    }

    const beforeListener = beforeInputListeners.get(element);
    if (beforeListener) {
        element.removeEventListener("beforeinput", beforeListener, true);
        beforeInputListeners.delete(element);
    }

    selectionSnapshots.delete(element);
    beforeInputSnapshots.delete(element);
}
