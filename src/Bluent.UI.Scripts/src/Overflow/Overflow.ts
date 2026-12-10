export class Overflow {
    private _element: HTMLElement;
    private _overflowMenu: HTMLElement;
    private _isHorizontal: boolean;
    private _overflowButtonWidth: number;
    private _overflowButtonHeight: number;
    private _mutaionObserver: MutationObserver;
    private _overflowSurface: HTMLElement;
    _checkingOverflow: any;

    constructor() {
    }

    public init(id: string) {
        this._element = document.getElementById(id);

        if (this._element) {
            let overflowButton = <HTMLElement>this._element.querySelector(':scope > .overflow-button');
            this._overflowSurface = <HTMLElement>document.querySelector(`#${overflowButton.id}_surface>.overflow-menu`);
            this._overflowMenu = document.querySelector(`#${overflowButton.id}_surface>.overflow-menu`);
            this._isHorizontal = this._element.classList.contains('horizontal');
            this.getOverflowButtonDimention(overflowButton);

            new ResizeObserver(this.onSizeChanged.bind(this))
                .observe(this._element);
            this._mutaionObserver = new MutationObserver(this.onSurfaceContentChanged.bind(this));
        }

        this.checkOverflow();
    }

    public checkOverflow() {
        try {
            this.disconnectMutionObserver();

            const itemsContainer = this._element.querySelector<HTMLElement>(':scope > .overflow-items');
            let children = Array.from((itemsContainer ?? this._element).children)
                .filter(child => !child.classList.contains('overflow-button'));
            let overflowMenuChildren = Array.from(this._overflowMenu.children);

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

        }
        finally {
            this.connectMutationObserver();
        }
    }

    private getOverflowButtonDimention(btn: HTMLElement) {
        btn.style.display = 'inline-flex';

        this._overflowButtonWidth = btn.clientWidth;
        this._overflowButtonHeight = btn.clientHeight;

        btn.style.display = '';
    }

    private setOverflowingItems(firstOverflow: number, children: Element[]) {
        if (firstOverflow == -1)
            return;

        for (let i = firstOverflow; i < children.length; i++) {
            let child = children[i];
            child.classList.add('overflowing');
        }
    }

    private getFirstOverflowIndex(children: Array<Element>, container: HTMLElement, hasItemsContainer: boolean, reserveOverflowButton: boolean): number {
        if (this._isHorizontal) {
            let computedStyle = window.getComputedStyle(container, null);
            let paddingStart = parseInt(computedStyle.getPropertyValue('padding-inline-start')) || 0;
            let paddingEnd = parseInt(computedStyle.getPropertyValue('padding-inline-end')) || 0;
            let width = container.clientWidth;
            let availableWidth = width - paddingStart - paddingEnd - (hasItemsContainer && !reserveOverflowButton ? 0 : this._overflowButtonWidth);

            for (let i = 0; i < children.length; i++) {
                let child = children[i];
                let offsetEnd = this.getOffsetEnd(child) - paddingStart;

                if (offsetEnd > availableWidth) {
                    return i;
                }
            }
        } else {
            let computedStyle = window.getComputedStyle(container, null);
            let paddingTop = parseInt(computedStyle.getPropertyValue('padding-top')) || 0;
            let paddingBottom = parseInt(computedStyle.getPropertyValue('padding-bottom')) || 0;
            let Height = container.clientHeight;
            let availableHeight = Height - paddingTop - paddingBottom - (hasItemsContainer && !reserveOverflowButton ? 0 : this._overflowButtonHeight);

            for (let i = 0; i < children.length; i++) {
                let child = children[i];
                let offsetEnd = (<HTMLElement>child).offsetTop + (<HTMLElement>child).offsetHeight - paddingTop;
                if (offsetEnd > availableHeight) {
                    return i;
                }
            }
        }
        return -1;
    }

    private clearOverflowingItems(children: Array<Element>) {
        children.forEach(child => child.classList.remove('overflowing'));
    }

    private getOffsetEnd(child: Element): number {
        let dir = window.getComputedStyle(child.parentElement).getPropertyValue('direction');
        let parentRect = child.parentElement.getBoundingClientRect();
        let childRect = child.getBoundingClientRect();

        if (dir === 'ltr')
            return (childRect.left - parentRect.left) + childRect.width;
        else
            return (parentRect.right - childRect.right) + childRect.width;
    }

    private onSizeChanged() {
        this.checkOverflow();
    }

    private onSurfaceContentChanged() {
        //console.log('content changed.');
        this.checkOverflow();
    }

    private disconnectMutionObserver() {
        if (this._mutaionObserver) {
            this._mutaionObserver.disconnect();
        }
    }

    private connectMutationObserver() {
        this._mutaionObserver.observe(this._overflowSurface, { attributes: true, childList: true, subtree: true });
    }

    public static create(): Overflow {
        return new Overflow();
    }
}
