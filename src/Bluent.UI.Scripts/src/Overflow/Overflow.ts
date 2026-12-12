export class Overflow {
    private _element: HTMLElement | null = null;
    private _overflowMenu: HTMLElement | null = null;
    private _isHorizontal = true;
    private _overflowButtonWidth = 0;
    private _overflowButtonHeight = 0;
    private _mutationObserver: MutationObserver | null = null;
    private _resizeObserver: ResizeObserver | null = null;
    private _overflowSurface: HTMLElement | null = null;
    private _disposed = false;

    public init(id: string): void {
        if (this._disposed)
            return;

        this._element = document.getElementById(id);
        if (!this._element)
            return;

        const overflowButton = this._element.querySelector<HTMLElement>(':scope > .overflow-button');
        if (!overflowButton)
            return;

        const surface = document.querySelector<HTMLElement>(`#${overflowButton.id}_surface > .overflow-menu`);
        this._overflowSurface = surface;
        this._overflowMenu = surface;
        this._isHorizontal = this._element.classList.contains('horizontal');
        this.getOverflowButtonDimension(overflowButton);

        this._resizeObserver = new ResizeObserver(() => this.onSizeChanged());
        this._resizeObserver.observe(this._element);

        if (this._overflowSurface)
            this._mutationObserver = new MutationObserver(() => this.onSurfaceContentChanged());

        this.checkOverflow();
    }

    public checkOverflow(): void {
        if (this._disposed || !this._element)
            return;

        try {
            this.disconnectMutationObserver();

            const itemsContainer = this._element.querySelector<HTMLElement>(':scope > .overflow-items');
            const children = Array.from((itemsContainer ?? this._element).children)
                .filter(child => !child.classList.contains('overflow-button'));
            const overflowMenuChildren = Array.from(this._overflowMenu?.children ?? []);

            this.clearOverflowingItems(children);
            this.clearOverflowingItems(overflowMenuChildren);

            let firstOverflow = this.getFirstOverflowIndex(children, itemsContainer ?? this._element, itemsContainer !== null, false);

            // The trigger starts hidden and therefore does not initially consume
            // flex space inside the opt-in items wrapper. Once overflow is found,
            // reserve its width before marking items so visible tabs never end up
            // clipped behind the trigger.
            if (itemsContainer && firstOverflow !== -1)
                firstOverflow = this.getFirstOverflowIndex(children, itemsContainer, true, true);

            this.setOverflowingItems(firstOverflow, children);
            this.setOverflowingItems(firstOverflow, overflowMenuChildren);
        }
        catch {
            // A transient Blazor render can detach the surface between observations.
            // The next host/surface observation will retry against the current DOM.
        }
        finally {
            this.connectMutationObserver();
        }
    }

    public dispose(): void {
        if (this._disposed)
            return;

        this._disposed = true;
        this._resizeObserver?.disconnect();
        this._resizeObserver = null;
        this._mutationObserver?.disconnect();
        this._mutationObserver = null;
        this._element = null;
        this._overflowMenu = null;
        this._overflowSurface = null;
    }

    private getOverflowButtonDimension(button: HTMLElement): void {
        button.style.display = 'inline-flex';
        this._overflowButtonWidth = button.clientWidth;
        this._overflowButtonHeight = button.clientHeight;
        button.style.display = '';
    }

    private setOverflowingItems(firstOverflow: number, children: Element[]): void {
        if (firstOverflow === -1)
            return;

        for (let i = firstOverflow; i < children.length; i++)
            children[i].classList.add('overflowing');
    }

    private getFirstOverflowIndex(children: Element[], container: HTMLElement, hasItemsContainer: boolean, reserveOverflowButton: boolean): number {
        if (this._isHorizontal) {
            const computedStyle = window.getComputedStyle(container, null);
            const paddingStart = parseInt(computedStyle.getPropertyValue('padding-inline-start')) || 0;
            const paddingEnd = parseInt(computedStyle.getPropertyValue('padding-inline-end')) || 0;
            const width = container.clientWidth;
            const availableWidth = width - paddingStart - paddingEnd - (hasItemsContainer && !reserveOverflowButton ? 0 : this._overflowButtonWidth);

            for (let i = 0; i < children.length; i++) {
                const child = children[i];
                const offsetEnd = this.getOffsetEnd(child) - paddingStart;

                if (offsetEnd > availableWidth)
                    return i;
            }
        }
        else {
            const computedStyle = window.getComputedStyle(container, null);
            const paddingTop = parseInt(computedStyle.getPropertyValue('padding-top')) || 0;
            const paddingBottom = parseInt(computedStyle.getPropertyValue('padding-bottom')) || 0;
            const height = container.clientHeight;
            const availableHeight = height - paddingTop - paddingBottom - (hasItemsContainer && !reserveOverflowButton ? 0 : this._overflowButtonHeight);

            for (let i = 0; i < children.length; i++) {
                const child = children[i] as HTMLElement;
                const offsetEnd = child.offsetTop + child.offsetHeight - paddingTop;
                if (offsetEnd > availableHeight)
                    return i;
            }
        }

        return -1;
    }

    private clearOverflowingItems(children: Element[]): void {
        children.forEach(child => child.classList.remove('overflowing'));
    }

    private getOffsetEnd(child: Element): number {
        const parent = child.parentElement;
        if (!parent)
            return 0;

        const direction = window.getComputedStyle(parent).getPropertyValue('direction');
        const parentRect = parent.getBoundingClientRect();
        const childRect = child.getBoundingClientRect();

        if (direction === 'ltr')
            return (childRect.left - parentRect.left) + childRect.width;

        return (parentRect.right - childRect.right) + childRect.width;
    }

    private onSizeChanged(): void {
        if (!this._disposed)
            this.checkOverflow();
    }

    private onSurfaceContentChanged(): void {
        if (!this._disposed)
            this.checkOverflow();
    }

    private disconnectMutationObserver(): void {
        this._mutationObserver?.disconnect();
    }

    private connectMutationObserver(): void {
        if (this._disposed || !this._mutationObserver || !this._overflowSurface)
            return;

        this._mutationObserver.observe(this._overflowSurface, { attributes: true, childList: true, subtree: true });
    }

    public static create(): Overflow {
        return new Overflow();
    }
}
