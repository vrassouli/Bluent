export class NavListKeyboard {
    private static readonly escapeHandlers = new WeakMap<HTMLElement, (event: KeyboardEvent) => void>();

    static isFocusWithin(elementId: string): boolean {
        const navigation = document.getElementById(elementId);
        return navigation?.contains(document.activeElement) ?? false;
    }

    static attachEscapeHandler(elementId: string, dotNetReference: { invokeMethodAsync(method: string, itemId: string): Promise<unknown> }): boolean {
        const navigation = document.getElementById(elementId);
        if (!(navigation instanceof HTMLElement))
            return false;

        if (this.escapeHandlers.has(navigation))
            return true;

        const handler = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || event.defaultPrevented || event.isComposing)
                return;

            const target = event.target;
            if (!(target instanceof Element))
                return;

            const item = target.closest<HTMLElement>("li.bui-nav-item.expandable.expanded");
            if (!item || !navigation.contains(item) || item.closest("nav.bui-nav-list") !== navigation)
                return;

            const itemId = item.dataset.navItemKey;
            if (!itemId)
                return;

            event.preventDefault();
            event.stopPropagation();
            void dotNetReference.invokeMethodAsync("HandleEscapeAsync", itemId);
        };

        navigation.addEventListener("keydown", handler, true);
        this.escapeHandlers.set(navigation, handler);
        return true;
    }

    static detachEscapeHandler(elementId: string): void {
        const navigation = document.getElementById(elementId);
        if (!(navigation instanceof HTMLElement))
            return;

        const handler = this.escapeHandlers.get(navigation);
        if (!handler)
            return;

        navigation.removeEventListener("keydown", handler, true);
        this.escapeHandlers.delete(navigation);
    }
}
