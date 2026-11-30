export function attachRangeSliderKeyboard(element) {
    const handledKeys = new Set([
        "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown",
        "PageUp", "PageDown", "Home", "End"
    ]);
    const preventNativeAction = event => {
        if (handledKeys.has(event.key) && element.contains(event.target)) {
            event.preventDefault();
        }
    };
    element.addEventListener("keydown", preventNativeAction, true);
    return { dispose() { element.removeEventListener("keydown", preventNativeAction, true); } };
}
