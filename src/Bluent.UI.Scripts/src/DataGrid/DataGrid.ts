import { ScrollSync } from "../ScrollSync/ScrollSync";

export class DataGrid {
    private readonly _dotNetRef: any;
    private readonly _id: string;
    private _element: HTMLElement | null = null;
    private _contentRowGroups: HTMLElement | null = null;
    private _scrollSync: ScrollSync | null = null;

    private readonly _onKeyDown = (event: KeyboardEvent) => this.handleKeyDown(event);
    private readonly _onClick = (event: MouseEvent) => this.handleCellClick(event);

    constructor(dotNetRef: any, id: string) {
        this._dotNetRef = dotNetRef;
        this._id = id;
        this.init();
    }

    private init(): void {
        const root = document.getElementById(this._id);
        if (!root)
            return;

        const headerRowGroups = root.querySelector<HTMLElement>(":scope > .header > .rowgroups");
        const contentRowGroups = root.querySelector<HTMLElement>(":scope > .content > .rowgroups");

        if (!headerRowGroups || !contentRowGroups)
            return;

        this._element = root;
        this._contentRowGroups = contentRowGroups;
        headerRowGroups.style.marginInlineEnd = this.getScrollbarWidth() + "px";

        this._scrollSync = new ScrollSync(
            contentRowGroups,
            [headerRowGroups],
            { syncHorizontal: true, syncVertical: false });

        root.addEventListener("keydown", this._onKeyDown);
        root.addEventListener("click", this._onClick);
    }

    private handleCellClick(event: MouseEvent): void {
        const target = event.target;
        const root = this._element;
        if (!(target instanceof Element) || !root)
            return;

        const cell = target.closest<HTMLElement>("[role='gridcell']");
        if (!cell || !root.contains(cell))
            return;

        // Keep focus on controls embedded in a cell. Plain cell clicks focus
        // the one grid tab stop; Blazor then updates the active descendant.
        const interactiveTarget = target.closest(
            "a, button, input, textarea, select, [contenteditable='true'], " +
            "[role='button'], [role='combobox'], [role='link'], [tabindex]:not([tabindex='-1'])");
        if (interactiveTarget && interactiveTarget !== cell && cell.contains(interactiveTarget))
            return;

        if (document.activeElement !== root)
            root.focus();
    }

    private handleKeyDown(event: KeyboardEvent): void {
        if (event.altKey || event.metaKey || event.shiftKey)
            return;

        const target = event.target;
        if (target instanceof HTMLElement &&
            target !== this._element &&
            target.closest("input, textarea, select, button, a, [contenteditable='true'], [role='button'], [role='combobox']"))
            return;

        const handledKeys = new Set([
            "ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight",
            "Home", "End", "PageUp", "PageDown"
        ]);

        if (!handledKeys.has(event.key))
            return;

        event.preventDefault();

        const root = this._element;
        if (!root)
            return;

        const content = root.querySelector<HTMLElement>(":scope > .content");
        const rowSize = Number.parseFloat(root.dataset.rowSize ?? "32") || 32;
        const pageSize = Math.max(1, Math.floor((content?.clientHeight ?? rowSize) / rowSize));
        const isRtl = getComputedStyle(root).direction === "rtl";

        void this._dotNetRef.invokeMethodAsync(
            "HandleGridKeyDownAsync",
            event.key,
            isRtl,
            pageSize,
            event.ctrlKey).catch(() => {
                // A late key event can race component disposal or circuit shutdown.
            });
    }

    scrollToRow(rowIndex: number, rowSize: number): void {
        if (this._contentRowGroups)
            this._contentRowGroups.scrollTop = Math.max(0, rowIndex) * Math.max(1, rowSize);
    }

    private getScrollbarWidth(): number {
        const scrollDiv = document.createElement("div");
        scrollDiv.style.width = "100px";
        scrollDiv.style.height = "100px";
        scrollDiv.style.overflow = "scroll";
        scrollDiv.style.position = "absolute";
        scrollDiv.style.top = "-9999px";

        document.body.appendChild(scrollDiv);
        const scrollbarWidth = scrollDiv.offsetWidth - scrollDiv.clientWidth;
        document.body.removeChild(scrollDiv);

        return scrollbarWidth;
    }

    dispose(): void {
        this._element?.removeEventListener("keydown", this._onKeyDown);
        this._element?.removeEventListener("click", this._onClick);
        this._scrollSync?.dispose();
        this._scrollSync = null;
        this._contentRowGroups = null;
        this._element = null;
    }

    static create(dotNetRef: any, id: string): DataGrid {
        return new DataGrid(dotNetRef, id);
    }
}